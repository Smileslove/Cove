import type { KubaiIconComponent } from 'kubai-icons-react';
import KubaiClock from 'kubai-icons-react/line/icons/clock';
import KubaiDatabase from 'kubai-icons-react/line/icons/database';
import KubaiImage from 'kubai-icons-react/line/icons/image';
import KubaiInfo from 'kubai-icons-react/line/icons/info';
import KubaiLayoutGrid from 'kubai-icons-react/line/icons/layout-grid';
import KubaiPalette from 'kubai-icons-react/line/icons/palette';
import KubaiSearch from 'kubai-icons-react/line/icons/search';
import KubaiSliders from 'kubai-icons-react/line/icons/sliders';
import {
  ArrowLeftRight,
  ArrowUpRight,
  Check,
  Cloud,
  Download,
  HardDrive,
  ImagePlus,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  APP_VERSION,
  GITHUB_ISSUES_URL,
  GITHUB_LICENSE_URL,
  GITHUB_RELEASES_URL,
  GITHUB_REPO_URL,
} from '../constants/app';
import {
  ACCENT_COLORS,
  CORNER_RADIUS_PRESETS,
  isCustomHexAccent,
} from '../constants/appearance';
import {
  GRADIENT_PRESETS,
  buildCustomGradientCss,
  getGradientPreset,
  resolveActiveGradient,
  resolveGradientTone,
  type GradientCategory,
} from '../constants/gradients';
import { THEME_PRESETS } from '../constants/themes';
import { useI18n } from '../i18n/useI18n';
import { exportCoveBackup, validateBackupJson } from '../storage/backup';
import { hasChromeSync } from '../storage/syncStorage';
import type {
  AppSettings,
  CardHeightMode,
  CardStyle,
  ClockFontWeight,
  ClockStyle,
  CoveData,
  FontSizePreset,
  ListDensity,
  Locale,
  PinnedStyle,
  SearchEngine,
  SpaceNavPosition,
  ThemeMode,
  WallpaperMode,
} from '../types';
import { ClockDisplay } from './ClockHeader';
import { ColorPaletteRow } from './ColorPaletteRow';
import { FontSelect } from './FontSelect';
import { GitHubIcon } from './GitHubIcon';
import { SearchEngineIcon } from './SearchEngineIcon';
import { WebDavSection } from './WebDavSection';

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
  | 'general'
  | 'appearance'
  | 'wallpaper'
  | 'layout'
  | 'clock'
  | 'search'
  | 'data'
  | 'about';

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
        checked ? 'cove-accent-solid' : 'bg-zinc-300 dark:bg-zinc-700'
      }`}
    >
      <span
        className={`inline-block h-3.5 w-3.5 transform rounded-full shadow-xs transition-transform ${
          checked
            ? 'translate-x-[18px] bg-[var(--cove-accent-fg)]'
            : 'translate-x-[3px] bg-white'
        }`}
      />
    </button>
  );
}

function Segmented<T extends string | number>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { id: T; label: string }[];
  onChange: (next: T) => void;
}) {
  return (
    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-zinc-200/80 bg-zinc-100/90 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
      {options.map((opt) => {
        const active = opt.id === value;
        return (
          <button
            key={String(opt.id)}
            type="button"
            onClick={() => onChange(opt.id)}
            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all duration-150 ${
              active
                ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-zinc-50 dark:shadow-none'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
            }`}
          >
            {opt.label}
          </button>
        );
      })}
    </div>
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

  const [activeTab, setActiveTab] = useState<SettingsTab>('general');
  const [gradientSlot, setGradientSlot] = useState<'light' | 'dark'>(() =>
    isDark ? 'dark' : 'light'
  );
  const [gradientFilter, setGradientFilter] = useState<
    'all' | GradientCategory | 'custom'
  >(() =>
    resolveActiveGradient(settings.wallpaper, isDark).gradientId === 'custom'
      ? 'custom'
      : 'all'
  );
  const [newEngineName, setNewEngineName] = useState('');
  const [newEngineUrl, setNewEngineUrl] = useState('');
  const [feedback, setFeedback] = useState<{
    type: 'ok' | 'err';
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!open) return;
    setGradientSlot(isDark ? 'dark' : 'light');
  }, [open, isDark]);

  const editingDarkSlot = gradientSlot === 'dark';
  const slotGradient = resolveActiveGradient(
    settings.wallpaper,
    editingDarkSlot
  );
  const slotGradientId = slotGradient.gradientId;
  const slotCustomGradient = slotGradient.customGradient;

  const updateSlotGradient = (
    nextId: string,
    nextCustom?: Partial<typeof slotCustomGradient>
  ) => {
    if (editingDarkSlot) {
      onUpdateSettings({
        wallpaper: {
          ...settings.wallpaper,
          mode: 'gradient',
          enabled: true,
          darkGradientId: nextId,
          ...(nextCustom
            ? {
                darkCustomGradient: {
                  ...slotCustomGradient,
                  ...nextCustom,
                },
              }
            : {}),
        },
      });
    } else {
      onUpdateSettings({
        wallpaper: {
          ...settings.wallpaper,
          mode: 'gradient',
          enabled: true,
          gradientId: nextId,
          ...(nextCustom
            ? {
                customGradient: {
                  ...slotCustomGradient,
                  ...nextCustom,
                },
              }
            : {}),
        },
      });
    }
  };

  const getSlotSwatchStyle = (dark: boolean) => {
    const resolved = resolveActiveGradient(settings.wallpaper, dark);
    if (resolved.gradientId === 'custom') {
      return {
        backgroundColor: resolved.customGradient.from,
        backgroundImage: buildCustomGradientCss(resolved.customGradient),
      };
    }
    const g = getGradientPreset(resolved.gradientId);
    return {
      backgroundColor: g.baseColor,
      backgroundImage: g.backgroundImage,
    };
  };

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
    icon: KubaiIconComponent;
  }[] = [
    { id: 'general', label: t.navGeneral, icon: KubaiSliders },
    { id: 'appearance', label: t.navAppearance, icon: KubaiPalette },
    { id: 'wallpaper', label: t.navWallpaper, icon: KubaiImage },
    { id: 'layout', label: t.navLayout, icon: KubaiLayoutGrid },
    { id: 'clock', label: t.navClock, icon: KubaiClock },
    { id: 'search', label: t.navSearch, icon: KubaiSearch },
    { id: 'data', label: t.navData, icon: KubaiDatabase },
    { id: 'about', label: t.navAbout, icon: KubaiInfo },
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
    { id: 'flip', label: t.clockStyleFlip },
    { id: 'dot-matrix', label: t.clockStyleDotMatrix },
    { id: 'pixel', label: t.clockStylePixel },
    { id: 'analog', label: t.clockStyleAnalog },
  ];

  const cardGroupClass =
    'divide-y divide-zinc-200/70 rounded-[var(--cove-radius-card)] border border-zinc-200/80 bg-zinc-50/40 dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-950/35';
  const rowClass = 'flex h-11 items-center justify-between gap-4 px-3.5';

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
        className="cove-animate-fade-in flex h-[min(540px,86vh)] w-full max-w-3xl flex-col overflow-hidden rounded-[10px] border border-zinc-200 bg-white shadow-2xl sm:flex-row dark:border-zinc-800 dark:bg-[#111113]"
      >
        {/* Left Navigation Sidebar */}
        <aside className="flex shrink-0 flex-col border-b border-zinc-200 bg-zinc-50/80 sm:w-40 sm:border-b-0 sm:border-r dark:border-zinc-800 dark:bg-[#0c0c0e]">
          <div className="flex h-11 shrink-0 items-center justify-between px-4 sm:border-b sm:border-zinc-200/70 sm:dark:border-zinc-800">
            <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
              {t.settings}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cancel}
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-700 sm:hidden dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <nav className="flex gap-1 overflow-x-auto px-2.5 pb-2.5 sm:flex-1 sm:flex-col sm:overflow-visible sm:px-2 sm:py-2">
            {navItems.map((item) => {
              const IconComp = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex shrink-0 items-center gap-2 rounded-[var(--cove-radius-ctrl)] px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    active
                      ? 'cove-accent-solid'
                      : 'text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-950 dark:text-zinc-400 dark:hover:bg-zinc-800/80 dark:hover:text-zinc-100'
                  }`}
                >
                  <IconComp
                    size={15}
                    strokeWidth={1.85}
                    trigger="parent"
                    className="shrink-0"
                  />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="hidden items-center justify-between border-t border-zinc-200/80 px-3.5 py-2 sm:flex dark:border-zinc-800">
            <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
              Cove v{APP_VERSION}
            </span>
            <a
              href={GITHUB_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              title={t.visitGithub}
              aria-label={t.visitGithub}
              className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
            </a>
          </div>
        </aside>

        {/* Right Detail Content Pane */}
        <div className="flex min-w-0 flex-1 flex-col">
          {/* Desktop pane header */}
          <div className="hidden h-11 shrink-0 items-center justify-between border-b border-zinc-200/70 px-5 sm:flex dark:border-zinc-800">
            <h2 className="text-xs font-semibold text-zinc-900 dark:text-zinc-100">
              {activeTab === 'general' && t.settingsGeneral}
              {activeTab === 'appearance' && t.settingsAppearance}
              {activeTab === 'wallpaper' && t.settingsWallpaper}
              {activeTab === 'layout' && t.settingsLayout}
              {activeTab === 'clock' && t.settingsClock}
              {activeTab === 'search' && t.settingsSearch}
              {activeTab === 'data' && t.settingsData}
              {activeTab === 'about' && t.settingsAbout}
            </h2>
            <button
              type="button"
              onClick={onClose}
              aria-label={t.cancel}
              className="rounded-md p-1 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Non-scrolling Fixed Live Preview Header for Layout Tab */}
          {activeTab === 'layout' && (
            <div className="shrink-0 border-b border-zinc-200/70 bg-white px-5 py-3 dark:border-zinc-800 dark:bg-[#111113]">
              <div className="rounded-lg border border-zinc-200 bg-zinc-50/90 p-2.5 transition-all duration-200 dark:border-zinc-800 dark:bg-[#0c0c0e]">
                <div className="relative flex min-h-[106px] items-stretch gap-2.5 transition-all duration-200">
                  {settings.spaceNavPosition === 'left' && (
                    <div className="cove-animate-fade-in flex shrink-0 flex-col items-center justify-center">
                      <div className="flex flex-col gap-1 rounded-md border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-[#111113]">
                        <span className="h-3.5 w-4 rounded-[3px] bg-zinc-900 dark:bg-zinc-100" />
                        <span className="h-3.5 w-4 rounded-[3px] bg-zinc-200 dark:bg-zinc-800" />
                      </div>
                    </div>
                  )}

                  <div className="flex min-w-0 flex-1 flex-col items-center">
                    {settings.spaceNavPosition === 'center' && (
                      <div className="cove-animate-fade-in mb-1.5 inline-flex items-center gap-0.5 rounded-md border border-zinc-200 bg-zinc-100 p-0.5 text-[9px] dark:border-zinc-800 dark:bg-zinc-900">
                        <span className="rounded-[3px] bg-white px-2 py-0.5 font-medium text-zinc-900 shadow-2xs dark:bg-zinc-800 dark:text-zinc-100">
                          {locale === 'zh-CN' ? '主页' : 'Home'}
                        </span>
                        <span className="px-2 py-0.5 text-zinc-400">
                          {locale === 'zh-CN' ? '工作' : 'Work'}
                        </span>
                      </div>
                    )}

                    <div className="mb-2 flex items-center justify-center gap-1.5 transition-all duration-200">
                      {['GH', 'AI', 'N'].map((glyph, idx) => (
                        <div
                          key={glyph}
                          className={`flex items-center overflow-hidden rounded border border-zinc-200 bg-white transition-all duration-200 ease-out dark:border-zinc-800 dark:bg-[#111113] ${
                            settings.pinnedStyle === 'icon'
                              ? 'h-5 w-5 justify-center px-0'
                              : 'h-5 gap-1 px-1.5 text-[9px] font-medium text-zinc-700 dark:text-zinc-300'
                          }`}
                        >
                          <span
                            className={`inline-flex shrink-0 items-center justify-center rounded-[2px] font-mono text-[8px] font-semibold text-white transition-all duration-200 ${
                              idx === 0
                                ? 'bg-zinc-800 dark:bg-zinc-600'
                                : idx === 1
                                  ? 'bg-indigo-500'
                                  : 'bg-emerald-600'
                            } ${settings.pinnedStyle === 'icon' ? 'h-3 w-3' : 'h-2.5 w-2.5'}`}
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
                            ? 'h-3'
                            : settings.density === 'relaxed'
                              ? 'h-4.5'
                              : 'h-3.5';
                        const scaledGap = Math.max(
                          1,
                          Math.round(settings.rowGap * 0.55)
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
                            <div className="mb-1 flex items-center justify-between border-b border-zinc-100 pb-1 transition-colors duration-200 dark:border-zinc-800/80">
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
                                  <span className="h-2 w-2 shrink-0 rounded-[2px] bg-zinc-200 dark:bg-zinc-700" />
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
            </div>
          )}

          {/* Scrollable Tab Body */}
          <div className="flex-1 overflow-y-auto px-5 py-4">
            {/* TAB 0: GENERAL */}
            {activeTab === 'general' && (
              <div className={cardGroupClass}>
                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.language}
                  </span>
                  <Segmented<Locale>
                    value={settings.locale}
                    options={[
                      { id: 'zh-CN', label: '简体中文' },
                      { id: 'en-US', label: 'English' },
                    ]}
                    onChange={(v) => onUpdateSettings({ locale: v })}
                  />
                </div>
                <div className={rowClass}>
                  <span className="shrink-0 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.pageTitleLabel}
                  </span>
                  <input
                    type="text"
                    value={settings.pageTitle}
                    onChange={(e) =>
                      onUpdateSettings({ pageTitle: e.target.value })
                    }
                    placeholder={t.pageTitlePlaceholder}
                    maxLength={40}
                    className="w-44 rounded-md border border-zinc-200 bg-white px-2.5 py-1 text-right text-xs text-zinc-800 placeholder:text-zinc-400 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:placeholder:text-zinc-500"
                  />
                </div>
                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.openInNewTab}
                  </span>
                  <Toggle
                    checked={settings.openInNewTab}
                    onChange={(v) => onUpdateSettings({ openInNewTab: v })}
                  />
                </div>
                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.openSearchInNewTab}
                  </span>
                  <Toggle
                    checked={settings.openSearchInNewTab}
                    onChange={(v) =>
                      onUpdateSettings({ openSearchInNewTab: v })
                    }
                  />
                </div>
                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.autoFocusSearch}
                  </span>
                  <Toggle
                    checked={settings.autoFocusSearch}
                    onChange={(v) => onUpdateSettings({ autoFocusSearch: v })}
                  />
                </div>
              </div>
            )}

            {/* TAB 1: APPEARANCE */}
            {activeTab === 'appearance' && (
              <div className="space-y-4">
                <div className={cardGroupClass}>
                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.themeMode}
                    </span>
                    <Segmented<ThemeMode>
                      value={settings.themeMode}
                      options={themeModes}
                      onChange={(v) => onUpdateSettings({ themeMode: v })}
                    />
                  </div>

                  <div className={rowClass}>
                    <span className="shrink-0 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.accentColorLabel}
                    </span>
                    <div className="flex flex-wrap items-center justify-end gap-1.5">
                      {ACCENT_COLORS.map((item) => {
                        const active = settings.accentColor === item.id;
                        const dotBg = isDark ? item.dark : item.light;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            title={
                              locale === 'zh-CN' ? item.nameZh : item.nameEn
                            }
                            aria-label={
                              locale === 'zh-CN' ? item.nameZh : item.nameEn
                            }
                            onClick={() =>
                              onUpdateSettings({ accentColor: item.id })
                            }
                            style={{ backgroundColor: dotBg }}
                            className={`flex h-4.5 w-4.5 items-center justify-center rounded-full border border-black/10 transition-transform dark:border-white/15 ${
                              active
                                ? 'scale-110 ring-2 ring-zinc-900/25 ring-offset-1.5 ring-offset-white dark:ring-white/40 dark:ring-offset-[#111113]'
                                : 'opacity-85 hover:scale-105 hover:opacity-100'
                            }`}
                          >
                            {active && (
                              <Check
                                className="h-2.5 w-2.5 stroke-[3]"
                                style={{
                                  color: isDark ? item.darkFg : item.lightFg,
                                }}
                              />
                            )}
                          </button>
                        );
                      })}

                      {/* Custom Rainbow Accent Color Picker */}
                      <label
                        title={t.accentColorCustom}
                        aria-label={t.accentColorCustom}
                        style={{
                          background: isCustomHexAccent(settings.accentColor)
                            ? settings.accentColor
                            : 'conic-gradient(from 0deg, #ef4444, #f59e0b, #10b981, #3b82f6, #8b5cf6, #ec4899, #ef4444)',
                        }}
                        className={`relative flex h-4.5 w-4.5 cursor-pointer items-center justify-center rounded-full border border-black/15 transition-transform dark:border-white/20 ${
                          isCustomHexAccent(settings.accentColor)
                            ? 'scale-110 ring-2 ring-zinc-900/25 ring-offset-1.5 ring-offset-white dark:ring-white/40 dark:ring-offset-[#111113]'
                            : 'opacity-90 hover:scale-105 hover:opacity-100'
                        }`}
                      >
                        {isCustomHexAccent(settings.accentColor) && (
                          <Check className="h-2.5 w-2.5 stroke-[3] text-white drop-shadow-[0_1px_1px_rgba(0,0,0,0.45)]" />
                        )}
                        <input
                          type="color"
                          value={
                            isCustomHexAccent(settings.accentColor)
                              ? settings.accentColor
                              : '#2563eb'
                          }
                          onChange={(e) =>
                            onUpdateSettings({ accentColor: e.target.value })
                          }
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>

                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.cornerRadiusLabel}
                    </span>
                    <div className="inline-flex shrink-0 items-center gap-0.5 rounded-md border border-zinc-200/80 bg-zinc-100/90 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
                      {CORNER_RADIUS_PRESETS.map((preset) => {
                        const active = settings.cornerRadius === preset.value;
                        const label =
                          preset.id === 'sharp'
                            ? t.cornerRadiusSharp
                            : preset.id === 'round'
                              ? t.cornerRadiusRound
                              : t.cornerRadiusDefault;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={() =>
                              onUpdateSettings({ cornerRadius: preset.value })
                            }
                            className={`rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-all duration-150 ${
                              active
                                ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-zinc-50 dark:shadow-none'
                                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                            }`}
                          >
                            {label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className={rowClass}>
                    <span className="shrink-0 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.cornerRadiusCustomLabel}
                    </span>
                    <div className="flex w-52 items-center gap-2.5">
                      <input
                        type="range"
                        min={0}
                        max={20}
                        step={1}
                        value={settings.cornerRadius}
                        onChange={(e) =>
                          onUpdateSettings({
                            cornerRadius: Number(e.target.value),
                          })
                        }
                        className="cove-accent-range flex-1"
                      />
                      <span className="w-9 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                        {settings.cornerRadius}px
                      </span>
                    </div>
                  </div>

                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.fontSizeLabel}
                    </span>
                    <Segmented<FontSizePreset>
                      value={settings.fontSize}
                      options={[
                        { id: 'sm', label: t.fontSizeSm },
                        { id: 'md', label: t.fontSizeMd },
                        { id: 'lg', label: t.fontSizeLg },
                      ]}
                      onChange={(v) => onUpdateSettings({ fontSize: v })}
                    />
                  </div>

                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.fontPresetLabel}
                    </span>
                    <div className="w-56">
                      <FontSelect
                        fontPreset={settings.fontPreset}
                        customFont={settings.customFont}
                        onChange={(patch) => onUpdateSettings(patch)}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: WALLPAPER */}
            {activeTab === 'wallpaper' && (
              <div className="space-y-3.5">
                <input
                  ref={wallpaperInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleWallpaperChange}
                  className="hidden"
                />

                {/* Mode Switcher Row */}
                <div className={cardGroupClass}>
                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.wallpaperModeLabel}
                    </span>
                    <Segmented<WallpaperMode>
                      value={settings.wallpaper.mode}
                      options={[
                        { id: 'none', label: t.wallpaperModeNone },
                        { id: 'gradient', label: t.wallpaperModeGradient },
                        { id: 'image', label: t.wallpaperModeImage },
                      ]}
                      onChange={(mode) =>
                        onUpdateSettings({
                          wallpaper: {
                            ...settings.wallpaper,
                            mode,
                            enabled: mode !== 'none',
                          },
                        })
                      }
                    />
                  </div>
                </div>

                {/* MODE: SOLID PRESETS */}
                {settings.wallpaper.mode === 'none' && (
                  <>
                    <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/40 p-3 dark:border-zinc-800 dark:bg-zinc-950/35">
                      <div className="grid grid-cols-4 gap-2">
                        {THEME_PRESETS.map((preset) => {
                          const selected =
                            settings.themePresetId === preset.id;
                          return (
                            <button
                              key={preset.id}
                              type="button"
                              onClick={() =>
                                onUpdateSettings({ themePresetId: preset.id })
                              }
                              style={{
                                backgroundColor: isDark
                                  ? preset.swatchDark
                                  : preset.swatchLight,
                              }}
                              className={`group relative h-14 overflow-hidden rounded-md border text-left transition-all duration-150 ${
                                selected
                                  ? 'border-zinc-900 ring-1 ring-zinc-900 dark:border-zinc-100 dark:ring-zinc-100'
                                  : 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/10 dark:hover:border-white/30'
                              }`}
                            >
                              {selected && (
                                <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900/85 text-white shadow-xs dark:bg-white/90 dark:text-zinc-950">
                                  <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                                </span>
                              )}
                              <span
                                className={`absolute inset-x-1.5 bottom-1 truncate text-[10px] font-medium ${
                                  isDark ? 'text-white/85' : 'text-zinc-700/90'
                                }`}
                              >
                                {locale === 'zh-CN'
                                  ? preset.nameZh
                                  : preset.nameEn}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <p className="text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                      {t.wallpaperNoneHint}
                    </p>
                  </>
                )}

                {/* MODE: BUILT-IN GRADIENTS */}
                {settings.wallpaper.mode === 'gradient' && (
                  <>
                    <div className="rounded-lg border border-zinc-200/80 bg-zinc-50/40 p-3 dark:border-zinc-800 dark:bg-zinc-950/35">
                      {/* Day / Night Dual-Slot Switcher */}
                      <div className="mb-2.5 grid grid-cols-2 gap-1.5 rounded-md border border-zinc-200/80 bg-zinc-100/80 p-1 dark:border-zinc-800 dark:bg-zinc-900/90">
                        {(
                          [
                            {
                              id: 'light',
                              label: t.gradientSlotLight,
                              icon: Sun,
                              dark: false,
                            },
                            {
                              id: 'dark',
                              label: t.gradientSlotDark,
                              icon: Moon,
                              dark: true,
                            },
                          ] as const
                        ).map((slot) => {
                          const Icon = slot.icon;
                          const active = gradientSlot === slot.id;
                          return (
                            <button
                              key={slot.id}
                              type="button"
                              onClick={() => {
                                setGradientSlot(slot.id);
                                const target = resolveActiveGradient(
                                  settings.wallpaper,
                                  slot.dark
                                );
                                if (target.gradientId === 'custom') {
                                  setGradientFilter('custom');
                                } else if (gradientFilter === 'custom') {
                                  setGradientFilter('all');
                                }
                              }}
                              className={`flex items-center justify-center gap-2 rounded px-2.5 py-1.5 text-xs font-medium transition-all duration-150 ${
                                active
                                  ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-zinc-50 dark:shadow-none'
                                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                              }`}
                            >
                              <Icon className="h-3.5 w-3.5 shrink-0 opacity-75" />
                              <span>{slot.label}</span>
                              <span
                                className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/15 dark:border-white/20"
                                style={getSlotSwatchStyle(slot.dark)}
                              />
                            </button>
                          );
                        })}
                      </div>

                      {editingDarkSlot !== isDark && (
                        <p className="mb-2 px-0.5 text-[11px] text-zinc-400 dark:text-zinc-500">
                          {editingDarkSlot
                            ? t.gradientSlotInactiveDarkHint
                            : t.gradientSlotInactiveLightHint}
                        </p>
                      )}

                      {/* Category Filter Pills */}
                      <div className="mb-2.5 flex flex-wrap items-center gap-1">
                        {(
                          [
                            { id: 'all', label: t.gradientFilterAll },
                            { id: 'aurora', label: t.gradientFilterAurora },
                            { id: 'soft', label: t.gradientFilterSoft },
                            { id: 'dusk', label: t.gradientFilterDusk },
                            { id: 'custom', label: t.gradientFilterCustom },
                          ] as const
                        ).map((tab) => {
                          const active = gradientFilter === tab.id;
                          return (
                            <button
                              key={tab.id}
                              type="button"
                              onClick={() => {
                                setGradientFilter(tab.id);
                                if (tab.id === 'custom') {
                                  updateSlotGradient('custom');
                                }
                              }}
                              className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                                active
                                  ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                                  : 'text-zinc-500 hover:bg-zinc-200/60 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                              }`}
                            >
                              {tab.label}
                            </button>
                          );
                        })}
                      </div>

                      {gradientFilter !== 'custom' ? (
                        <div className="cove-thin-scroll grid max-h-[248px] grid-cols-4 gap-2 overflow-y-auto pr-1">
                          {GRADIENT_PRESETS.filter(
                            (g) =>
                              gradientFilter === 'all' ||
                              g.category === gradientFilter
                          )
                            .sort((a, b) => {
                              const preferredTone = editingDarkSlot
                                ? 'dark'
                                : 'light';
                              if (a.tone === b.tone) return 0;
                              return a.tone === preferredTone ? -1 : 1;
                            })
                            .map((grad) => {
                              const selected = slotGradientId === grad.id;
                              return (
                                <button
                                  key={grad.id}
                                  type="button"
                                  onClick={() => updateSlotGradient(grad.id)}
                                  style={{
                                    backgroundColor: grad.baseColor,
                                    backgroundImage: grad.backgroundImage,
                                  }}
                                  className={`group relative h-14 overflow-hidden rounded-md border text-left transition-all duration-150 ${
                                    selected
                                      ? 'border-zinc-900 ring-1 ring-zinc-900 dark:border-zinc-100 dark:ring-zinc-100'
                                      : 'border-zinc-200/90 hover:border-zinc-400 dark:border-white/10 dark:hover:border-white/30'
                                  }`}
                                >
                                  {selected && (
                                    <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-zinc-900/85 text-white shadow-xs dark:bg-white/90 dark:text-zinc-950">
                                      <Check className="h-2.5 w-2.5 stroke-[2.5]" />
                                    </span>
                                  )}
                                  <span
                                    className={`absolute inset-x-1.5 bottom-1 truncate text-[10px] font-medium ${
                                      grad.tone === 'dark'
                                        ? 'text-white/85'
                                        : 'text-zinc-700/90'
                                    }`}
                                  >
                                    {locale === 'zh-CN'
                                      ? grad.nameZh
                                      : grad.nameEn}
                                  </span>
                                </button>
                              );
                            })}
                        </div>
                      ) : (
                        <div className="space-y-2.5">
                          {/* Custom Gradient Live Preview Bar */}
                          <div
                            className="relative flex h-16 w-full items-center justify-center overflow-hidden rounded-md border border-zinc-200/80 dark:border-white/10"
                            style={{
                              backgroundColor: slotCustomGradient.from,
                              backgroundImage:
                                buildCustomGradientCss(slotCustomGradient),
                            }}
                          >
                            <span
                              className={`rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium backdrop-blur-md ${
                                resolveGradientTone(
                                  'custom',
                                  slotCustomGradient
                                ) === 'dark'
                                  ? 'border-white/20 bg-black/25 text-white/90'
                                  : 'border-zinc-900/10 bg-white/65 text-zinc-800'
                              }`}
                            >
                              {slotCustomGradient.from.toUpperCase()} →{' '}
                              {slotCustomGradient.to.toUpperCase()} ·{' '}
                              {slotCustomGradient.angle}°
                            </span>
                          </div>

                          {/* Custom Color Stops & Angle Controls */}
                          <div className="divide-y divide-zinc-200/70 rounded-md border border-zinc-200/80 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-[#111113]">
                            <div className={rowClass}>
                              <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                {t.gradientColorFrom} / {t.gradientColorTo}
                              </span>
                              <div className="flex items-center gap-1.5">
                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[11px] text-zinc-700 transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                                  <span
                                    className="h-3.5 w-3.5 rounded-sm border border-black/10"
                                    style={{
                                      backgroundColor: slotCustomGradient.from,
                                    }}
                                  />
                                  <span>
                                    {slotCustomGradient.from.toUpperCase()}
                                  </span>
                                  <input
                                    type="color"
                                    value={slotCustomGradient.from}
                                    onChange={(e) =>
                                      updateSlotGradient('custom', {
                                        from: e.target.value,
                                      })
                                    }
                                    className="sr-only"
                                  />
                                </label>

                                <button
                                  type="button"
                                  title={t.gradientSwapColors}
                                  aria-label={t.gradientSwapColors}
                                  onClick={() =>
                                    updateSlotGradient('custom', {
                                      from: slotCustomGradient.to,
                                      to: slotCustomGradient.from,
                                    })
                                  }
                                  className="flex h-6 w-6 items-center justify-center rounded-md border border-zinc-200 text-zinc-500 transition-colors hover:border-zinc-400 hover:text-zinc-900 dark:border-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-100"
                                >
                                  <ArrowLeftRight className="h-3 w-3" />
                                </button>

                                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-zinc-200 bg-zinc-50 px-2 py-1 font-mono text-[11px] text-zinc-700 transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300">
                                  <span
                                    className="h-3.5 w-3.5 rounded-sm border border-black/10"
                                    style={{
                                      backgroundColor: slotCustomGradient.to,
                                    }}
                                  />
                                  <span>
                                    {slotCustomGradient.to.toUpperCase()}
                                  </span>
                                  <input
                                    type="color"
                                    value={slotCustomGradient.to}
                                    onChange={(e) =>
                                      updateSlotGradient('custom', {
                                        to: e.target.value,
                                      })
                                    }
                                    className="sr-only"
                                  />
                                </label>
                              </div>
                            </div>

                            <div className={rowClass}>
                              <span className="w-24 shrink-0 text-xs text-zinc-700 dark:text-zinc-300">
                                {t.gradientAngle}
                              </span>
                              <input
                                type="range"
                                min={0}
                                max={360}
                                step={5}
                                value={slotCustomGradient.angle}
                                onChange={(e) =>
                                  updateSlotGradient('custom', {
                                    angle: Number(e.target.value),
                                  })
                                }
                                className="flex-1 cove-accent-range"
                              />
                              <span className="w-10 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                                {slotCustomGradient.angle}°
                              </span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Texture, Ambient Motion & Card Glass Opacity */}
                    <div className={cardGroupClass}>
                      <div className={rowClass}>
                        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                          {t.wallpaperGrain}
                        </span>
                        <Toggle
                          checked={settings.wallpaper.grain}
                          onChange={(grain) =>
                            onUpdateSettings({
                              wallpaper: { ...settings.wallpaper, grain },
                            })
                          }
                        />
                      </div>

                      <div className={rowClass}>
                        <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                          {t.wallpaperAnimate}
                        </span>
                        <Toggle
                          checked={settings.wallpaper.animate}
                          onChange={(animate) =>
                            onUpdateSettings({
                              wallpaper: { ...settings.wallpaper, animate },
                            })
                          }
                        />
                      </div>

                      <div className={rowClass}>
                        <span className="w-28 shrink-0 text-xs text-zinc-700 dark:text-zinc-300">
                          {t.cardOpacity}
                        </span>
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
                          className="flex-1 cove-accent-range"
                        />
                        <span className="w-9 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                          {settings.wallpaper.cardOpacity}%
                        </span>
                      </div>
                    </div>
                  </>
                )}

                {/* MODE: LOCAL IMAGE */}
                {settings.wallpaper.mode === 'image' && (
                  <>
                    {/* Compact Live Wallpaper Preview Card */}
                    <div className="relative h-32 w-full overflow-hidden rounded-lg border border-zinc-200/80 bg-zinc-100/80 dark:border-zinc-800 dark:bg-zinc-950/60">
                      {wallpaperUrl ? (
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
                          <div className="absolute inset-0 flex items-center justify-center p-3">
                            <div
                              className="rounded-md border border-white/25 px-3.5 py-2 text-xs font-medium backdrop-blur-xl"
                              style={{
                                backgroundColor: isDark
                                  ? `rgba(17, 17, 19, ${settings.wallpaper.cardOpacity / 100})`
                                  : `rgba(255, 255, 255, ${settings.wallpaper.cardOpacity / 100})`,
                              }}
                            >
                              <span className="text-zinc-800 dark:text-zinc-100">
                                Cove · {t.cardStyleCard}
                              </span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => wallpaperInputRef.current?.click()}
                          className="flex h-full w-full flex-col items-center justify-center gap-1.5 text-zinc-400 transition-colors hover:bg-zinc-200/40 hover:text-zinc-600 dark:hover:bg-white/[0.04] dark:hover:text-zinc-200"
                        >
                          <ImagePlus className="h-6 w-6 stroke-[1.6]" />
                          <span className="text-xs font-medium">
                            {t.wallpaperEmptyTitle}
                          </span>
                          <span className="text-[11px] opacity-75">
                            {t.wallpaperDropHint}
                          </span>
                        </button>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => wallpaperInputRef.current?.click()}
                        className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                      >
                        <ImagePlus className="h-3.5 w-3.5" />
                        {t.uploadWallpaper}
                      </button>
                      {wallpaperUrl && (
                        <button
                          type="button"
                          onClick={() => void onRemoveWallpaper()}
                          className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-100 dark:border-rose-500/25 dark:bg-rose-500/10 dark:text-rose-400"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          {t.removeWallpaper}
                        </button>
                      )}
                    </div>

                    {wallpaperUrl && (
                      <div className={cardGroupClass}>
                        <div className={rowClass}>
                          <span className="w-28 shrink-0 text-xs text-zinc-700 dark:text-zinc-300">
                            {t.wallpaperBlur}
                          </span>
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
                            className="flex-1 cove-accent-range"
                          />
                          <span className="w-9 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                            {settings.wallpaper.blur}px
                          </span>
                        </div>

                        <div className={rowClass}>
                          <span className="w-28 shrink-0 text-xs text-zinc-700 dark:text-zinc-300">
                            {t.wallpaperScrim}
                          </span>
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
                            className="flex-1 cove-accent-range"
                          />
                          <span className="w-9 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                            {settings.wallpaper.scrim}%
                          </span>
                        </div>

                        <div className={rowClass}>
                          <span className="w-28 shrink-0 text-xs text-zinc-700 dark:text-zinc-300">
                            {t.cardOpacity}
                          </span>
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
                            className="flex-1 cove-accent-range"
                          />
                          <span className="w-9 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                            {settings.wallpaper.cardOpacity}%
                          </span>
                        </div>
                      </div>
                    )}

                    <p className="text-[11px] leading-relaxed text-zinc-400 dark:text-zinc-500">
                      {t.wallpaperHint}
                    </p>
                  </>
                )}
              </div>
            )}

            {/* TAB 3: LAYOUT (All 6 visual controls as crisp single rows!) */}
            {activeTab === 'layout' && (
              <div className={cardGroupClass}>
                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.spaceNavPositionLabel}
                  </span>
                  <Segmented<SpaceNavPosition>
                    value={settings.spaceNavPosition}
                    options={[
                      { id: 'center', label: t.spaceNavCenter },
                      { id: 'left', label: t.spaceNavLeft },
                    ]}
                    onChange={(v) => onUpdateSettings({ spaceNavPosition: v })}
                  />
                </div>

                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.cardStyleLabel}
                  </span>
                  <Segmented<CardStyle>
                    value={settings.cardStyle}
                    options={[
                      { id: 'card', label: t.cardStyleCard },
                      { id: 'minimal', label: t.cardStyleMinimal },
                    ]}
                    onChange={(v) => onUpdateSettings({ cardStyle: v })}
                  />
                </div>

                {settings.cardStyle === 'card' && (
                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.cardHeightLabel}
                    </span>
                    <Segmented<CardHeightMode>
                      value={settings.cardHeight}
                      options={[
                        { id: 'bento', label: t.cardHeightBento },
                        { id: 'auto', label: t.cardHeightAuto },
                      ]}
                      onChange={(v) => onUpdateSettings({ cardHeight: v })}
                    />
                  </div>
                )}

                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.pinnedStyleLabel}
                  </span>
                  <Segmented<PinnedStyle>
                    value={settings.pinnedStyle}
                    options={[
                      { id: 'compact', label: t.pinnedStyleCompact },
                      { id: 'icon', label: t.pinnedStyleIcon },
                    ]}
                    onChange={(v) => onUpdateSettings({ pinnedStyle: v })}
                  />
                </div>

                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.densityLabel}
                  </span>
                  <Segmented<ListDensity>
                    value={settings.density}
                    options={[
                      { id: 'compact', label: t.densityCompact },
                      { id: 'normal', label: t.densityNormal },
                      { id: 'relaxed', label: t.densityRelaxed },
                    ]}
                    onChange={(v) => onUpdateSettings({ density: v })}
                  />
                </div>

                <div className={rowClass}>
                  <span className="shrink-0 text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.rowGapLabel}
                  </span>
                  <div className="flex w-52 items-center gap-2.5">
                    <input
                      type="range"
                      min={0}
                      max={16}
                      step={1}
                      value={settings.rowGap}
                      onChange={(e) =>
                        onUpdateSettings({ rowGap: Number(e.target.value) })
                      }
                      className="flex-1 cove-accent-range"
                    />
                    <span className="w-8 text-right font-mono text-[11px] tabular-nums text-zinc-400">
                      {settings.rowGap}px
                    </span>
                  </div>
                </div>

                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.columnsLabel}
                  </span>
                  <Segmented<'auto' | 2 | 3 | 4>
                    value={settings.columns}
                    options={colOptions}
                    onChange={(v) => onUpdateSettings({ columns: v })}
                  />
                </div>

                <div className={rowClass}>
                  <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                    {t.zenModeLabel}
                  </span>
                  <Toggle
                    checked={Boolean(settings.zenMode)}
                    onChange={(v) => onUpdateSettings({ zenMode: v })}
                  />
                </div>
              </div>
            )}

            {/* TAB 4: CLOCK */}
            {activeTab === 'clock' && (
              <div className="space-y-3.5">
                {/* Compact Live Clock Preview */}
                <div className="flex min-h-[108px] flex-col items-center justify-center rounded-lg border border-zinc-200/80 bg-zinc-50/80 py-3.5 transition-all duration-200 dark:border-zinc-800 dark:bg-zinc-950/60">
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

                <div className={cardGroupClass}>
                  <div className={rowClass}>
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
                      <div className={rowClass}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">
                          {t.clockStyleLabel}
                        </span>
                        <Segmented<ClockStyle>
                          value={settings.clock.style}
                          options={clockStyles}
                          onChange={(v) =>
                            onUpdateSettings({
                              clock: { ...settings.clock, style: v },
                            })
                          }
                        />
                      </div>

                      {settings.clock.style === 'minimal' && (
                        <div className={rowClass}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300">
                            {t.clockFontWeightLabel}
                          </span>
                          <Segmented<ClockFontWeight>
                            value={settings.clock.fontWeight ?? 'light'}
                            options={[
                              { id: 'light', label: t.clockFontWeightLight },
                              { id: 'normal', label: t.clockFontWeightNormal },
                              { id: 'bold', label: t.clockFontWeightBold },
                            ]}
                            onChange={(v) =>
                              onUpdateSettings({
                                clock: { ...settings.clock, fontWeight: v },
                              })
                            }
                          />
                        </div>
                      )}

                      {(settings.clock.style === 'dot-matrix' ||
                        settings.clock.style === 'pixel') && (
                        <div className={rowClass}>
                          <span className="shrink-0 text-xs text-zinc-700 dark:text-zinc-300">
                            {t.clockMatrixColorLabel}
                          </span>
                          <ColorPaletteRow
                            value={settings.clock.matrixColor}
                            onChange={(next) =>
                              onUpdateSettings({
                                clock: {
                                  ...settings.clock,
                                  matrixColor: next,
                                },
                              })
                            }
                          />
                        </div>
                      )}

                      {settings.clock.style !== 'analog' && (
                        <div className={rowClass}>
                          <span className="text-xs text-zinc-700 dark:text-zinc-300">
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
                      )}

                      <div className={rowClass}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">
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

                      <div className={rowClass}>
                        <span className="text-xs text-zinc-700 dark:text-zinc-300">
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

                      {(() => {
                        const isGraphicClock =
                          settings.clock.style === 'dot-matrix' ||
                          settings.clock.style === 'pixel' ||
                          settings.clock.style === 'analog';
                        if (isGraphicClock && !settings.clock.showDate) {
                          return null;
                        }
                        return (
                          <>
                            <div className={rowClass}>
                              <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                {isGraphicClock
                                  ? t.clockDateOnlyFontToggle
                                  : t.clockCustomFontToggle}
                              </span>
                              <Toggle
                                checked={settings.clock.useCustomFont}
                                onChange={(v) =>
                                  onUpdateSettings({
                                    clock: {
                                      ...settings.clock,
                                      useCustomFont: v,
                                    },
                                  })
                                }
                              />
                            </div>

                            {settings.clock.useCustomFont && (
                              <div className={rowClass}>
                                <span className="text-xs text-zinc-700 dark:text-zinc-300">
                                  {isGraphicClock
                                    ? t.clockDateOnlyFontLabel
                                    : t.clockCustomFontLabel}
                                </span>
                                <div className="w-56">
                                  <FontSelect
                                    fontPreset={settings.clock.fontPreset}
                                    customFont={settings.clock.customFont}
                                    placement="up"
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
                              </div>
                            )}
                          </>
                        );
                      })()}
                    </>
                  )}
                </div>
              </div>
            )}

            {/* TAB 5: SEARCH ENGINES (Compact single-line rows + single-line add bar!) */}
            {activeTab === 'search' && (
              <div className="space-y-3.5">
                <div className={cardGroupClass}>
                  <div className={rowClass}>
                    <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                      {t.showSearchBar}
                    </span>
                    <Toggle
                      checked={settings.showSearchBar}
                      onChange={(v) => onUpdateSettings({ showSearchBar: v })}
                    />
                  </div>
                </div>

                <div className={cardGroupClass}>
                  {searchEngines.map((engine: SearchEngine) => {
                    const isDefault =
                      settings.activeSearchEngineId === engine.id;
                    return (
                      <div
                        key={engine.id}
                        className="flex h-11 items-center justify-between gap-2.5 px-3.5"
                      >
                        <div className="flex min-w-0 flex-1 items-center gap-2">
                          <SearchEngineIcon engine={engine} />
                          <span className="shrink-0 text-xs font-medium text-zinc-900 dark:text-zinc-100">
                            {engine.name}
                          </span>
                          {isDefault && (
                            <span className="shrink-0 rounded bg-zinc-900 px-1.5 py-0.5 text-[10px] font-medium leading-none text-white dark:bg-zinc-100 dark:text-zinc-950">
                              {t.defaultBadge}
                            </span>
                          )}
                          <span className="min-w-0 flex-1 truncate font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                            {engine.urlTemplate}
                          </span>
                        </div>

                        <div className="flex shrink-0 items-center gap-1">
                          {!isDefault && (
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateSettings({
                                  activeSearchEngineId: engine.id,
                                })
                              }
                              className="rounded border border-zinc-200 bg-white px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-500"
                            >
                              {t.setAsDefault}
                            </button>
                          )}
                          {searchEngines.length > 1 && (
                            <button
                              type="button"
                              onClick={() => onDeleteSearchEngine(engine.id)}
                              aria-label={t.delete}
                              className="rounded p-1 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/12 dark:hover:text-rose-400"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Single-row inline Add Custom Engine bar */}
                <form
                  onSubmit={handleAddEngine}
                  className="space-y-1.5 rounded-lg border border-zinc-200/80 bg-zinc-50/50 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/35"
                >
                  <span className="block px-0.5 text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                    {t.addEngine}
                  </span>
                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={newEngineName}
                      onChange={(e) => setNewEngineName(e.target.value)}
                      placeholder={t.engineName}
                      className="w-24 shrink-0 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
                    />
                    <input
                      type="text"
                      value={newEngineUrl}
                      onChange={(e) => setNewEngineUrl(e.target.value)}
                      placeholder={t.engineTemplateHint}
                      className="min-w-0 flex-1 rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
                    />
                    <button
                      type="submit"
                      disabled={!newEngineName.trim() || !newEngineUrl.trim()}
                      className="inline-flex shrink-0 items-center gap-1 rounded-md bg-zinc-900 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:opacity-40 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      {t.add}
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* TAB 6: DATA & SYNC */}
            {activeTab === 'data' && (() => {
              const syncBytes = new Blob([JSON.stringify(data)]).size;
              const quotaBytes = 102400; // 100 KB chrome.storage.sync limit
              const usedKb = (syncBytes / 1024).toFixed(1);
              const pct = Math.min(100, Math.max(1, Math.round((syncBytes / quotaBytes) * 100)));
              const barColorClass =
                pct >= 90
                  ? 'bg-rose-500'
                  : pct >= 75
                    ? 'bg-amber-500'
                    : 'bg-[var(--cove-accent)]';

              return (
              <div className="space-y-3.5">
                <div className="space-y-2.5 rounded-[var(--cove-radius-card)] border border-zinc-200/80 bg-zinc-50/70 px-3.5 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
                  <div className="flex items-center gap-2.5 text-xs text-zinc-600 dark:text-zinc-300">
                    {isExtensionSync ? (
                      <Cloud className="h-4 w-4 shrink-0 text-emerald-500" />
                    ) : (
                      <HardDrive className="h-4 w-4 shrink-0 text-zinc-500" />
                    )}
                    <span>
                      {isExtensionSync ? t.syncStatusBrowser : t.syncStatusLocal}
                    </span>
                  </div>

                  {/* Sync Quota Meter */}
                  <div className="space-y-1.5 border-t border-zinc-200/60 pt-2.5 dark:border-zinc-800/80">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-500 dark:text-zinc-400">
                        {t.syncQuotaLabel}
                      </span>
                      <span className="font-mono tabular-nums text-zinc-500 dark:text-zinc-400">
                        {t.syncQuotaSummary} {usedKb} KB / 100 KB ({pct}%)
                      </span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80 dark:bg-zinc-800">
                      <div
                        className={`h-full rounded-full transition-all duration-300 ${barColorClass}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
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
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-600"
                  >
                    <Download className="h-3.5 w-3.5" />
                    {t.exportJson}
                  </button>
                  <button
                    type="button"
                    onClick={() => importInputRef.current?.click()}
                    className="inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-200 dark:hover:border-zinc-600"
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

                <WebDavSection data={data} onImportData={onImportData} />

                <div className="border-t border-zinc-200/70 pt-3.5 dark:border-zinc-800">
                  <button
                    type="button"
                    onClick={() => {
                      if (window.confirm(t.resetConfirm)) {
                        onResetDefaults();
                      }
                    }}
                    className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-rose-200/80 px-3 py-2 text-xs font-medium text-rose-600 transition-colors hover:bg-rose-50 dark:border-rose-500/20 dark:text-rose-400 dark:hover:bg-rose-500/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    {t.resetDefaults}
                  </button>
                </div>
              </div>
              );
            })()}

            {/* TAB 7: ABOUT */}
            {activeTab === 'about' && (
              <div className="space-y-3.5">
                {/* Brand Hero Card */}
                <div className="flex items-center justify-between gap-4 rounded-[var(--cove-radius-card)] border border-zinc-200/80 bg-zinc-50/50 p-4 dark:border-zinc-800 dark:bg-zinc-950/40">
                  <div className="flex min-w-0 items-center gap-3">
                    <img
                      src="./icons/cove.svg"
                      alt="Cove"
                      className="h-10 w-10 shrink-0 rounded-xl shadow-xs"
                    />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
                          Cove
                        </span>
                        <span className="rounded bg-zinc-200/75 px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400">
                          v{APP_VERSION}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
                        {t.aboutTagline}
                      </p>
                    </div>
                  </div>
                  <a
                    href={GITHUB_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={t.visitGithub}
                    className="cove-accent-solid inline-flex shrink-0 items-center gap-1.5 rounded-[var(--cove-radius-ctrl)] px-3 py-1.5 text-xs font-medium transition-opacity hover:opacity-90"
                  >
                    <GitHubIcon className="h-3.5 w-3.5 shrink-0" />
                    <span>GitHub</span>
                    <ArrowUpRight className="h-3.5 w-3.5 opacity-75" />
                  </a>
                </div>

                {/* Open Source Links */}
                <div className={`${cardGroupClass} overflow-hidden`}>
                  {[
                    {
                      label: t.aboutRepoLabel,
                      value: 'Smileslove/Cove',
                      href: GITHUB_REPO_URL,
                    },
                    {
                      label: t.aboutReleasesLabel,
                      value: `v${APP_VERSION}`,
                      href: GITHUB_RELEASES_URL,
                    },
                    {
                      label: t.aboutIssuesLabel,
                      value: 'GitHub Issues',
                      href: GITHUB_ISSUES_URL,
                    },
                    {
                      label: t.aboutLicenseLabel,
                      value: 'MIT License',
                      href: GITHUB_LICENSE_URL,
                    },
                  ].map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`${rowClass} transition-colors hover:bg-zinc-100/75 dark:hover:bg-zinc-900/70`}
                    >
                      <span className="text-xs font-medium text-zinc-700 dark:text-zinc-200">
                        {item.label}
                      </span>
                      <span className="inline-flex items-center gap-1 font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
                        <span>{item.value}</span>
                        <ArrowUpRight className="h-3 w-3 opacity-70" />
                      </span>
                    </a>
                  ))}
                </div>

                <p className="pt-1 text-center text-[11px] text-zinc-400 dark:text-zinc-500">
                  {t.aboutPrivacyNote}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
