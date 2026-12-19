import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createDefaultData } from '../constants/defaults';
import {
  loadCachedCoveDataSync,
  loadCoveData,
  normalizeCoveData,
  saveCoveData,
  subscribeExternalSync,
} from '../storage/syncStorage';
import {
  deleteWallpaperBlob,
  loadWallpaperBlob,
  saveWallpaperBlob,
} from '../storage/wallpaperDb';
import {
  isExtensionRuntime,
  loadWebDavConfig,
  uploadToWebDav,
} from '../storage/webdav';
import type {
  AppSettings,
  Category,
  CoveData,
  LinkItem,
  ReadingItem,
  SearchEngine,
  Space,
} from '../types';

const MAX_READ_ARCHIVE = 30;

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

export function cleanCompareUrl(raw: string): string {
  try {
    const u = new URL(normalizeUrl(raw));
    return `${u.origin}${u.pathname.replace(/\/$/, '')}${u.search}`.toLowerCase();
  } catch {
    return raw.trim().toLowerCase();
  }
}

export function useCoveStore() {
  const [data, setData] = useState<CoveData>(() => loadCachedCoveDataSync());
  const [wallpaperUrl, setWallpaperUrl] = useState<string | null>(null);
  const saveTimerRef = useRef<number | null>(null);
  const webdavTimerRef = useRef<number | null>(null);

  useEffect(() => {
    let active = true;
    void loadCoveData().then((loaded) => {
      if (active) setData(loaded);
    });

    const unsub = subscribeExternalSync((synced) => {
      setData(synced);
    });

    return () => {
      active = false;
      unsub();
    };
  }, []);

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

    if (isExtensionRuntime()) {
      if (webdavTimerRef.current) {
        window.clearTimeout(webdavTimerRef.current);
      }
      webdavTimerRef.current = window.setTimeout(() => {
        void loadWebDavConfig().then((cfg) => {
          if (cfg.autoSync && cfg.url && cfg.username && cfg.password) {
            void uploadToWebDav(cfg, next, { silent: true });
          }
        });
      }, 30000);
    }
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

  const activeSpace: Space = useMemo(() => {
    return (
      data.spaces.find((s) => s.id === data.settings.activeSpaceId) ??
      data.spaces[0]
    );
  }, [data.spaces, data.settings.activeSpaceId]);

  const updateActiveSpace = useCallback(
    (updater: (space: Space) => Space) => {
      updateData((prev) => {
        const targetId =
          prev.spaces.find((s) => s.id === prev.settings.activeSpaceId)?.id ??
          prev.spaces[0]?.id;
        return {
          ...prev,
          spaces: prev.spaces.map((s) => (s.id === targetId ? updater(s) : s)),
        };
      });
    },
    [updateData]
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

  // Space CRUD
  const selectSpace = useCallback(
    (spaceId: string) => {
      updateSettings({ activeSpaceId: spaceId });
    },
    [updateSettings]
  );

  const addSpace = useCallback(
    (title: string, icon?: string) => {
      const nextSpace: Space = {
        id: uid('space'),
        title: title.trim(),
        icon: icon || undefined,
        pinned: [],
        categories: [],
      };
      updateData((prev) => ({
        ...prev,
        settings: {
          ...prev.settings,
          activeSpaceId: nextSpace.id,
        },
        spaces: [...prev.spaces, nextSpace],
      }));
    },
    [updateData]
  );

  const updateSpace = useCallback(
    (spaceId: string, title: string, icon?: string) => {
      updateData((prev) => ({
        ...prev,
        spaces: prev.spaces.map((s) =>
          s.id === spaceId
            ? { ...s, title: title.trim(), icon: icon || undefined }
            : s
        ),
      }));
    },
    [updateData]
  );

  const deleteSpace = useCallback(
    (spaceId: string) => {
      updateData((prev) => {
        if (prev.spaces.length <= 1) return prev;
        const remaining = prev.spaces.filter((s) => s.id !== spaceId);
        const nextActive =
          prev.settings.activeSpaceId === spaceId
            ? remaining[0].id
            : prev.settings.activeSpaceId;
        return {
          ...prev,
          settings: {
            ...prev.settings,
            activeSpaceId: nextActive,
          },
          spaces: remaining,
        };
      });
    },
    [updateData]
  );

  // Pinned (ungrouped) links CRUD inside active space
  const addPinnedLink = useCallback(
    (link: Omit<LinkItem, 'id'>) => {
      const nextLink: LinkItem = {
        ...link,
        id: uid('pin'),
        title: link.title.trim(),
        url: normalizeUrl(link.url),
      };
      updateActiveSpace((sp) => ({
        ...sp,
        pinned: [...sp.pinned, nextLink],
      }));
    },
    [updateActiveSpace]
  );

  const updatePinnedLink = useCallback(
    (linkId: string, patch: Omit<LinkItem, 'id'>) => {
      updateActiveSpace((sp) => ({
        ...sp,
        pinned: sp.pinned.map((item) =>
          item.id === linkId
            ? {
                ...item,
                ...patch,
                title: patch.title.trim(),
                url: normalizeUrl(patch.url),
              }
            : item
        ),
      }));
    },
    [updateActiveSpace]
  );

  const deletePinnedLink = useCallback(
    (linkId: string) => {
      updateActiveSpace((sp) => ({
        ...sp,
        pinned: sp.pinned.filter((i) => i.id !== linkId),
      }));
    },
    [updateActiveSpace]
  );

  // Category CRUD inside active space
  const addCategory = useCallback(
    (title: string, icon?: string) => {
      const cat: Category = {
        id: uid('cat'),
        title: title.trim(),
        icon: icon || undefined,
        items: [],
      };
      updateActiveSpace((sp) => ({
        ...sp,
        categories: [...sp.categories, cat],
      }));
    },
    [updateActiveSpace]
  );

  const updateCategory = useCallback(
    (categoryId: string, title: string, icon?: string) => {
      updateActiveSpace((sp) => ({
        ...sp,
        categories: sp.categories.map((c) =>
          c.id === categoryId
            ? { ...c, title: title.trim(), icon: icon || undefined }
            : c
        ),
      }));
    },
    [updateActiveSpace]
  );

  const toggleCategoryCollapse = useCallback(
    (categoryId: string) => {
      updateActiveSpace((sp) => ({
        ...sp,
        categories: sp.categories.map((c) =>
          c.id === categoryId ? { ...c, collapsed: !c.collapsed } : c
        ),
      }));
    },
    [updateActiveSpace]
  );

  const deleteCategory = useCallback(
    (categoryId: string) => {
      updateActiveSpace((sp) => ({
        ...sp,
        categories: sp.categories.filter((c) => c.id !== categoryId),
      }));
    },
    [updateActiveSpace]
  );

  const setCategories = useCallback(
    (categories: Category[]) => {
      updateActiveSpace((sp) => ({
        ...sp,
        categories,
      }));
    },
    [updateActiveSpace]
  );

  const setSpaceContent = useCallback(
    (pinned: LinkItem[], categories: Category[]) => {
      updateActiveSpace((sp) => ({
        ...sp,
        pinned,
        categories,
      }));
    },
    [updateActiveSpace]
  );

  // Category Link CRUD inside active space
  const addLink = useCallback(
    (categoryId: string, link: Omit<LinkItem, 'id'>) => {
      const nextLink: LinkItem = {
        ...link,
        id: uid('link'),
        title: link.title.trim(),
        url: normalizeUrl(link.url),
      };
      updateActiveSpace((sp) => ({
        ...sp,
        categories: sp.categories.map((c) =>
          c.id === categoryId ? { ...c, items: [...c.items, nextLink] } : c
        ),
      }));
    },
    [updateActiveSpace]
  );

  const updateLink = useCallback(
    (categoryId: string, linkId: string, patch: Omit<LinkItem, 'id'>) => {
      updateActiveSpace((sp) => ({
        ...sp,
        categories: sp.categories.map((c) =>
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
    [updateActiveSpace]
  );

  const deleteLink = useCallback(
    (categoryId: string, linkId: string) => {
      updateActiveSpace((sp) => ({
        ...sp,
        categories: sp.categories.map((c) =>
          c.id === categoryId
            ? { ...c, items: c.items.filter((i) => i.id !== linkId) }
            : c
        ),
      }));
    },
    [updateActiveSpace]
  );

  // Search Engines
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

  // Reading List (Read Later)
  const addReadingItem = useCallback(
    (title: string, rawUrl: string) => {
      const url = normalizeUrl(rawUrl);
      if (!url) return;
      const resolvedTitle = title.trim() || url.replace(/^https?:\/\//i, '');
      const needle = cleanCompareUrl(url);
      const now = Date.now();

      updateData((prev) => {
        const filtered = prev.readingList.filter(
          (item) => cleanCompareUrl(item.url) !== needle
        );
        const nextItem: ReadingItem = {
          id: uid('read'),
          title: resolvedTitle,
          url,
          createdAt: now,
        };
        return {
          ...prev,
          readingList: [nextItem, ...filtered],
        };
      });
    },
    [updateData]
  );

  const toggleReadingItemRead = useCallback(
    (itemId: string) => {
      const now = Date.now();
      updateData((prev) => {
        const updated = prev.readingList.map((item) => {
          if (item.id !== itemId) return item;
          if (item.readAt) {
            const { readAt: _, ...rest } = item;
            return { ...rest, createdAt: now };
          }
          return { ...item, readAt: now };
        });

        const unread = updated.filter((i) => !i.readAt);
        const read = updated
          .filter((i) => Boolean(i.readAt))
          .sort((a, b) => (b.readAt ?? 0) - (a.readAt ?? 0))
          .slice(0, MAX_READ_ARCHIVE);

        return {
          ...prev,
          readingList: [...unread, ...read],
        };
      });
    },
    [updateData]
  );

  const deleteReadingItem = useCallback(
    (itemId: string) => {
      updateData((prev) => ({
        ...prev,
        readingList: prev.readingList.filter((item) => item.id !== itemId),
      }));
    },
    [updateData]
  );

  const clearReadItems = useCallback(() => {
    updateData((prev) => ({
      ...prev,
      readingList: prev.readingList.filter((item) => !item.readAt),
    }));
  }, [updateData]);

  // Wallpaper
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
          mode: 'image',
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
        enabled: data.settings.wallpaper.mode === 'gradient',
        mode:
          data.settings.wallpaper.mode === 'image'
            ? 'none'
            : data.settings.wallpaper.mode,
      },
    });
  }, [data.settings.wallpaper, updateSettings]);

  const importData = useCallback((imported: CoveData) => {
    const normalized = normalizeCoveData(imported);
    setData(normalized);
    void saveCoveData(normalized);
  }, []);

  const resetToDefaults = useCallback(() => {
    const defaults = createDefaultData();
    setData(defaults);
    void saveCoveData(defaults);
  }, []);

  return {
    data,
    activeSpace,
    wallpaperUrl,
    updateSettings,
    selectSpace,
    addSpace,
    updateSpace,
    deleteSpace,
    addPinnedLink,
    updatePinnedLink,
    deletePinnedLink,
    addCategory,
    updateCategory,
    toggleCategoryCollapse,
    deleteCategory,
    setCategories,
    setSpaceContent,
    addLink,
    updateLink,
    deleteLink,
    addSearchEngine,
    deleteSearchEngine,
    addReadingItem,
    toggleReadingItemRead,
    deleteReadingItem,
    clearReadItems,
    uploadWallpaper,
    removeWallpaper,
    importData,
    resetToDefaults,
  };
}
