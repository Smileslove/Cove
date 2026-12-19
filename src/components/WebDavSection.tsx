import {
  ChevronDown,
  ChevronRight,
  CloudDownload,
  CloudUpload,
  Eye,
  EyeOff,
  Loader2,
  Lock,
  PlugZap,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import {
  DEFAULT_WEBDAV_CONFIG,
  clearWebDavConfigAndRevoke,
  downloadFromWebDav,
  isExtensionRuntime,
  loadWebDavConfig,
  saveWebDavConfig,
  testWebDavConnection,
  uploadToWebDav,
  validateWebDavUrl,
  type WebDavConfig,
} from '../storage/webdav';
import type { CoveData } from '../types';

interface WebDavSectionProps {
  data: CoveData;
  onImportData: (data: CoveData) => void;
}

export function WebDavSection({ data, onImportData }: WebDavSectionProps) {
  const { locale } = useI18n();
  const isZh = locale === 'zh-CN';
  const isExt = isExtensionRuntime();

  const [expanded, setExpanded] = useState(false);
  const [config, setConfig] = useState<WebDavConfig>(DEFAULT_WEBDAV_CONFIG);
  const [showPassword, setShowPassword] = useState(false);
  const [showPassphrase, setShowPassphrase] = useState(false);
  const [busy, setBusy] = useState<'test' | 'upload' | 'download' | null>(null);
  const [status, setStatus] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);
  const saveTimerRef = useRef<number | null>(null);

  useEffect(() => {
    void loadWebDavConfig().then((loaded) => {
      setConfig(loaded);
    });
    return () => {
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
    };
  }, []);

  const isConfigured = Boolean(
    config.url.trim() && config.username.trim() && config.password
  );
  const urlValidation = config.url.trim()
    ? validateWebDavUrl(config.url)
    : null;

  const formatError = (code: string): string => {
    const mapZh: Record<string, string> = {
      EXTENSION_ONLY: 'WebDAV 同步仅在安装为浏览器扩展后可用',
      INVALID_URL: '服务器地址格式不正确，请输入完整 URL',
      INVALID_PATH: '云端文件路径不能包含 . 或 .. 路径段',
      HTTPS_REQUIRED: '为保障密码安全，公网服务器请使用 HTTPS 协议',
      PERMISSION_DENIED: '未授予该域名的网络访问权限',
      AUTH_FAILED: '鉴权失败，请检查用户名与应用专用密码',
      NOT_FOUND: '云端尚未找到备份文件，请先点击「上传」',
      TIMEOUT: '连接超时（15 秒），请检查服务器地址或网络状态',
      PASSPHRASE_REQUIRED: '云端备份已加密，请先填写加密口令',
      DECRYPT_FAILED: '解密失败，加密口令不正确或文件已损坏',
      INVALID_BACKUP: '云端文件不是有效的 Cove 备份格式',
    };
    const mapEn: Record<string, string> = {
      EXTENSION_ONLY: 'WebDAV sync is available when loaded as a browser extension',
      INVALID_URL: 'Invalid server URL format',
      INVALID_PATH: 'Remote file path cannot contain . or .. segments',
      HTTPS_REQUIRED: 'HTTPS is required for non-local WebDAV servers',
      PERMISSION_DENIED: 'Host permission for this WebDAV server was denied',
      AUTH_FAILED: 'Authentication failed — check username and app password',
      NOT_FOUND: 'No remote backup file found yet. Upload first.',
      TIMEOUT: 'Request timed out (15s) — check server URL or network',
      PASSPHRASE_REQUIRED: 'Remote backup is encrypted — enter your passphrase',
      DECRYPT_FAILED: 'Decryption failed — wrong passphrase or corrupted file',
      INVALID_BACKUP: 'Remote file is not a valid Cove backup',
    };
    return (isZh ? mapZh[code] : mapEn[code]) || `${isZh ? '请求失败' : 'Request failed'} (${code})`;
  };

  const updateField = <K extends keyof WebDavConfig>(
    key: K,
    value: WebDavConfig[K]
  ) => {
    setConfig((prev) => {
      const next = { ...prev, [key]: value };
      if (saveTimerRef.current) {
        window.clearTimeout(saveTimerRef.current);
      }
      saveTimerRef.current = window.setTimeout(() => {
        void saveWebDavConfig(next);
      }, 300);
      return next;
    });
    setStatus(null);
  };

  const handleTest = async () => {
    setBusy('test');
    setStatus(null);
    await saveWebDavConfig(config);
    const res = await testWebDavConnection(config);
    setBusy(null);
    if (res.ok) {
      setStatus({
        type: 'ok',
        text: isZh ? '连接成功，已授予该域名安全访问权限' : 'Connected successfully',
      });
    } else {
      setStatus({ type: 'err', text: formatError(res.error) });
    }
  };

  const handleUpload = async () => {
    setBusy('upload');
    setStatus(null);
    await saveWebDavConfig(config);
    const res = await uploadToWebDav(config, data);
    setBusy(null);
    if (res.ok) {
      setConfig((prev) => ({ ...prev, lastSyncAt: res.syncedAt }));
      setStatus({
        type: 'ok',
        text: config.passphrase.trim()
          ? isZh
            ? '已端到端加密并上传至 WebDAV'
            : 'Encrypted & uploaded to WebDAV'
          : isZh
            ? '已上传至 WebDAV'
            : 'Uploaded to WebDAV',
      });
    } else {
      setStatus({ type: 'err', text: formatError(res.error) });
    }
  };

  const handleDownload = async () => {
    setBusy('download');
    setStatus(null);
    await saveWebDavConfig(config);
    const res = await downloadFromWebDav(config);
    setBusy(null);
    if (!res.ok) {
      setStatus({ type: 'err', text: formatError(res.error) });
      return;
    }

    const timeLabel = res.exportedAt
      ? new Date(res.exportedAt).toLocaleString()
      : isZh
        ? '未知时间'
        : 'unknown time';
    const confirmMsg = isZh
      ? `已验证云端备份（${res.encrypted ? 'AES-256 加密 · ' : ''}${timeLabel}）。确定使用云端数据覆盖当前本地配置吗？`
      : `Verified remote backup (${res.encrypted ? 'AES-256 encrypted · ' : ''}${timeLabel}). Replace local data?`;

    if (!window.confirm(confirmMsg)) return;
    onImportData(res.data);
    setStatus({
      type: 'ok',
      text: isZh ? '已从 WebDAV 拉取并应用配置' : 'Pulled and applied remote backup',
    });
  };

  const handleClear = async () => {
    const confirmMsg = isZh
      ? '确定清除本地保存的 WebDAV 凭证并回收该域名的访问权限吗？'
      : 'Clear saved WebDAV credentials and revoke host permission?';
    if (!window.confirm(confirmMsg)) return;
    await clearWebDavConfigAndRevoke(config.url);
    setConfig({ ...DEFAULT_WEBDAV_CONFIG });
    setStatus({
      type: 'ok',
      text: isZh ? '已清除本地凭证并回收权限' : 'Credentials cleared & permission revoked',
    });
  };

  const inputClass =
    'w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:placeholder:text-zinc-500';

  return (
    <div className="overflow-hidden rounded-[var(--cove-radius-card)] border border-zinc-200/80 bg-zinc-50/40 dark:border-zinc-800 dark:bg-zinc-950/35">
      {/* Collapsible Header Row (44px) */}
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex h-11 w-full items-center justify-between gap-3 px-3.5 text-left transition-colors hover:bg-zinc-100/60 dark:hover:bg-zinc-900/50"
      >
        <div className="flex min-w-0 items-center gap-2">
          <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-zinc-500 dark:text-zinc-400" />
          <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
            {isZh ? 'WebDAV 云同步（可选）' : 'WebDAV Sync (Optional)'}
          </span>
          {isConfigured && (
            <span className="rounded bg-emerald-500/12 px-1.5 py-0.5 text-[10px] font-medium text-emerald-600 dark:text-emerald-400">
              {isZh ? '已配置' : 'Ready'}
            </span>
          )}
        </div>
        {expanded ? (
          <ChevronDown className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
        ) : (
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
        )}
      </button>

      {expanded && (
        <div className="space-y-2.5 border-t border-zinc-200/70 p-3.5 dark:border-zinc-800">
          {!isExt && (
            <p className="rounded-md border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300">
              {isZh
                ? '当前为本地网页预览，安装为浏览器扩展后即可使用 WebDAV 安全同步。'
                : 'Local preview mode: install as a browser extension to enable WebDAV sync.'}
            </p>
          )}

          {/* Server URL */}
          <div>
            <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
              {isZh ? '服务器地址（推荐 HTTPS）' : 'Server URL (HTTPS recommended)'}
            </label>
            <input
              type="url"
              value={config.url}
              onChange={(e) => updateField('url', e.target.value)}
              placeholder="https://dav.jianguoyun.com/dav/"
              autoComplete="off"
              className={inputClass}
            />
            {urlValidation && !urlValidation.ok && (
              <p className="mt-1 text-[11px] text-rose-500">
                {formatError(urlValidation.code)}
              </p>
            )}
            {urlValidation && urlValidation.ok && urlValidation.isHttpLan && (
              <p className="mt-1 text-[11px] text-amber-600 dark:text-amber-400">
                {isZh
                  ? '检测到局域网 HTTP 地址，仅建议在可信内网 NAS 环境使用。'
                  : 'Local LAN HTTP detected — use only on trusted private networks.'}
              </p>
            )}
          </div>

          {/* Username & App Password */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {isZh ? '用户名 / 邮箱' : 'Username'}
              </label>
              <input
                type="text"
                value={config.username}
                onChange={(e) => updateField('username', e.target.value)}
                placeholder="name@example.com"
                autoComplete="off"
                className={inputClass}
              />
            </div>

            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {isZh ? '应用专用密码' : 'App Password'}
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={config.password}
                  onChange={(e) => updateField('password', e.target.value)}
                  placeholder={isZh ? '请勿填主账号密码' : 'Dedicated app password'}
                  autoComplete="new-password"
                  className={`${inputClass} pr-7`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label="Toggle password"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showPassword ? (
                    <EyeOff className="h-3 w-3" />
                  ) : (
                    <Eye className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* File Path & Optional E2EE Passphrase */}
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                {isZh ? '云端文件路径' : 'Remote File Path'}
              </label>
              <input
                type="text"
                value={config.filePath}
                onChange={(e) => updateField('filePath', e.target.value)}
                placeholder="Cove/cove-backup.json"
                autoComplete="off"
                className={`${inputClass} font-mono`}
              />
            </div>

            <div>
              <label className="mb-1 flex items-center gap-1 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                <Lock className="h-2.5 w-2.5" />
                <span>
                  {isZh ? '端到端加密口令（可选）' : 'E2EE Passphrase (optional)'}
                </span>
              </label>
              <div className="relative">
                <input
                  type={showPassphrase ? 'text' : 'password'}
                  value={config.passphrase}
                  onChange={(e) => updateField('passphrase', e.target.value)}
                  placeholder={isZh ? '留空为明文 JSON' : 'Blank = plain JSON'}
                  autoComplete="new-password"
                  className={`${inputClass} pr-7`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassphrase((v) => !v)}
                  aria-label="Toggle passphrase"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 rounded p-1 text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                >
                  {showPassphrase ? (
                    <EyeOff className="h-3 w-3" />
                  ) : (
                    <Eye className="h-3 w-3" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Optional Auto-Sync Toggle */}
          <div className="flex items-center justify-between rounded-md border border-zinc-200/70 bg-white px-2.5 py-2 dark:border-zinc-800 dark:bg-[#111113]">
            <span className="text-[11px] text-zinc-600 dark:text-zinc-300">
              {isZh
                ? '数据变更后自动静默备份（30 秒防抖）'
                : 'Auto-backup after changes (30s debounce)'}
            </span>
            <button
              type="button"
              role="switch"
              aria-checked={config.autoSync}
              onClick={() => updateField('autoSync', !config.autoSync)}
              className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors ${
                config.autoSync
                  ? 'cove-accent-solid'
                  : 'bg-zinc-300 dark:bg-zinc-700'
              }`}
            >
              <span
                className={`inline-block h-3 w-3 transform rounded-full shadow-xs transition-transform ${
                  config.autoSync
                    ? 'translate-x-[16px] bg-[var(--cove-accent-fg)]'
                    : 'translate-x-[3px] bg-white'
                }`}
              />
            </button>
          </div>

          {/* Action Buttons */}
          <div className="grid grid-cols-3 gap-1.5 pt-0.5">
            <button
              type="button"
              disabled={!isConfigured || busy !== null}
              onClick={() => void handleTest()}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-600"
            >
              {busy === 'test' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <PlugZap className="h-3 w-3" />
              )}
              {isZh ? '测试连接' : 'Test'}
            </button>

            <button
              type="button"
              disabled={!isConfigured || busy !== null}
              onClick={() => void handleUpload()}
              className="cove-accent-solid inline-flex items-center justify-center gap-1 rounded-md px-2.5 py-1.5 text-[11px] font-medium transition-opacity hover:opacity-90 disabled:opacity-40"
            >
              {busy === 'upload' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CloudUpload className="h-3 w-3" />
              )}
              {isZh ? '上传云端' : 'Upload'}
            </button>

            <button
              type="button"
              disabled={!isConfigured || busy !== null}
              onClick={() => void handleDownload()}
              className="inline-flex items-center justify-center gap-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-[11px] font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 disabled:opacity-40 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-600"
            >
              {busy === 'download' ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                <CloudDownload className="h-3 w-3" />
              )}
              {isZh ? '拉取覆盖' : 'Pull'}
            </button>
          </div>

          {/* Feedback & Last Sync Footer */}
          {status && (
            <p
              className={`text-[11px] ${
                status.type === 'ok'
                  ? 'text-emerald-600 dark:text-emerald-400'
                  : 'text-rose-600 dark:text-rose-400'
              }`}
            >
              {status.text}
            </p>
          )}

          <div className="flex items-center justify-between gap-2 pt-0.5 text-[10px] leading-relaxed text-zinc-400 dark:text-zinc-500">
            <span>
              {config.lastSyncAt
                ? `${isZh ? '上次上传：' : 'Last upload: '}${new Date(
                    config.lastSyncAt
                  ).toLocaleString()}`
                : isZh
                  ? '凭证仅存本地沙盒，不进云同步与 JSON 备份；按单域名动态授权。'
                  : 'Stored locally only, never exported; single-origin permission requested on demand.'}
            </span>
            {isConfigured && (
              <button
                type="button"
                onClick={() => void handleClear()}
                className="inline-flex shrink-0 items-center gap-1 text-zinc-400 transition-colors hover:text-rose-500"
              >
                <Trash2 className="h-3 w-3" />
                {isZh ? '清除凭证' : 'Clear'}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
