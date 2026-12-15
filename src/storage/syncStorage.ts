import { createDefaultData } from '../constants/defaults';
import type { CoveData } from '../types';

const LOCAL_STORAGE_KEY = 'cove_data_v1';
const SYNC_META_KEY = 'cove_meta';
const SYNC_CHUNK_PREFIX = 'cove_c_';
// Keep each sync item well below chrome.storage.sync's 8192-byte per-item quota (UTF-8 safe)
const MAX_CHUNK_CHARS = 2400;

export function hasChromeSync(): boolean {
  return (
    typeof chrome !== 'undefined' &&
    Boolean(chrome.storage) &&
    Boolean(chrome.storage.sync)
  );
}

function mergeWithDefaults(partial: Partial<CoveData> | null | undefined): CoveData {
  const defaults = createDefaultData();
  if (!partial || typeof partial !== 'object') {
    return defaults;
  }

  return {
    version: 1,
    settings: {
      ...defaults.settings,
      ...(partial.settings ?? {}),
      clock: {
        ...defaults.settings.clock,
        ...(partial.settings?.clock ?? {}),
      },
      wallpaper: {
        ...defaults.settings.wallpaper,
        ...(partial.settings?.wallpaper ?? {}),
      },
    },
    searchEngines:
      Array.isArray(partial.searchEngines) && partial.searchEngines.length > 0
        ? partial.searchEngines
        : defaults.searchEngines,
    categories: Array.isArray(partial.categories)
      ? partial.categories
      : defaults.categories,
  };
}

export async function loadCoveData(): Promise<CoveData> {
  if (hasChromeSync()) {
    try {
      const metaObj = await chrome.storage.sync.get([SYNC_META_KEY]);
      const meta = metaObj[SYNC_META_KEY] as { chunks?: number } | undefined;
      if (meta && typeof meta.chunks === 'number' && meta.chunks > 0) {
        const keys = Array.from(
          { length: meta.chunks },
          (_, i) => `${SYNC_CHUNK_PREFIX}${i}`
        );
        const chunkObj = await chrome.storage.sync.get(keys);
        const raw = keys.map((k) => chunkObj[k] ?? '').join('');
        if (raw) {
          const parsed = JSON.parse(raw) as Partial<CoveData>;
          const merged = mergeWithDefaults(parsed);
          // Mirror to localStorage for instant warm cache
          try {
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
          } catch {
            // ignore quota error
          }
          return merged;
        }
      }
    } catch (err) {
      console.warn('[Cove] Failed to load from chrome.storage.sync:', err);
    }
  }

  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<CoveData>);
    }
  } catch (err) {
    console.warn('[Cove] Failed to load from localStorage:', err);
  }

  return createDefaultData();
}

export function loadCachedCoveDataSync(): CoveData {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (raw) {
      return mergeWithDefaults(JSON.parse(raw) as Partial<CoveData>);
    }
  } catch {
    // ignore
  }
  return createDefaultData();
}

export async function saveCoveData(data: CoveData): Promise<void> {
  const serialized = JSON.stringify(data);

  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, serialized);
  } catch (err) {
    console.warn('[Cove] Failed to write localStorage:', err);
  }

  if (!hasChromeSync()) return;

  try {
    const chunks: string[] = [];
    for (let i = 0; i < serialized.length; i += MAX_CHUNK_CHARS) {
      chunks.push(serialized.slice(i, i + MAX_CHUNK_CHARS));
    }

    const prevMetaObj = await chrome.storage.sync.get([SYNC_META_KEY]);
    const prevChunks = (prevMetaObj[SYNC_META_KEY] as { chunks?: number } | undefined)?.chunks ?? 0;

    const payload: Record<string, unknown> = {
      [SYNC_META_KEY]: { chunks: chunks.length, updatedAt: Date.now() },
    };
    chunks.forEach((chunk, index) => {
      payload[`${SYNC_CHUNK_PREFIX}${index}`] = chunk;
    });

    await chrome.storage.sync.set(payload);

    // Clean up obsolete trailing chunks if data shrank
    if (prevChunks > chunks.length) {
      const obsoleteKeys: string[] = [];
      for (let i = chunks.length; i < prevChunks; i++) {
        obsoleteKeys.push(`${SYNC_CHUNK_PREFIX}${i}`);
      }
      await chrome.storage.sync.remove(obsoleteKeys);
    }
  } catch (err) {
    console.warn('[Cove] Failed to save to chrome.storage.sync:', err);
  }
}

export function subscribeExternalSync(onUpdate: (data: CoveData) => void): () => void {
  if (!hasChromeSync() || !chrome.storage.onChanged) {
    return () => {};
  }

  const listener = (
    changes: Record<string, chrome.storage.StorageChange>,
    areaName: string
  ) => {
    if (areaName !== 'sync') return;
    if (SYNC_META_KEY in changes) {
      void loadCoveData().then(onUpdate);
    }
  };

  chrome.storage.onChanged.addListener(listener);
  return () => chrome.storage.onChanged.removeListener(listener);
}
