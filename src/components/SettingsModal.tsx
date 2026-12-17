import {
  Check,
  Clock,
  Cloud,
  Database,
  Download,
  HardDrive,
  Image as ImageIcon,
  ImagePlus,
  LayoutGrid,
  Palette,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { THEME_PRESETS } from '../constants/themes';
import { ClockDisplay } from './ClockHeader';
import { FontSelect } from './FontSelect';
import { useI18n } from '../i18n/useI18n';
import { exportCoveBackup, validateBackupJson } from '../storage/backup';
import { hasChromeSync } from '../storage/syncStorage';
import type {
  AppSettings,
  CardStyle,
  ClockStyle,
  CoveData,
  ListDensity,
  Locale,
  PinnedStyle,
  SearchEngine,
  SpaceNavPosition,
  ThemeMode,
} from '../types';

interface SettingsModalProps {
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

type SettingsTab =
  | 'appearance'
  | 'wallpaper'
  | 'layout'
  | 'clock'
  | 'search'
  | 'data';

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
        checked ? 'bg-slate-900 dark:bg-indigo-500' : 'bg-slate-300 dark:bg-white/15'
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

export function SettingsModal({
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
}: SettingsModalProps) {
  const { t, locale } = useI18n();
  const { settings, searchEngines } = data;
  const wallpaperInputRef = useRef<HTMLInputElement>(null);
  const importInputRef = useRef<HTMLInputElement>(null);

  const [activeTab, setActiveTab] = useState<SettingsTab>('appearance');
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

  const navItems: {
    id: SettingsTab;
    label: string;
    icon: typeof Palette;
  }[] = [
    { id: 'appearance', label: t.navAppearance, icon: Palette },
    { id: 'wallpaper', label: t.navWallpaper, icon: ImageIcon },
    { id: 'layout', label: t.navLayout, icon: LayoutGrid },
    { id: 'clock', label: t.navClock, icon: Clock },
    { id: 'search', label: t.navSearch, icon: Search },
    { id: 'data', label: t.navData, icon: Database },
  ];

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

  const clockStyles: { id: ClockStyle; label: string }[] = [
    { id: 'minimal', label: t.clockStyleMinimal },
    { id: 'dot-matrix', label: t.clockStyleDotMatrix },
    { id: 'pixel', label: t.clockStylePixel },
    { id: 'segment', label: t.clockStyleSegment },
  ];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/25 p-3 backdrop-blur-[2px] sm:p-6"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        className="flex h-[min(560px,86vh)] w-full max-w-3xl flex-col overflow-hidden rounded-[10px] border border-zinc-200 bg-white shadow-2xl sm:flex-row dark:border-zinc-800 dark:bg-[#111113]"
      >
        {/* Left Navigation Sidebar (horizontal pill bar on mobile, vertical rail on sm+) */}
        <aside className="flex shrink-0 flex-col border-b border-zinc-200 bg-zinc-50/80 sm:w-44 sm:border-b-0 sm:border-r dark:border-zinc-800 dark:bg-[#0c0c0e]">
          <div className="flex items-center justify-between px-4 py-3 sm:px-4 sm:py-3.5">
            <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.settings}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cancel}
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 sm:hidden dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-2.5 pb-2.5 sm:flex-1 sm:flex-col sm:overflow-visible sm:px-2 sm:pb-3">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
                  }`}
                >
                  <IconComp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden border-t border-zinc-200/80 px-4 py-2.5 font-mono text-[11px] text-zinc-400 sm:block dark:border-zinc-800 dark:text-zinc-600">
            Cove v0.1.1
          </div>
        </aside>

        {/* Right Detail Content Pane */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Desktop pane header */}
          <div className="hidden items-center justify-between border-b border-slate-200/60 px-6 py-4 sm:flex dark:border-white/[0.08]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              {activeTab === 'appearance' && t.settingsAppearance}
              {activeTab === 'wallpaper' && t.settingsWallpaper}
              {activeTab === 'layout' && t.settingsLayout}
              {activeTab === 'clock' && t.settingsClock}
              {activeTab === 'search' && t.settingsSearch}
              {activeTab === 'data' && t.settingsData}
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

          {/* Scrollable Tab Body */}
          <div className="flex-1 overflow-y-auto px-5 py-5 sm:px-6">
            {/* TAB 1: APPEARANCE */}
            {activeTab === 'appearance' && (
              <div className="space-y-6">
                <div>
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.themeMode}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
                    {themeModes.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => onUpdateSettings({ themeMode: m.id })}
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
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

                <div>
                  <span className="mb-2.5 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.themePreset}
                  </span>
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {THEME_PRESETS.map((preset) => {
                      const selected = settings.themePresetId === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({ themePresetId: preset.id })
                          }
                          className={`group flex flex-col items-start rounded-lg border p-2 text-left transition-all ${
                            selected
                              ? 'border-slate-900 ring-1 ring-slate-900/20 dark:border-white dark:ring-white/25'
                              : 'border-slate-200/80 hover:border-slate-300 dark:border-white/10 dark:hover:border-white/20'
                          }`}
                        >
                          <div
                            className="relative mb-2 h-14 w-full rounded-md border border-black/5 dark:border-white/10"
                            style={{
                              background: isDark
                                ? preset.swatchDark
                                : preset.swatchLight,
                            }}
                          >
                            {selected && (
                              <span className="absolute right-2 top-2 flex h-5 w-5 items-center justify-center rounded-full bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950">
                                <Check className="h-3 w-3" />
                              </span>
                            )}
                          </div>
                          <span className="truncate text-xs font-medium text-slate-700 dark:text-slate-200">
                            {locale === 'zh-CN' ? preset.nameZh : preset.nameEn}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Typography / Font Dropdown */}
                <div className="space-y-2 border-t border-zinc-200/80 pt-5 dark:border-zinc-800">
                  <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                    {t.fontPresetLabel}
                  </span>
                  <FontSelect
                    fontPreset={settings.fontPreset}
                    customFont={settings.customFont}
                    onChange={(patch) => onUpdateSettings(patch)}
                  />
                  <p className="text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                    {t.customFontHint}
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: WALLPAPER */}
            {activeTab === 'wallpaper' && (
              <div className="space-y-5">
                <input
                  ref={wallpaperInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleWallpaperChange}
                  className="hidden"
                />

                {/* Large Live Wallpaper Preview Card */}
                <div className="relative h-44 w-full overflow-hidden rounded-lg border border-zinc-200/80 bg-slate-100/80 dark:border-white/10 dark:bg-white/[0.04]">
                  {wallpaperUrl && settings.wallpaper.enabled ? (
                    <>
                      <img
                        src={wallpaperUrl}
                        alt=""
                        className="h-full w-full scale-105 object-cover"
                        style={{
                          filter:
                            settings.wallpaper.blur > 0
                              ? `blur(${Math.min(settings.wallpaper.blur, 14)}px)`
                              : undefined,
                        }}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          backgroundColor: isDark
                            ? `rgba(8, 10, 15, ${settings.wallpaper.scrim / 100})`
                            : `rgba(15, 23, 42, ${Math.max(0.08, (settings.wallpaper.scrim * 0.72) / 100)})`,
                        }}
                      />
                      <div className="absolute inset-0 flex items-center justify-center p-4">
                        <div
                          className="rounded-xl border border-white/25 px-4 py-2.5 text-xs font-medium backdrop-blur-xl"
                          style={{
                            backgroundColor: isDark
                              ? `rgba(15, 20, 30, ${settings.wallpaper.cardOpacity / 100})`
                              : `rgba(255, 255, 255, ${settings.wallpaper.cardOpacity / 100})`,
                          }}
                        >
                          <span className="text-slate-800 dark:text-slate-100">
                            Cove · {t.cardStyleCard}
                          </span>
                        </div>
                      </div>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => wallpaperInputRef.current?.click()}
                      className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400 transition-colors hover:bg-slate-200/40 hover:text-slate-600 dark:hover:bg-white/[0.04] dark:hover:text-slate-200"
                    >
                      <ImagePlus className="h-7 w-7 stroke-[1.6]" />
                      <span className="text-xs font-medium">
                        {t.wallpaperEmptyTitle}
                      </span>
                      <span className="text-[11px] opacity-75">
                        {t.wallpaperDropHint}
                      </span>
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => wallpaperInputRef.current?.click()}
                    className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-xs font-medium text-white shadow-xs transition-colors hover:bg-slate-800 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                  >
                    <ImagePlus className="h-4 w-4" />
                    {t.uploadWallpaper}
                  </button>
                  {wallpaperUrl && (
                    <button
                      type="button"
                      onClick={() => void onRemoveWallpaper()}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      {t.removeWallpaper}
                    </button>
                  )}
                </div>

                {wallpaperUrl && settings.wallpaper.enabled && (
                  <div className="space-y-4 rounded-lg border border-zinc-200/70 bg-slate-50/70 p-4 dark:border-white/10 dark:bg-white/[0.03]">
                    <div>
                      <div className="mb-1.5 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                        <span>{t.wallpaperBlur}</span>
                        <span className="tabular-nums">
                          {settings.wallpaper.blur}px
                        </span>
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
                        className="w-full accent-slate-900 dark:accent-indigo-400"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between text-xs text-slate-600 dark:text-slate-300">
                        <span>{t.wallpaperScrim}</span>
                        <span className="tabular-nums">
                          {settings.wallpaper.scrim}%
                        </span>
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
                        className="w-full accent-slate-900 dark:accent-indigo-400"
                      />
                    </div>

                    <div>
                      <div className="mb-1.5 flex justify-between text-xs text-slate-600 dark:text-slate-300">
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
                        className="w-full accent-slate-900 dark:accent-indigo-400"
                      />
                    </div>
                  </div>
                )}

                <p className="text-xs leading-relaxed text-slate-400 dark:text-slate-500">
                  {t.wallpaperHint}
                </p>
              </div>
            )}

            {/* TAB 3: LAYOUT */}
            {activeTab === 'layout' && (
              <div className="space-y-5">
                {/* Sticky Live Layout Preview */}
                <div className="sticky top-0 z-10 -mx-1 rounded-lg border border-zinc-200 bg-zinc-50/95 p-3 shadow-xs backdrop-blur-md transition-all duration-200 dark:border-zinc-800 dark:bg-[#0c0c0e]/95">
                  <div className="relative flex min-h-[124px] items-stretch gap-2.5 transition-all duration-200">
                    {/* Left Floating Rail Preview */}
                    {settings.spaceNavPosition === 'left' && (
                      <div className="cove-animate-fade-in flex shrink-0 flex-col items-center justify-center">
                        <div className="flex flex-col gap-1 rounded-md border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#111113]">
                          <span className="h-4 w-5 rounded-[3px] bg-zinc-900 dark:bg-zinc-100" />
                          <span className="h-4 w-5 rounded-[3px] bg-zinc-200 dark:bg-zinc-800" />
                        </div>
                      </div>
                    )}

                    {/* Mini Canvas Body */}
                    <div className="flex min-w-0 flex-1 flex-col items-center">
                      {/* Centered Space Nav Preview */}
                      {settings.spaceNavPosition === 'center' && (
                        <div className="cove-animate-fade-in mb-2 inline-flex items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-100 p-0.5 text-[9px] dark:border-zinc-800 dark:bg-zinc-900">
                          <span className="rounded-[3px] bg-white px-2 py-0.5 font-medium text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100">
                            {locale === 'zh-CN' ? '主页' : 'Home'}
                          </span>
                          <span className="px-2 py-0.5 text-zinc-400">
                            {locale === 'zh-CN' ? '工作' : 'Work'}
                          </span>
                        </div>
                      )}

                      {/* Mini Pinned Strip Preview */}
                      <div className="mb-2.5 flex items-center justify-center gap-1.5 transition-all duration-200">
                        {['GH', 'AI', 'N'].map((glyph, idx) => (
                          <div
                            key={glyph}
                            className={`flex items-center overflow-hidden rounded border border-zinc-200 bg-white transition-all duration-200 ease-out dark:border-zinc-800 dark:bg-[#111113] ${
                              settings.pinnedStyle === 'icon'
                                ? 'h-6 w-6 justify-center px-0'
                                : 'h-6 gap-1 px-1.5 text-[9px] font-medium text-zinc-700 dark:text-zinc-300'
                            }`}
                          >
                            <span
                              className={`inline-flex shrink-0 items-center justify-center rounded-[3px] font-mono text-[8px] font-semibold text-white transition-all duration-200 ${
                                idx === 0
                                  ? 'bg-zinc-800 dark:bg-zinc-600'
                                  : idx === 1
                                    ? 'bg-indigo-500'
                                    : 'bg-emerald-600'
                              } ${settings.pinnedStyle === 'icon' ? 'h-3.5 w-3.5' : 'h-3 w-3'}`}
                            >
                              {glyph[0]}
                            </span>
                            {settings.pinnedStyle === 'compact' && (
                              <span className="cove-animate-fade-in whitespace-nowrap">
                                {idx === 0 ? 'GitHub' : idx === 1 ? 'Gemini' : 'Notion'}
                              </span>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Mini Columns Preview */}
                      <div
                        className="grid w-full gap-2 transition-all duration-200 ease-out"
                        style={{
                          gridTemplateColumns: `repeat(${
                            settings.columns === 'auto' ? 3 : settings.columns
                          }, minmax(0, 1fr))`,
                        }}
                      >
                        {Array.from({
                          length: settings.columns === 'auto' ? 3 : settings.columns,
                        }).map((_, colIdx) => {
                          const pad =
                            settings.density === 'compact'
                              ? 'p-1.5'
                              : settings.density === 'relaxed'
                                ? 'p-2.5'
                                : 'p-2';
                          const rowH =
                            settings.density === 'compact'
                              ? 'h-3.5'
                              : settings.density === 'relaxed'
                                ? 'h-5'
                                : 'h-4';
                          const scaledGap = Math.max(
                            1,
                            Math.round(settings.rowGap * 0.65)
                          );

                          return (
                            <div
                              key={colIdx}
                              className={`cove-animate-fade-in flex flex-col transition-all duration-200 ease-out ${
                                settings.cardStyle === 'card'
                                  ? `rounded-md border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113] ${pad}`
                                  : 'rounded-md border border-transparent bg-transparent px-1 py-0.5'
                              }`}
                            >
                              <div className="mb-1.5 flex items-center justify-between border-b border-zinc-100 pb-1 transition-colors duration-200 dark:border-zinc-800/80">
                                <span className="h-1.5 w-8 rounded-full bg-zinc-300 dark:bg-zinc-700" />
                                <span className="font-mono text-[8px] text-zinc-400">2</span>
                              </div>
                              <div
                                className="flex flex-col transition-[gap] duration-200 ease-out"
                                style={{ gap: `${scaledGap}px` }}
                              >
                                {[0, 1].map((r) => (
                                  <div
                                    key={r}
                                    className={`flex items-center gap-1.5 rounded-[3px] px-1 transition-[height] duration-200 ease-out ${rowH}`}
                                  >
                                    <span className="h-2.5 w-2.5 shrink-0 rounded-[2px] bg-zinc-200 dark:bg-zinc-700" />
                                    <span
                                      className={`h-1.5 rounded-full bg-zinc-200 dark:bg-zinc-700 ${
                                        r === 0 ? 'w-3/4' : 'w-1/2'
                                      }`}
                                    />
                                  </div>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.spaceNavPositionLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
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
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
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

                <div>
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.cardStyleLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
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
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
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
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.pinnedStyleLabel}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
                    {(
                      [
                        { id: 'compact', label: t.pinnedStyleCompact },
                        { id: 'icon', label: t.pinnedStyleIcon },
                      ] as { id: PinnedStyle; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          onUpdateSettings({ pinnedStyle: opt.id })
                        }
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
                          settings.pinnedStyle === opt.id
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
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.densityLabel}
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
                    {(
                      [
                        { id: 'compact', label: t.densityCompact },
                        { id: 'normal', label: t.densityNormal },
                        { id: 'relaxed', label: t.densityRelaxed },
                      ] as { id: ListDensity; label: string }[]
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => onUpdateSettings({ density: opt.id })}
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
                          settings.density === opt.id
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
                  <div className="mb-1.5 flex items-center justify-between text-xs text-zinc-700 dark:text-zinc-300">
                    <span className="font-medium">{t.rowGapLabel}</span>
                    <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                      {settings.rowGap}px
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={16}
                    step={1}
                    value={settings.rowGap}
                    onChange={(e) =>
                      onUpdateSettings({ rowGap: Number(e.target.value) })
                    }
                    className="w-full accent-zinc-900 dark:accent-zinc-100"
                  />
                </div>

                <div>
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.columnsLabel}
                  </span>
                  <div className="grid grid-cols-4 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
                    {colOptions.map((opt) => (
                      <button
                        key={String(opt.id)}
                        type="button"
                        onClick={() => onUpdateSettings({ columns: opt.id })}
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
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

                <div className="flex items-center justify-between rounded-xl border border-slate-200/70 bg-slate-50/60 px-4 py-3 dark:border-white/10 dark:bg-white/[0.03]">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.openInNewTab}
                  </span>
                  <Toggle
                    checked={settings.openInNewTab}
                    onChange={(v) => onUpdateSettings({ openInNewTab: v })}
                  />
                </div>

                <div>
                  <span className="mb-2 block text-xs font-medium text-slate-700 dark:text-slate-300">
                    {t.language}
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 rounded-md bg-zinc-100/90 p-1 dark:bg-zinc-900">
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
                        className={`rounded-md py-1.5 text-xs font-medium transition-all ${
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
              </div>
            )}

            {/* TAB 4: CLOCK */}
            {activeTab === 'clock' && (
              <div className="space-y-5">
                {/* Live Mini Clock Preview */}
                <div className="flex min-h-[108px] flex-col items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50/80 py-5 dark:border-zinc-800 dark:bg-zinc-950/60">
                  {settings.clock.show ? (
                    <ClockDisplay
                      clock={settings.clock}
                      locale={locale}
                      hasWallpaper={false}
                      size="sm"
                    />
                  ) : (
                    <span className="font-mono text-xs text-zinc-400">
                      {t.showClock}: OFF
                    </span>
                  )}
                </div>

                {/* Clock Style Selector */}
                {settings.clock.show && (
                  <div>
                    <span className="mb-2 block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {t.clockStyleLabel}
                    </span>
                    <div className="grid grid-cols-2 gap-1.5 rounded-md bg-zinc-100/90 p-1 sm:grid-cols-4 dark:bg-zinc-900">
                      {clockStyles.map((st) => (
                        <button
                          key={st.id}
                          type="button"
                          onClick={() =>
                            onUpdateSettings({
                              clock: { ...settings.clock, style: st.id },
                            })
                          }
                          className={`rounded-md py-1.5 text-xs font-medium transition-all ${
                            settings.clock.style === st.id
                              ? 'bg-white text-zinc-900 shadow-xs dark:bg-zinc-800 dark:text-white'
                              : 'text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <div className="divide-y divide-zinc-200/70 rounded-lg border border-zinc-200/70 bg-zinc-50/50 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/40">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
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
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-xs text-zinc-600 dark:text-zinc-300">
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
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-xs text-zinc-600 dark:text-zinc-300">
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
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-xs text-zinc-600 dark:text-zinc-300">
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
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-xs text-zinc-600 dark:text-zinc-300">
                          {t.clockCustomFontToggle}
                        </span>
                        <Toggle
                          checked={settings.clock.useCustomFont}
                          onChange={(v) =>
                            onUpdateSettings({
                              clock: { ...settings.clock, useCustomFont: v },
                            })
                          }
                        />
                      </div>
                    </>
                  )}
                </div>

                {/* Independent Clock & Date Font Dropdown */}
                {settings.clock.show && settings.clock.useCustomFont && (
                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-zinc-700 dark:text-zinc-300">
                      {t.clockCustomFontLabel}
                    </span>
                    <FontSelect
                      fontPreset={settings.clock.fontPreset}
                      customFont={settings.clock.customFont}
                      onChange={(patch) =>
                        onUpdateSettings({
                          clock: {
                            ...settings.clock,
                            ...(patch.fontPreset !== undefined
                              ? { fontPreset: patch.fontPreset }
                              : {}),
                            ...(patch.customFont !== undefined
                              ? { customFont: patch.customFont }
                              : {}),
                          },
                        })
                      }
                    />
                  </div>
                )}
              </div>
            )}

            {/* TAB 5: SEARCH ENGINES */}
            {activeTab === 'search' && (
              <div className="space-y-5">
                <div className="space-y-2">
                  {searchEngines.map((engine: SearchEngine) => {
                    const isDefault =
                      settings.activeSearchEngineId === engine.id;
                    return (
                      <div
                        key={engine.id}
                        className="flex items-center justify-between gap-3 rounded-xl border border-slate-200/70 bg-slate-50/70 px-3.5 py-2.5 dark:border-white/10 dark:bg-white/[0.03]"
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-medium text-slate-800 dark:text-slate-100">
                              {engine.name}
                            </span>
                            {isDefault && (
                              <span className="rounded-md bg-slate-900 px-1.5 py-0.5 text-[10px] font-medium text-white dark:bg-white dark:text-slate-950">
                                {t.defaultBadge}
                              </span>
                            )}
                          </div>
                          <div className="mt-0.5 truncate text-[11px] text-slate-400">
                            {engine.urlTemplate}
                          </div>
                        </div>

                        <div className="flex shrink-0 items-center gap-1.5">
                          {!isDefault && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSettings({
                                  activeSearchEngineId: engine.id,
                                })
                              }
                              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-600 transition-colors hover:bg-slate-100 dark:border-white/10 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/10"
                            >
                              {t.setAsDefault}
                            </button>
                          )}
                          {searchEngines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteSearchEngine(engine.id)}
                              className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/12 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleAddEngine}
                  className="space-y-2.5 rounded-lg border border-zinc-200/70 bg-slate-50/60 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <span className="block text-xs font-medium text-slate-700 dark:text-slate-200">
                    {t.addEngine}
                  </span>
                  <div className="grid gap-2 sm:grid-cols-3">
                    <input
                      type="text"
                      value={newEngineName}
                      onChange={(e) => setNewEngineName(e.target.value)}
                      placeholder={t.engineName}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      value={newEngineUrl}
                      onChange={(e) => setNewEngineUrl(e.target.value)}
                      placeholder={t.engineTemplateHint}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-slate-400 focus:outline-none sm:col-span-2 dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={!newEngineName.trim() || !newEngineUrl.trim()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-slate-800 disabled:opacity-40 dark:bg-white dark:text-slate-950 dark:hover:bg-slate-100"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    {t.add}
                  </button>
                </form>
              </div>
            )}

            {/* TAB 6: DATA & SYNC */}
            {activeTab === 'data' && (
              <div className="space-y-5">
                <div className="flex items-center gap-3 rounded-lg border border-zinc-200/70 bg-slate-50/75 px-4 py-3.5 text-xs text-slate-600 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300">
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

                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => exportCoveBackup(data)}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Download className="h-4 w-4" />
                    {t.exportJson}
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-white/12 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/10"
                  >
                    <Upload className="h-4 w-4" />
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

                <div className="border-t border-slate-200/70 pt-5 dark:border-white/10">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.resetConfirm)) {
                        onResetDefaults();
                      }
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-rose-200/80 px-4 py-2.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/20 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.resetDefaults}
                  </button>
                </div>

                <p className="pt-2 text-center text-[11px] text-slate-400 dark:text-slate-500">
                  {t.aboutOpenSource}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
