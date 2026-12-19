import type { CoveData } from '../types';
import { validateBackupJson } from './backup';

const WEBDAV_LOCAL_KEY = 'cove_webdav_local';
const PBKDF2_ITERATIONS = 120000;
const MIN_PBKDF2_ITERATIONS = 10000;
const MAX_PBKDF2_ITERATIONS = 1000000;

export interface WebDavConfig {
  url: string;
  username: string;
  password: string;
  filePath: string;
  passphrase: string;
  autoSync: boolean;
  lastSyncAt?: number;
}

export const DEFAULT_WEBDAV_CONFIG: WebDavConfig = {
  url: '',
  username: '',
  password: '',
  filePath: 'Cove/cove-backup.json',
  passphrase: '',
  autoSync: false,
};

interface EncryptedEnvelope {
  coveEncrypted: 1;
  alg: 'AES-256-GCM';
  kdf: 'PBKDF2-SHA256';
  iterations: number;
  salt: string;
  iv: string;
  ciphertext: string;
  exportedAt: string;
}

interface BackgroundWebDavResponse {
  ok: boolean;
  status?: number;
  body?: string;
  lastModified?: string;
  error?: string;
}

export function isExtensionRuntime(): boolean {
  return (
    typeof chrome !== 'undefined' &&
    Boolean(chrome.runtime?.id) &&
    Boolean(chrome.storage?.local)
  );
}

export function isPrivateLanHost(hostname: string): boolean {
  const h = hostname.toLowerCase();
  if (
    h === 'localhost' ||
    h === '127.0.0.1' ||
    h === '::1' ||
    h.endsWith('.local')
  ) {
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

export function validateWebDavUrl(
  rawUrl: string
): { ok: true; originPattern: string; isHttpLan: boolean } | { ok: false; code: 'INVALID_URL' | 'HTTPS_REQUIRED' } {
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol === 'https:') {
      return { ok: true, originPattern: `${parsed.origin}/*`, isHttpLan: false };
    }
    if (parsed.protocol === 'http:' && isPrivateLanHost(parsed.hostname)) {
      return { ok: true, originPattern: `${parsed.origin}/*`, isHttpLan: true };
    }
    return { ok: false, code: 'HTTPS_REQUIRED' };
  } catch {
    return { ok: false, code: 'INVALID_URL' };
  }
}

/**
 * Credentials are stored strictly in chrome.storage.local — never in sync or JSON backups.
 */
export async function loadWebDavConfig(): Promise<WebDavConfig> {
  if (!isExtensionRuntime()) {
    return { ...DEFAULT_WEBDAV_CONFIG };
  }
  try {
    const obj = await chrome.storage.local.get([WEBDAV_LOCAL_KEY]);
    const raw = obj[WEBDAV_LOCAL_KEY] as Partial<WebDavConfig> | undefined;
    if (!raw || typeof raw !== 'object') {
      return { ...DEFAULT_WEBDAV_CONFIG };
    }
    return {
      ...DEFAULT_WEBDAV_CONFIG,
      ...raw,
      filePath: raw.filePath?.trim() || DEFAULT_WEBDAV_CONFIG.filePath,
    };
  } catch {
    return { ...DEFAULT_WEBDAV_CONFIG };
  }
}

export async function saveWebDavConfig(config: WebDavConfig): Promise<void> {
  if (!isExtensionRuntime()) return;
  await chrome.storage.local.set({
    [WEBDAV_LOCAL_KEY]: {
      ...config,
      url: config.url.trim(),
      username: config.username.trim(),
      filePath: config.filePath.trim() || DEFAULT_WEBDAV_CONFIG.filePath,
    },
  });
}

export async function clearWebDavConfigAndRevoke(
  currentUrl?: string
): Promise<void> {
  if (!isExtensionRuntime()) return;
  await chrome.storage.local.remove([WEBDAV_LOCAL_KEY]);

  if (currentUrl && chrome.permissions?.remove) {
    const check = validateWebDavUrl(currentUrl);
    if (check.ok) {
      try {
        await chrome.permissions.remove({ origins: [check.originPattern] });
      } catch {
        // ignore if permission was not granted
      }
    }
  }
}

export async function hasOriginPermission(rawUrl: string): Promise<boolean> {
  if (!isExtensionRuntime() || !chrome.permissions?.contains) return false;
  const check = validateWebDavUrl(rawUrl);
  if (!check.ok) return false;
  try {
    return await chrome.permissions.contains({ origins: [check.originPattern] });
  } catch {
    return false;
  }
}

export async function requestOriginPermission(rawUrl: string): Promise<boolean> {
  if (!isExtensionRuntime() || !chrome.permissions?.request) return false;
  const check = validateWebDavUrl(rawUrl);
  if (!check.ok) return false;
  try {
    const already = await chrome.permissions.contains({
      origins: [check.originPattern],
    });
    if (already) return true;
    return await chrome.permissions.request({ origins: [check.originPattern] });
  } catch {
    return false;
  }
}

// ── Native Web Crypto API (PBKDF2-SHA256 + AES-256-GCM, zero dependencies) ──

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  const binary = atob(b64);
  const buffer = new ArrayBuffer(binary.length);
  const bytes = new Uint8Array(buffer);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

async function deriveAesKey(
  passphrase: string,
  salt: Uint8Array<ArrayBuffer>,
  iterations: number
): Promise<CryptoKey> {
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt,
      iterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

async function encryptPayload(
  plaintext: string,
  passphrase: string
): Promise<string> {
  const salt = new Uint8Array(new ArrayBuffer(16));
  const iv = new Uint8Array(new ArrayBuffer(12));
  crypto.getRandomValues(salt);
  crypto.getRandomValues(iv);
  const key = await deriveAesKey(passphrase, salt, PBKDF2_ITERATIONS);
  const encoded = new TextEncoder().encode(plaintext);
  const cipherBuf = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv },
    key,
    encoded
  );
  const envelope: EncryptedEnvelope = {
    coveEncrypted: 1,
    alg: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA256',
    iterations: PBKDF2_ITERATIONS,
    salt: bytesToBase64(salt),
    iv: bytesToBase64(iv),
    ciphertext: bytesToBase64(new Uint8Array(cipherBuf)),
    exportedAt: new Date().toISOString(),
  };
  return JSON.stringify(envelope, null, 2);
}

async function decryptEnvelope(
  envelope: EncryptedEnvelope,
  passphrase: string
): Promise<string> {
  if (!passphrase) {
    throw new Error('PASSPHRASE_REQUIRED');
  }
  try {
    const iterations = Number(envelope.iterations ?? PBKDF2_ITERATIONS);
    if (
      !Number.isInteger(iterations) ||
      iterations < MIN_PBKDF2_ITERATIONS ||
      iterations > MAX_PBKDF2_ITERATIONS
    ) {
      throw new Error('DECRYPT_FAILED');
    }
    const salt = base64ToBytes(envelope.salt);
    const iv = base64ToBytes(envelope.iv);
    const cipherBytes = base64ToBytes(envelope.ciphertext);
    const key = await deriveAesKey(passphrase, salt, iterations);
    const plainBuf = await crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      key,
      cipherBytes
    );
    return new TextDecoder().decode(plainBuf);
  } catch {
    throw new Error('DECRYPT_FAILED');
  }
}

function sendBackgroundWebDav(
  action: 'test' | 'upload' | 'download',
  config: WebDavConfig,
  body?: string
): Promise<BackgroundWebDavResponse> {
  return new Promise((resolve) => {
    chrome.runtime.sendMessage(
      {
        type: 'cove:webdav',
        action,
        config: {
          url: config.url.trim(),
          username: config.username.trim(),
          password: config.password,
          filePath: config.filePath.trim() || DEFAULT_WEBDAV_CONFIG.filePath,
        },
        body,
      },
      (res: BackgroundWebDavResponse | undefined) => {
        if (chrome.runtime.lastError) {
          resolve({
            ok: false,
            error: chrome.runtime.lastError.message || 'RUNTIME_ERROR',
          });
          return;
        }
        resolve(res ?? { ok: false, error: 'NO_RESPONSE' });
      }
    );
  });
}

export async function testWebDavConnection(
  config: WebDavConfig
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (!isExtensionRuntime()) return { ok: false, error: 'EXTENSION_ONLY' };
  const urlCheck = validateWebDavUrl(config.url);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.code };

  const granted = await requestOriginPermission(config.url);
  if (!granted) return { ok: false, error: 'PERMISSION_DENIED' };

  const res = await sendBackgroundWebDav('test', config);
  return res.ok ? { ok: true } : { ok: false, error: res.error || 'UNKNOWN' };
}

export async function uploadToWebDav(
  config: WebDavConfig,
  data: CoveData,
  options: { silent?: boolean } = {}
): Promise<{ ok: true; syncedAt: number } | { ok: false; error: string }> {
  if (!isExtensionRuntime()) return { ok: false, error: 'EXTENSION_ONLY' };
  const urlCheck = validateWebDavUrl(config.url);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.code };

  const granted = options.silent
    ? await hasOriginPermission(config.url)
    : await requestOriginPermission(config.url);
  if (!granted) return { ok: false, error: 'PERMISSION_DENIED' };

  const plainPayload = JSON.stringify(
    {
      app: 'Cove',
      exportedAt: new Date().toISOString(),
      data,
    },
    null,
    2
  );

  const body = config.passphrase.trim()
    ? await encryptPayload(plainPayload, config.passphrase.trim())
    : plainPayload;

  const res = await sendBackgroundWebDav('upload', config, body);
  if (!res.ok) return { ok: false, error: res.error || 'UNKNOWN' };

  const syncedAt = Date.now();
  const latest = await loadWebDavConfig();
  if (latest.url.trim()) {
    await saveWebDavConfig({ ...latest, lastSyncAt: syncedAt });
  }
  return { ok: true, syncedAt };
}

export async function downloadFromWebDav(
  config: WebDavConfig
): Promise<
  | { ok: true; data: CoveData; exportedAt?: string; encrypted: boolean }
  | { ok: false; error: string }
> {
  if (!isExtensionRuntime()) return { ok: false, error: 'EXTENSION_ONLY' };
  const urlCheck = validateWebDavUrl(config.url);
  if (!urlCheck.ok) return { ok: false, error: urlCheck.code };

  const granted = await requestOriginPermission(config.url);
  if (!granted) return { ok: false, error: 'PERMISSION_DENIED' };

  const res = await sendBackgroundWebDav('download', config);
  if (!res.ok || typeof res.body !== 'string') {
    return { ok: false, error: res.error || 'UNKNOWN' };
  }

  let rawJsonText = res.body;
  let encrypted = false;

  try {
    const parsedTop = JSON.parse(res.body) as Partial<EncryptedEnvelope>;
    if (parsedTop && parsedTop.coveEncrypted === 1 && parsedTop.ciphertext) {
      encrypted = true;
      rawJsonText = await decryptEnvelope(
        parsedTop as EncryptedEnvelope,
        config.passphrase.trim()
      );
    }
  } catch (err) {
    if (
      err instanceof Error &&
      (err.message === 'PASSPHRASE_REQUIRED' || err.message === 'DECRYPT_FAILED')
    ) {
      return { ok: false, error: err.message };
    }
    return { ok: false, error: 'INVALID_BACKUP' };
  }

  let parsedPayload: { exportedAt?: string } | null = null;
  try {
    parsedPayload = JSON.parse(rawJsonText) as { exportedAt?: string };
  } catch {
    return { ok: false, error: 'INVALID_BACKUP' };
  }

  const validated = validateBackupJson(rawJsonText);
  if (!validated) {
    return { ok: false, error: 'INVALID_BACKUP' };
  }

  return {
    ok: true,
    data: validated,
    exportedAt: parsedPayload?.exportedAt || res.lastModified,
    encrypted,
  };
}
