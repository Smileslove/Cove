import {
  Check,
  Cloud,
  Download,
  HardDrive,
  ImagePlus,
  Plus,
  RotateCcw,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { THEME_PRESETS } from '../constants/themes';
import { useI18n } from '../i18n/useI18n';
import { exportCoveBackup, validateBackupJson } from '../storage/backup';
import { hasChromeSync } from '../storage/syncStorage';
import type {
  AppSettings,
  CardStyle,
  CoveData,
  Locale,
  SearchEngine,
  SpaceNavPosition,
  ThemeMode,
} from '../types';

interface SettingsDrawerProps {
  open: boolean;
  data: CoveData;
  isDark: boolean;
  wallpaperUrl: string | null;
  onClose: () => void;
  onUpdateSettings: (patch: Partial<AppSettings>) => void;
  onAddSearchEngine: (name: string, urlTemplate: string) => void;
  onDeleteSearchEngine: (id: string) => void;
  onUploadWallpaper: (file: File) => Promise<void>;
  onRemoveWallpaper: () => Promise<void>;
  onImportData: (data: CoveData) => void;
  onResetDefaults: () => void;
}

function Toggle({
  checked,
  onChange,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
        checked
          ? 'bg-indigo-600'
          : 'bg-slate-300 dark:bg-white/15'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform ${
          checked ? 'translate-x-[18px]' : 'translate-x-[3px]'
        }`}
      />
    </button>
  );
}

export function SettingsDrawer({
  open,
  data,
  isDark,
  wallpaperUrl,
  onClose,
  onUpdateSettings,
  onAddSearchEngine,
  onDeleteSearchEngine,
  onUploadWallpaper,
  onRemoveWallpaper,
  onImportData,
  onResetDefaults,
}: SettingsDrawerProps) {
  const { t, locale } = useI18n();
  const { settings, searchEngines } = data;
  const wallpaperInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const [newEngineName, setNewEngineName] = useState('');
  const [newEngineUrl, setNewEngineUrl] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const isExtensionSync = hasChromeSync();

  const handleWallpaperChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    await onUploadWallpaper(file);
    e.target.value = '';
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const validated = validateBackupJson(text);
      onImportData(validated);
      setFeedback({ type: 'ok', text: t.importSuccess });
    } catch {
      setFeedback({ type: 'err', text: t.importError });
    }
    e.target.value = '';
  };

  const handleAddEngine = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEngineName.trim() || !newEngineUrl.trim()) return;
    onAddSearchEngine(newEngineName.trim(), newEngineUrl.trim());
    setNewEngineName('');
    setNewEngineUrl('');
  };

  const themeModes: { id: ThemeMode; label: string }[] = [
    { id: 'system', label: t.themeSystem },
    { id: 'light', label: t.themeLight },
    { id: 'dark', label: t.themeDark },
  ];

  const colOptions: { id: 'auto' | 2 | 3 | 4; label: string }[] = [
    { id: 'auto', label: t.columnsAuto },
    { id: 2, label: '2' },
    { id: 3, label: '3' },
    { id: 4, label: '4' },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/35 backdrop-blur-xs"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        className="flex h-full w-full max-w-md flex-col border-l border-slate-200/80 bg-white/95 shadow-2xl backdrop-blur-xl dark:border-white/10 dark:bg-slate-950/95"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/70 px-5 py-4 dark:border-white/10">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            {t.settings}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.cancel}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-white/10 dark:hover:text-slate-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 space-y-7 overflow-y-auto px-5 py-5">
          {/* 1. Appearance */}
          <section className="space-y-3.5">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {t.settingsAppearance}
            </h3>

            {/* Color Mode */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.themeMode}
              </span>
              <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                {themeModes.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onUpdateSettings({ themeMode: m.id })}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-all ${
                      settings.themeMode === m.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Curated Themes */}
            <div>
              <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.themePreset}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {THEME_PRESETS.map((preset) => {
                  const selected = settings.themePresetId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() =>
                        onUpdateSettings({ themePresetId: preset.id })
                      }
                      className={`group flex flex-col items-start rounded-xl border p-2 text-left transition-all ${
                        selected
                          ? 'border-indigo-500 ring-1 ring-indigo-500/40'
                          : 'border-slate-200/80 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20'
                      }`}
                    >
                      <div
                        className="relative mb-1.5 h-8 w-full rounded-lg border border-black/5 dark:border-white/10"
                        style={{
                          background: isDark
                            ? preset.swatchDark
                            : preset.swatchLight,
                        }}
                      >
                        {selected && (
                          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-indigo-600 text-white">
                            <Check className="h-2.5 w-2.5" />
                          </span>
                        )}
                      </div>
                      <span className="truncate text-[11px] font-medium text-slate-700 dark:text-slate-300">
                        {locale === 'zh-CN' ? preset.nameZh : preset.nameEn}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* 2. Wallpaper & Glass */}
          <section className="space-y-3.5 border-t border-slate-200/70 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {t.settingsWallpaper}
            </h3>

            <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              {t.wallpaperHint}
            </p>

            <input
              ref={wallpaperInputRef}
              type="file"
              accept="image/*"
              onChange={handleWallpaperChange}
              className="hidden"
            />

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => wallpaperInputRef.current?.click()}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <ImagePlus className="h-4 w-4" />
                {t.uploadWallpaper}
              </button>
              {wallpaperUrl && (
                <button
                  type="button"
                  onClick={() => void onRemoveWallpaper()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {t.removeWallpaper}
                </button>
              )}
            </div>

            {wallpaperUrl && settings.wallpaper.enabled && (
              <div className="space-y-3 rounded-xl border border-slate-200/70 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>{t.wallpaperBlur}</span>
                    <span className="tabular-nums">{settings.wallpaper.blur}px</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={24}
                    value={settings.wallpaper.blur}
                    onChange={(e) =>
                      onUpdateSettings({
                        wallpaper: {
                          ...settings.wallpaper,
                          blur: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>{t.wallpaperScrim}</span>
                    <span className="tabular-nums">{settings.wallpaper.scrim}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={75}
                    value={settings.wallpaper.scrim}
                    onChange={(e) =>
                      onUpdateSettings({
                        wallpaper: {
                          ...settings.wallpaper,
                          scrim: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                    <span>{t.cardOpacity}</span>
                    <span className="tabular-nums">
                      {settings.wallpaper.cardOpacity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={35}
                    max={95}
                    value={settings.wallpaper.cardOpacity}
                    onChange={(e) =>
                      onUpdateSettings({
                        wallpaper: {
                          ...settings.wallpaper,
                          cardOpacity: Number(e.target.value),
                        },
                      })
                    }
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>
            )}
          </section>

          {/* 3. Clock & Date */}
          <section className="space-y-3 border-t border-slate-200/70 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {t.settingsClock}
            </h3>

            <div className="space-y-2.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  {t.showClock}
                </span>
                <Toggle
                  checked={settings.clock.show}
                  onChange={(v) =>
                    onUpdateSettings({
                      clock: { ...settings.clock, show: v },
                    })
                  }
                />
              </div>
              {settings.clock.show && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {t.use24Hour}
                    </span>
                    <Toggle
                      checked={settings.clock.use24Hour}
                      onChange={(v) =>
                        onUpdateSettings({
                          clock: { ...settings.clock, use24Hour: v },
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {t.showDate}
                    </span>
                    <Toggle
                      checked={settings.clock.showDate}
                      onChange={(v) =>
                        onUpdateSettings({
                          clock: { ...settings.clock, showDate: v },
                        })
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-slate-600 dark:text-slate-400">
                      {t.showSeconds}
                    </span>
                    <Toggle
                      checked={settings.clock.showSeconds}
                      onChange={(v) =>
                        onUpdateSettings({
                          clock: { ...settings.clock, showSeconds: v },
                        })
                      }
                    />
                  </div>
                </>
              )}
            </div>
          </section>

          {/* 4. Layout & Language */}
          <section className="space-y-3.5 border-t border-slate-200/70 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {t.settingsLayout}
            </h3>

            {/* Space Nav Position: Center Pills vs Left Floating Rail */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.spaceNavPositionLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                {(
                  [
                    { id: 'center', label: t.spaceNavCenter },
                    { id: 'left', label: t.spaceNavLeft },
                  ] as { id: SpaceNavPosition; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ spaceNavPosition: opt.id })
                    }
                    className={`rounded-lg py-1.5 text-xs font-medium transition-all ${
                      settings.spaceNavPosition === opt.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Card Style: Soft Cards vs Borderless Minimal */}
            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.cardStyleLabel}
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                {(
                  [
                    { id: 'card', label: t.cardStyleCard },
                    { id: 'minimal', label: t.cardStyleMinimal },
                  ] as { id: CardStyle; label: string }[]
                ).map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onUpdateSettings({ cardStyle: opt.id })}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-all ${
                      settings.cardStyle === opt.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.columnsLabel}
              </span>
              <div className="grid grid-cols-4 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                {colOptions.map((opt) => (
                  <button
                    key={String(opt.id)}
                    type="button"
                    onClick={() => onUpdateSettings({ columns: opt.id })}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-all ${
                      settings.columns === opt.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.openInNewTab}
              </span>
              <Toggle
                checked={settings.openInNewTab}
                onChange={(v) => onUpdateSettings({ openInNewTab: v })}
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.language}
              </span>
              <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-slate-100 p-1 dark:bg-white/[0.06]">
                {(
                  [
                    { id: 'zh-CN', label: '简体中文' },
                    { id: 'en-US', label: 'English' },
                  ] as { id: Locale; label: string }[]
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onUpdateSettings({ locale: item.id })}
                    className={`rounded-lg py-1.5 text-xs font-medium transition-all ${
                      settings.locale === item.id
                        ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                        : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          {/* 5. Search Engines */}
          <section className="space-y-3 border-t border-slate-200/70 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {t.settingsSearch}
            </h3>

            <div className="space-y-1.5">
              {searchEngines.map((engine: SearchEngine) => (
                <div
                  key={engine.id}
                  className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/70 px-3 py-2 dark:border-white/8 dark:bg-white/[0.03]"
                >
                  <div className="min-w-0 pr-2">
                    <div className="text-xs font-medium text-slate-800 dark:text-slate-200">
                      {engine.name}
                    </div>
                    <div className="truncate text-[11px] text-slate-400">
                      {engine.urlTemplate}
                    </div>
                  </div>
                  {searchEngines.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeleteSearchEngine(engine.id)}
                      className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/12 dark:hover:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            <form
              onSubmit={handleAddEngine}
              className="space-y-2 rounded-xl border border-slate-200/70 bg-slate-50/60 p-3 dark:border-white/10 dark:bg-white/[0.03]"
            >
              <span className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                {t.addEngine}
              </span>
              <input
                type="text"
                value={newEngineName}
                onChange={(e) => setNewEngineName(e.target.value)}
                placeholder={t.engineName}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-400 focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
              />
              <input
                type="text"
                value={newEngineUrl}
                onChange={(e) => setNewEngineUrl(e.target.value)}
                placeholder={t.engineTemplateHint}
                className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs text-slate-900 focus:border-indigo-400 focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={!newEngineName.trim() || !newEngineUrl.trim()}
                className="inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-500 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                {t.add}
              </button>
            </form>
          </section>

          {/* 6. Sync & Backup */}
          <section className="space-y-3 border-t border-slate-200/70 pt-5 dark:border-white/10">
            <h3 className="text-xs font-semibold tracking-wider text-slate-400 uppercase">
              {t.settingsData}
            </h3>

            <div className="flex items-center gap-2 rounded-xl bg-slate-100/80 px-3 py-2 text-xs text-slate-600 dark:bg-white/[0.05] dark:text-slate-300">
              {isExtensionSync ? (
                <Cloud className="h-4 w-4 shrink-0 text-emerald-500" />
              ) : (
                <HardDrive className="h-4 w-4 shrink-0 text-indigo-500" />
              )}
              <span>
                {isExtensionSync ? t.syncStatusBrowser : t.syncStatusLocal}
              </span>
            </div>

            <input
              ref={importInputRef}
              type="file"
              accept="application/json,.json"
              onChange={handleImportFile}
              className="hidden"
            />

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exportCoveBackup(data)}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <Download className="h-3.5 w-3.5" />
                {t.exportJson}
              </button>
              <button
                type="button"
                onClick={() => importInputRef.current?.click()}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
              >
                <Upload className="h-3.5 w-3.5" />
                {t.importJson}
              </button>
            </div>

            {feedback && (
              <p
                className={`text-xs ${
                  feedback.type === 'ok'
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-rose-600 dark:text-rose-400'
                }`}
              >
                {feedback.text}
              </p>
            )}

            <button
              type="button"
              onClick={() => {
                if (window.confirm(t.resetConfirm)) {
                  onResetDefaults();
                }
              }}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200/80 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/20 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              {t.resetDefaults}
            </button>
          </section>
        </div>
      </aside>
    </div>
  );
}
