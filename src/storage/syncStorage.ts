import { createDefaultData } from '../constants/defaults';
import type { Category, CoveData, ReadingItem, Space } from '../types';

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

interface LegacyV1Data extends Partial<CoveData> {
  categories?: Category[];
}

export function normalizeCoveData(
  partial: LegacyV1Data | null | undefined
): CoveData {
  const defaults = createDefaultData();
  if (!partial || typeof partial !== 'object') {
    return defaults;
  }

  let spaces: Space[] = defaults.spaces;
  if (Array.isArray(partial.spaces) && partial.spaces.length > 0) {
    spaces = partial.spaces.map((sp) => ({
      ...sp,
      pinned: Array.isArray(sp.pinned) ? sp.pinned : [],
      categories: Array.isArray(sp.categories) ? sp.categories : [],
    }));
  } else if (Array.isArray(partial.categories)) {
    // Seamless v1 -> v2 migration: wrap existing categories into default Home space
    const homeDefault = defaults.spaces[0];
    spaces = [
      {
        id: homeDefault.id,
        title: homeDefault.title,
        icon: homeDefault.icon,
        pinned: homeDefault.pinned,
        categories: partial.categories,
      },
      ...defaults.spaces.slice(1),
    ];
  }

  const rawClockStyle = partial.settings?.clock?.style as string | undefined;
  let normalizedClockStyle = defaults.settings.clock.style;
  if (
    rawClockStyle === 'minimal' ||
    rawClockStyle === 'flip' ||
    rawClockStyle === 'dot-matrix' ||
    rawClockStyle === 'pixel' ||
    rawClockStyle === 'analog'
  ) {
    normalizedClockStyle = rawClockStyle;
  } else if (rawClockStyle === 'matrix') {
    normalizedClockStyle = 'dot-matrix';
  } else if (rawClockStyle === 'segment') {
    normalizedClockStyle = 'flip';
  }

  const rawWallpaper = partial.settings?.wallpaper;
  const normalizedWallpaperMode =
    rawWallpaper?.mode === 'none' ||
    rawWallpaper?.mode === 'gradient' ||
    rawWallpaper?.mode === 'image'
      ? rawWallpaper.mode
      : rawWallpaper?.enabled
        ? 'image'
        : 'none';

  const rawRadius = partial.settings?.cornerRadius as
    | number
    | string
    | undefined;
  let normalizedCornerRadius = defaults.settings.cornerRadius;
  if (typeof rawRadius === 'number' && Number.isFinite(rawRadius)) {
    normalizedCornerRadius = Math.max(0, Math.min(20, Math.round(rawRadius)));
  } else if (rawRadius === 'sharp') {
    normalizedCornerRadius = 4;
  } else if (rawRadius === 'round') {
    normalizedCornerRadius = 14;
  } else if (rawRadius === 'default') {
    normalizedCornerRadius = 8;
  }

  const rawClockWeight = partial.settings?.clock?.fontWeight;
  const normalizedClockWeight =
    rawClockWeight === 'light' ||
    rawClockWeight === 'normal' ||
    rawClockWeight === 'bold'
      ? rawClockWeight
      : defaults.settings.clock.fontWeight;

  const mergedSettings = {
    ...defaults.settings,
    ...(partial.settings ?? {}),
    zenMode: Boolean(partial.settings?.zenMode),
    cornerRadius: normalizedCornerRadius,
    clock: {
      ...defaults.settings.clock,
      ...(partial.settings?.clock ?? {}),
      style: normalizedClockStyle,
      fontWeight: normalizedClockWeight,
    },
    wallpaper: {
      ...defaults.settings.wallpaper,
      ...(rawWallpaper ?? {}),
      mode: normalizedWallpaperMode,
      enabled: normalizedWallpaperMode !== 'none',
      darkGradientId:
        typeof rawWallpaper?.darkGradientId === 'string' &&
        rawWallpaper.darkGradientId
          ? rawWallpaper.darkGradientId
          : defaults.settings.wallpaper.darkGradientId,
      customGradient: {
        ...defaults.settings.wallpaper.customGradient,
        ...(rawWallpaper?.customGradient ?? {}),
      },
      darkCustomGradient: {
        ...defaults.settings.wallpaper.darkCustomGradient,
        ...(rawWallpaper?.darkCustomGradient ?? {}),
      },
    },
  };

  if (!spaces.some((s) => s.id === mergedSettings.activeSpaceId)) {
    mergedSettings.activeSpaceId = spaces[0].id;
  }

  const readingList: ReadingItem[] = Array.isArray(partial.readingList)
    ? partial.readingList.filter(
        (item): item is ReadingItem =>
          Boolean(item) &&
          typeof item.id === 'string' &&
          typeof item.title === 'string' &&
          typeof item.url === 'string' &&
          typeof item.createdAt === 'number'
      )
    : [];

  return {
    version: 2,
    settings: mergedSettings,
    searchEngines:
      Array.isArray(partial.searchEngines) && partial.searchEngines.length > 0
        ? partial.searchEngines
        : defaults.searchEngines,
    spaces,
    readingList,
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
          const parsed = JSON.parse(raw) as LegacyV1Data;
          const merged = normalizeCoveData(parsed);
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
      return normalizeCoveData(JSON.parse(raw) as LegacyV1Data);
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
      return normalizeCoveData(JSON.parse(raw) as LegacyV1Data);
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
    const prevChunks =
      (prevMetaObj[SYNC_META_KEY] as { chunks?: number } | undefined)?.chunks ??
      0;

    const payload: Record<string, unknown> = {
      [SYNC_META_KEY]: { chunks: chunks.length, updatedAt: Date.now() },
    };
    chunks.forEach((chunk, index) => {
      payload[`${SYNC_CHUNK_PREFIX}${index}`] = chunk;
    });

    await chrome.storage.sync.set(payload);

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

export function subscribeExternalSync(
  onUpdate: (data: CoveData) => void
): () => void {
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
