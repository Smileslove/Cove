// Cove MV3 Background Worker — Right-click Context Menus for Quick Save & Read Later
// Compatible with Chrome (service_worker) and Firefox (background.scripts)

const SYNC_META_KEY = 'cove_meta';
const SYNC_CHUNK_PREFIX = 'cove_c_';
const MAX_CHUNK_CHARS = 2400;

const MENU_READ_LATER = 'cove-read-later';
const MENU_SAVE_LINK = 'cove-save-link';

function isZhLocale() {
  try {
    const lang = chrome.i18n?.getUILanguage?.() || navigator.language || '';
    return lang.toLowerCase().startsWith('zh');
  } catch {
    return false;
  }
}

function cleanCompareUrl(raw) {
  try {
    const u = new URL(raw);
    return `${u.origin}${u.pathname}`.replace(/\/$/, '').toLowerCase();
  } catch {
    return String(raw || '').trim().toLowerCase();
  }
}

function fallbackTitleFromUrl(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

function createId(prefix) {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

async function loadSyncData() {
  const metaObj = await chrome.storage.sync.get([SYNC_META_KEY]);
  const meta = metaObj[SYNC_META_KEY];
  if (!meta || typeof meta.chunks !== 'number' || meta.chunks <= 0) {
    return null;
  }
  const keys = Array.from(
    { length: meta.chunks },
    (_, i) => `${SYNC_CHUNK_PREFIX}${i}`
  );
  const chunkObj = await chrome.storage.sync.get(keys);
  const raw = keys.map((k) => chunkObj[k] || '').join('');
  if (!raw) return null;
  return JSON.parse(raw);
}

async function saveSyncData(data) {
  const serialized = JSON.stringify(data);
  const chunks = [];
  for (let i = 0; i < serialized.length; i += MAX_CHUNK_CHARS) {
    chunks.push(serialized.slice(i, i + MAX_CHUNK_CHARS));
  }

  const prevMetaObj = await chrome.storage.sync.get([SYNC_META_KEY]);
  const prevChunks = prevMetaObj[SYNC_META_KEY]?.chunks ?? 0;

  const payload = {
    [SYNC_META_KEY]: { chunks: chunks.length, updatedAt: Date.now() },
  };
  chunks.forEach((chunk, i) => {
    payload[`${SYNC_CHUNK_PREFIX}${i}`] = chunk;
  });

  await chrome.storage.sync.set(payload);

  if (prevChunks > chunks.length) {
    const staleKeys = [];
    for (let i = chunks.length; i < prevChunks; i++) {
      staleKeys.push(`${SYNC_CHUNK_PREFIX}${i}`);
    }
    await chrome.storage.sync.remove(staleKeys);
  }
}

async function flashBadge(text, color) {
  try {
    await chrome.action.setBadgeBackgroundColor({ color });
    await chrome.action.setBadgeText({ text });
    setTimeout(() => {
      chrome.action.setBadgeText({ text: '' }).catch(() => {});
    }, 2000);
  } catch {
    // ignore if badge API unavailable
  }
}

function registerContextMenus() {
  if (!chrome.contextMenus) return;
  const zh = isZhLocale();
  chrome.contextMenus.removeAll(() => {
    chrome.contextMenus.create({
      id: MENU_READ_LATER,
      title: zh ? '加入 Cove 稍后阅读' : 'Add to Cove Reading List',
      contexts: ['page', 'link'],
    });
    chrome.contextMenus.create({
      id: MENU_SAVE_LINK,
      title: zh ? '收藏到 Cove 导航' : 'Save to Cove',
      contexts: ['page', 'link'],
    });
  });
}

chrome.runtime.onInstalled.addListener(registerContextMenus);
chrome.runtime.onStartup?.addListener(registerContextMenus);

chrome.contextMenus?.onClicked.addListener(async (info, tab) => {
  const targetUrl = info.linkUrl || info.pageUrl || tab?.url || '';
  if (!/^https?:\/\//i.test(targetUrl)) return;

  const targetTitle = info.linkUrl
    ? (info.selectionText || '').trim() || fallbackTitleFromUrl(targetUrl)
    : (tab?.title || '').trim() || fallbackTitleFromUrl(targetUrl);

  if (info.menuItemId === MENU_SAVE_LINK && !info.linkUrl) {
    // For current page, prefer opening the rich Cove Popup picker when supported
    if (typeof chrome.action?.openPopup === 'function') {
      try {
        await chrome.action.openPopup();
        return;
      } catch {
        // Fallback to direct save below
      }
    }
  }

  try {
    const data = await loadSyncData();
    if (!data) {
      await flashBadge('!', '#d97706');
      return;
    }

    const compare = cleanCompareUrl(targetUrl);

    if (info.menuItemId === MENU_READ_LATER) {
      const list = Array.isArray(data.readingList) ? data.readingList : [];
      const exists = list.some(
        (item) => !item.readAt && cleanCompareUrl(item.url) === compare
      );
      if (!exists) {
        data.readingList = [
          {
            id: createId('read'),
            title: targetTitle,
            url: targetUrl,
            createdAt: Date.now(),
          },
          ...list,
        ];
        await saveSyncData(data);
      }
      await flashBadge('✓', '#10b981');
      return;
    }

    if (info.menuItemId === MENU_SAVE_LINK) {
      const spaces = Array.isArray(data.spaces) ? data.spaces : [];
      const activeSpace =
        spaces.find((s) => s.id === data.settings?.activeSpaceId) || spaces[0];
      if (!activeSpace) return;

      const allLinks = [
        ...(activeSpace.pinned || []),
        ...(activeSpace.categories || []).flatMap((c) => c.items || []),
      ];
      const exists = allLinks.some(
        (item) => cleanCompareUrl(item.url) === compare
      );

      if (!exists) {
        const newLink = {
          id: createId('lnk'),
          title: targetTitle,
          url: targetUrl,
          icon: { type: 'auto' },
        };
        if (activeSpace.categories && activeSpace.categories.length > 0) {
          activeSpace.categories[0].items = [
            ...(activeSpace.categories[0].items || []),
            newLink,
          ];
        } else {
          activeSpace.pinned = [...(activeSpace.pinned || []), newLink];
        }
        await saveSyncData(data);
      }
      await flashBadge('✓', '#2563eb');
    }
  } catch (err) {
    console.warn('[Cove] Context menu action failed:', err);
    await flashBadge('!', '#e11d48');
  }
});
