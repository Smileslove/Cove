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

// ── WebDAV Background Proxy (CORS-free, single-origin optional permission) ──

function isPrivateLanHost(hostname) {
  const h = String(hostname || '').toLowerCase();
  if (h === 'localhost' || h === '127.0.0.1' || h === '::1' || h.endsWith('.local')) {
    return true;
  }
  if (/^10\./.test(h) || /^192\.168\./.test(h)) return true;
  const m172 = h.match(/^172\.(\d+)\./);
  if (m172) {
    const second = Number(m172[1]);
    if (second >= 16 && second <= 31) return true;
  }
  return false;
}

function encodeBasicAuth(username, password) {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `Basic ${btoa(binary)}`;
}

const WEBDAV_TIMEOUT_MS = 15000;

function webdavFetch(url, options) {
  const signal =
    typeof AbortSignal !== 'undefined' &&
    typeof AbortSignal.timeout === 'function'
      ? AbortSignal.timeout(WEBDAV_TIMEOUT_MS)
      : undefined;
  return fetch(url, {
    ...options,
    credentials: 'omit',
    ...(signal ? { signal } : {}),
  });
}

function resolveWebDavTarget(baseUrl, filePath) {
  const cleanBase = String(baseUrl || '').trim().replace(/\/+$/, '');
  const parsed = new URL(cleanBase);
  if (parsed.protocol !== 'https:') {
    if (parsed.protocol === 'http:' && isPrivateLanHost(parsed.hostname)) {
      // Allowed for local LAN NAS only
    } else {
      throw new Error('HTTPS_REQUIRED');
    }
  }
  const cleanFile = String(filePath || 'Cove/cove-backup.json')
    .trim()
    .replace(/^\/+/, '');
  const rawSegments = cleanFile.split('/').filter(Boolean);
  if (
    rawSegments.length === 0 ||
    rawSegments.some((seg) => seg === '.' || seg === '..')
  ) {
    throw new Error('INVALID_PATH');
  }
  const fullUrl = `${cleanBase}/${rawSegments.map(encodeURIComponent).join('/')}`;
  const parentDirs = [];
  for (let i = 0; i < rawSegments.length - 1; i++) {
    parentDirs.push(
      `${cleanBase}/${rawSegments
        .slice(0, i + 1)
        .map(encodeURIComponent)
        .join('/')}/`
    );
  }
  return { cleanBase, fullUrl, parentDirs };
}

async function ensureParentDirs(parentDirs, authHeader) {
  for (const dirUrl of parentDirs) {
    const res = await webdavFetch(dirUrl, {
      method: 'MKCOL',
      headers: { Authorization: authHeader },
    });
    // 201 Created, 405 Method Not Allowed (already exists), 301/409 (already exists on some servers)
    if (!res.ok && res.status !== 405 && res.status !== 301 && res.status !== 409) {
      throw new Error(`MKCOL_${res.status}`);
    }
  }
}

chrome.runtime.onMessage?.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== 'cove:webdav') return false;
  if (sender?.id && chrome.runtime?.id && sender.id !== chrome.runtime.id) {
    return false;
  }

  (async () => {
    const { action, config, body } = message;
    const { cleanBase, fullUrl, parentDirs } = resolveWebDavTarget(
      config.url,
      config.filePath
    );
    const authHeader = encodeBasicAuth(config.username || '', config.password || '');

    if (action === 'test') {
      const res = await webdavFetch(`${cleanBase}/`, {
        method: 'PROPFIND',
        headers: {
          Authorization: authHeader,
          Depth: '0',
        },
      });
      if (res.status === 401 || res.status === 403) {
        return { ok: false, status: res.status, error: 'AUTH_FAILED' };
      }
      if (res.ok || res.status === 207) {
        return { ok: true, status: res.status };
      }
      // Fallback to OPTIONS for minimal WebDAV servers
      const optRes = await webdavFetch(`${cleanBase}/`, {
        method: 'OPTIONS',
        headers: { Authorization: authHeader },
      });
      if (optRes.status === 401 || optRes.status === 403) {
        return { ok: false, status: optRes.status, error: 'AUTH_FAILED' };
      }
      return optRes.ok
        ? { ok: true, status: optRes.status }
        : { ok: false, status: optRes.status, error: `HTTP_${optRes.status}` };
    }

    if (action === 'upload') {
      const doPut = () =>
        webdavFetch(fullUrl, {
          method: 'PUT',
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/json; charset=utf-8',
          },
          body: String(body ?? ''),
        });

      let res = await doPut();
      // Only create parent directories when server reports missing parent (409 / 404)
      if ((res.status === 409 || res.status === 404) && parentDirs.length > 0) {
        await ensureParentDirs(parentDirs, authHeader);
        res = await doPut();
      }
      if (res.status === 401 || res.status === 403) {
        return { ok: false, status: res.status, error: 'AUTH_FAILED' };
      }
      if (!res.ok) {
        return { ok: false, status: res.status, error: `HTTP_${res.status}` };
      }
      return { ok: true, status: res.status };
    }

    if (action === 'download') {
      const res = await webdavFetch(fullUrl, {
        method: 'GET',
        headers: {
          Authorization: authHeader,
          'Cache-Control': 'no-cache',
        },
      });
      if (res.status === 401 || res.status === 403) {
        return { ok: false, status: res.status, error: 'AUTH_FAILED' };
      }
      if (res.status === 404) {
        return { ok: false, status: 404, error: 'NOT_FOUND' };
      }
      if (!res.ok) {
        return { ok: false, status: res.status, error: `HTTP_${res.status}` };
      }
      const text = await res.text();
      return {
        ok: true,
        status: res.status,
        body: text,
        lastModified: res.headers.get('last-modified') || undefined,
      };
    }

    return { ok: false, error: 'UNKNOWN_ACTION' };
  })()
    .then(sendResponse)
    .catch((err) => {
      const isTimeout =
        err instanceof Error &&
        (err.name === 'TimeoutError' || err.name === 'AbortError');
      sendResponse({
        ok: false,
        error: isTimeout
          ? 'TIMEOUT'
          : err instanceof Error
            ? err.message
            : 'NETWORK_ERROR',
      });
    });

  return true; // keep message channel open for async response
});
