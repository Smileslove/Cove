import { useCallback, useEffect, useRef, useState } from 'react';
import { createDefaultData } from '../constants/defaults';
import {
  loadCachedCoveDataSync,
  loadCoveData,
  saveCoveData,
  subscribeExternalSync,
} from '../storage/syncStorage';
import {
  deleteWallpaperBlob,
  loadWallpaperBlob,
  saveWallpaperBlob,
} from '../storage/wallpaperDb';
import type {
  AppSettings,
  Category,
  CoveData,
  LinkItem,
  SearchEngine,
} from '../types';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeUrl(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

export function useCoveStore() {
  const [data, setData] = useState<CoveData>(() => loadCachedCoveDataSync());
  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const isHydratedRef = useRef(false);

  // Hydrate from chrome.storage.sync on mount
  useEffect(() => {
    let active = true;
    void loadCoveData().then((loaded) => {
      if (active) {
        isHydratedRef.current = true;
        setData(loaded);
      }
    });

    const unsub = subscribeExternalSync((synced) => {
      setData(synced);
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

  // Load custom wallpaper from local IndexedDB
  useEffect(() => {
    let objectUrl: string | null = null;
    void loadWallpaperBlob().then((blob) => {
      if (blob) {
        objectUrl = URL.createObjectURL(blob);
        setWallpaperUrl(objectUrl);
      }
    });

    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, []);

  const persist = useCallback((next: CoveData) => {
    if (saveTimerRef.current) {
      window.clearTimeout(saveTimerRef.current);
    }
    saveTimerRef.current = window.setTimeout(() => {
      void saveCoveData(next);
    }, 180);
  }, []);

  const updateData = useCallback(
    (updater: (prev: CoveData) => CoveData) => {
      setData((prev) => {
        const next = updater(prev);
        persist(next);
        return next;
      });
    },
    [persist]
  );

  const updateSettings = useCallback(
    (patch: Partial<AppSettings>) => {
      updateData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          ...patch,
          clock: patch.clock
            ? { ...prev.settings.clock, ...patch.clock }
            : prev.settings.clock,
          wallpaper: patch.wallpaper
            ? { ...prev.settings.wallpaper, ...patch.wallpaper }
            : prev.settings.wallpaper,
        },
      }));
    },
    [updateData]
  );

  const addCategory = useCallback(
    (title: string, icon?: string) => {
      const cat: Category = {
        id: uid('cat'),
        title: title.trim(),
        icon: icon || undefined,
        items: [],
      };
      updateData((prev) => ({
        ...prev,
        categories: [...prev.categories, cat],
      }));
    },
    [updateData]
  );

  const updateCategory = useCallback(
    (categoryId: string, title: string, icon?: string) => {
      updateData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId
            ? { ...c, title: title.trim(), icon: icon || undefined }
            : c
        ),
      }));
    },
    [updateData]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      updateData((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== categoryId),
      }));
    },
    [updateData]
  );

  const setCategories = useCallback(
    (categories: Category[]) => {
      updateData((prev) => ({
        ...prev,
        categories,
      }));
    },
    [updateData]
  );

  const addLink = useCallback(
    (categoryId: string, link: Omit<LinkItem, 'id'>) => {
      const nextLink: LinkItem = {
        ...link,
        id: uid('link'),
        title: link.title.trim(),
        url: normalizeUrl(link.url),
      };
      updateData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId ? { ...c, items: [...c.items, nextLink] } : c
        ),
      }));
    },
    [updateData]
  );

  const updateLink = useCallback(
    (categoryId: string, linkId: string, patch: Omit<LinkItem, 'id'>) => {
      updateData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId
            ? {
                ...c,
                items: c.items.map((item) =>
                  item.id === linkId
                    ? {
                        ...item,
                        ...patch,
                        title: patch.title.trim(),
                        url: normalizeUrl(patch.url),
                      }
                    : item
                ),
              }
            : c
        ),
      }));
    },
    [updateData]
  );

  const deleteLink = useCallback(
    (categoryId: string, linkId: string) => {
      updateData((prev) => ({
        ...prev,
        categories: prev.categories.map((c) =>
          c.id === categoryId
            ? { ...c, items: c.items.filter((i) => i.id !== linkId) }
            : c
        ),
      }));
    },
    [updateData]
  );

  const addSearchEngine = useCallback(
    (name: string, urlTemplate: string) => {
      const engine: SearchEngine = {
        id: uid('eng'),
        name: name.trim(),
        urlTemplate: normalizeUrl(urlTemplate),
        isCustom: true,
      };
      updateData((prev) => ({
        ...prev,
        searchEngines: [...prev.searchEngines, engine],
      }));
    },
    [updateData]
  );

  const deleteSearchEngine = useCallback(
    (engineId: string) => {
      updateData((prev) => {
        const remaining = prev.searchEngines.filter((e) => e.id !== engineId);
        if (remaining.length === 0) return prev;
        const activeId =
          prev.settings.activeSearchEngineId === engineId
            ? remaining[0].id
            : prev.settings.activeSearchEngineId;
        return {
          ...prev,
          searchEngines: remaining,
          settings: {
            ...prev.settings,
            activeSearchEngineId: activeId,
          },
        };
      });
    },
    [updateData]
  );

  const uploadWallpaper = useCallback(
    async (file: File) => {
      await saveWallpaperBlob(file);
      const url = URL.createObjectURL(file);
      setWallpaperUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return url;
      });
      updateSettings({
        wallpaper: {
          ...data.settings.wallpaper,
          enabled: true,
        },
      });
    },
    [data.settings.wallpaper, updateSettings]
  );

  const removeWallpaper = useCallback(async () => {
    await deleteWallpaperBlob();
    setWallpaperUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    updateSettings({
      wallpaper: {
        ...data.settings.wallpaper,
        enabled: false,
      },
    });
  }, [data.settings.wallpaper, updateSettings]);

  const importData = useCallback(
    (imported: CoveData) => {
      const defaults = createDefaultData();
      const merged: CoveData = {
        version: 1,
        settings: {
          ...defaults.settings,
          ...(imported.settings ?? {}),
          clock: {
            ...defaults.settings.clock,
            ...(imported.settings?.clock ?? {}),
          },
          wallpaper: {
            ...defaults.settings.wallpaper,
            ...(imported.settings?.wallpaper ?? {}),
          },
        },
        searchEngines:
          imported.searchEngines?.length > 0
            ? imported.searchEngines
            : defaults.searchEngines,
        categories: imported.categories,
      };
      setData(merged);
      void saveCoveData(merged);
    },
    []
  );

  const resetToDefaults = useCallback(() => {
    const defaults = createDefaultData();
    setData(defaults);
    void saveCoveData(defaults);
  }, []);

  return {
    data,
    wallpaperUrl,
    updateSettings,
    addCategory,
    updateCategory,
    deleteCategory,
    setCategories,
    addLink,
    updateLink,
    deleteLink,
    addSearchEngine,
    deleteSearchEngine,
    uploadWallpaper,
    removeWallpaper,
    importData,
    resetToDefaults,
  };
}
