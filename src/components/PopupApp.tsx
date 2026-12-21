import BookmarkPlus from 'kubai-icons-react/line/icons/bookmark-plus';
import { Check, Folder, Layers, Link2, Pin, Type } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { GITHUB_REPO_URL } from '../constants/app';
import {
  resolveAccentTokens,
  resolveCornerRadiusTokens,
} from '../constants/appearance';
import { resolveFontFamily } from '../constants/fonts';
import { cleanCompareUrl, normalizeUrl } from '../hooks/useCoveStore';
import { LOCALES } from '../i18n/locales';
import { I18nContext } from '../i18n/useI18n';
import {
  loadCachedCoveDataSync,
  loadCoveData,
  saveCoveData,
} from '../storage/syncStorage';
import type { CoveData, IconSpec, LinkItem, ReadingItem } from '../types';
import { GitHubIcon } from './GitHubIcon';
import { IconPicker } from './IconPicker';
import { LinkIcon } from './LinkIcon';
import { NamedIcon } from './NamedIcon';
import { SelectMenu, type SelectOption } from './SelectMenu';

const PINNED_TARGET = '__pinned__';

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function PopupApp() {
  const [data, setData] = useState<CoveData>(() => loadCachedCoveDataSync());
  const [url, setUrl] = useState('');
  const [title, setTitle] = useState('');
  const [shortTitle, setShortTitle] = useState('');
  const [icon, setIcon] = useState<IconSpec>({ type: 'auto' });
  const [spaceId, setSpaceId] = useState<string>(() => {
    const initialSpace =
      data.spaces.find((s) => s.id === data.settings.activeSpaceId) ??
      data.spaces[0];
    return initialSpace?.id ?? '';
  });
  const [targetId, setTargetId] = useState<string>(() => {
    const initialSpace =
      data.spaces.find((s) => s.id === data.settings.activeSpaceId) ??
      data.spaces[0];
    return initialSpace?.categories[0]?.id ?? PINNED_TARGET;
  });
  const [savedMode, setSavedMode] = useState<'nav' | 'reading' | null>(null);

  const { settings, spaces, readingList } = data;

  // Sync dark mode, font & appearance tokens without overriding html background or newtab boot cache
  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const isDark =
        settings.themeMode === 'dark' ||
        (settings.themeMode === 'system' && mq.matches);
      const root = document.documentElement;
      root.classList.toggle('dark', isDark);
      const fontFamily = resolveFontFamily(
        settings.fontPreset,
        settings.customFont
      );
      const accent = resolveAccentTokens(settings.accentColor, isDark);
      const radius = resolveCornerRadiusTokens(settings.cornerRadius);
      root.style.setProperty('--cove-font', fontFamily);
      root.style.setProperty('--cove-accent', accent.bg);
      root.style.setProperty('--cove-accent-fg', accent.fg);
      root.style.setProperty('--cove-radius-card', radius.card);
      root.style.setProperty('--cove-radius-ctrl', radius.ctrl);
    };
    apply();
    mq.addEventListener('change', apply);
    return () => mq.removeEventListener('change', apply);
  }, [
    settings.themeMode,
    settings.fontPreset,
    settings.customFont,
    settings.accentColor,
    settings.cornerRadius,
  ]);

  const i18nValue = useMemo(
    () => ({
      locale: settings.locale,
      t: LOCALES[settings.locale] ?? LOCALES['zh-CN'],
    }),
    [settings.locale]
  );

  // Hydrate Cove data + read current active browser tab
  useEffect(() => {
    let active = true;

    void loadCoveData().then((loaded) => {
      if (!active) return;
      setData(loaded);
      const defaultSpace =
        loaded.spaces.find((s) => s.id === loaded.settings.activeSpaceId) ??
        loaded.spaces[0];
      if (defaultSpace) {
        setSpaceId(defaultSpace.id);
        setTargetId(defaultSpace.categories[0]?.id ?? PINNED_TARGET);
      }
    });

    if (typeof chrome !== 'undefined' && chrome.tabs?.query) {
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (!active) return;
        const tab = tabs[0];
        if (tab?.url && !tab.url.startsWith('chrome://') && !tab.url.startsWith('chrome-extension://')) {
          setUrl(tab.url);
        }
        if (tab?.title) {
          setTitle(tab.title);
        }
      });
    } else {
      // Dev preview fallback when opening /popup.html directly
      setUrl('https://www.v2ex.com/');
      setTitle('V2EX');
    }

    return () => {
      active = false;
    };
  }, []);

  const selectedSpace =
    spaces.find((s) => s.id === spaceId) ?? spaces[0];

  // Keep targetId valid whenever user switches space
  const handleSelectSpace = (nextSpaceId: string) => {
    setSpaceId(nextSpaceId);
    const sp = spaces.find((s) => s.id === nextSpaceId);
    setTargetId(sp?.categories[0]?.id ?? PINNED_TARGET);
  };

  // Detect whether URL is already saved somewhere in Cove
  const existingLocation = useMemo(() => {
    const needle = cleanCompareUrl(url);
    if (!needle) return null;
    for (const sp of spaces) {
      if (sp.pinned.some((p) => cleanCompareUrl(p.url) === needle)) {
        return `${sp.title} / ${i18nValue.t.popupTargetPinned}`;
      }
      for (const cat of sp.categories) {
        if (cat.items.some((item) => cleanCompareUrl(item.url) === needle)) {
          return `${sp.title} / ${cat.title}`;
        }
      }
    }
    return null;
  }, [url, spaces, i18nValue.t.popupTargetPinned]);

  const isInUnreadReadingList = useMemo(() => {
    const needle = cleanCompareUrl(url);
    if (!needle) return false;
    return readingList.some(
      (item) => !item.readAt && cleanCompareUrl(item.url) === needle
    );
  }, [url, readingList]);

  const canSubmit = title.trim().length > 0 && url.trim().length > 0 && Boolean(selectedSpace);
  const canReadLater = url.trim().length > 0;

  const finishAndAutoClose = (mode: 'nav' | 'reading') => {
    setSavedMode(mode);
    window.setTimeout(() => {
      if (typeof chrome !== 'undefined' && chrome.runtime?.id) {
        window.close();
      } else {
        setSavedMode(null);
      }
    }, 650);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canSubmit || !selectedSpace) return;

    const newLink: LinkItem = {
      id: uid(targetId === PINNED_TARGET ? 'pin' : 'link'),
      title: title.trim(),
      shortTitle: shortTitle.trim() || undefined,
      url: normalizeUrl(url),
      icon,
    };

    const nextData: CoveData = {
      ...data,
      spaces: data.spaces.map((sp) => {
        if (sp.id !== selectedSpace.id) return sp;
        if (targetId === PINNED_TARGET) {
          return { ...sp, pinned: [...sp.pinned, newLink] };
        }
        return {
          ...sp,
          categories: sp.categories.map((cat) =>
            cat.id === targetId
              ? { ...cat, items: [...cat.items, newLink] }
              : cat
          ),
        };
      }),
    };

    setData(nextData);
    await saveCoveData(nextData);
    finishAndAutoClose('nav');
  };

  const handleReadLater = async () => {
    if (!canReadLater) return;
    const normalized = normalizeUrl(url);
    const needle = cleanCompareUrl(normalized);
    const nextItem: ReadingItem = {
      id: uid('read'),
      title: title.trim() || normalized.replace(/^https?:\/\//i, ''),
      url: normalized,
      createdAt: Date.now(),
    };

    const nextData: CoveData = {
      ...data,
      readingList: [
        nextItem,
        ...data.readingList.filter((item) => cleanCompareUrl(item.url) !== needle),
      ],
    };

    setData(nextData);
    await saveCoveData(nextData);
    finishAndAutoClose('reading');
  };

  return (
    <I18nContext.Provider value={i18nValue}>
      <div className="w-[360px] bg-white p-4 text-zinc-900 dark:bg-[#111113] dark:text-zinc-100">
        {/* Header */}
        <div className="mb-3 flex items-center justify-between border-b border-zinc-100 pb-2.5 dark:border-zinc-800">
          <div className="flex items-center gap-2">
            <img
              src="./icons/cove.svg"
              alt="Cove"
              className="h-4 w-4 rounded-[4px]"
            />
            <span className="text-xs font-semibold tracking-tight">
              {i18nValue.t.popupTitle}
            </span>
          </div>
          <a
            href={GITHUB_REPO_URL}
            target="_blank"
            rel="noopener noreferrer"
            title={i18nValue.t.visitGithub}
            aria-label={i18nValue.t.visitGithub}
            className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
          </a>
        </div>

        {savedMode ? (
          <div className="flex flex-col items-center justify-center py-12 text-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:text-emerald-400">
              <Check className="h-5 w-5" />
            </div>
            <p className="mt-3 text-xs font-medium text-zinc-800 dark:text-zinc-100">
              {savedMode === 'reading'
                ? i18nValue.t.popupReadLaterSuccess
                : i18nValue.t.popupSavedSuccess}
            </p>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSave(e)} className="space-y-3">
            {/* Live Preview Row */}
            <div className="flex items-center gap-2.5 rounded-md border border-zinc-200/80 bg-zinc-50 px-2.5 py-2 dark:border-zinc-800 dark:bg-zinc-900/60">
              <LinkIcon
                icon={icon}
                title={title || 'Cove'}
                url={url}
              />
              <span className="min-w-0 flex-1 truncate text-xs font-medium text-zinc-800 dark:text-zinc-100">
                {title.trim() || i18nValue.t.linkTitlePlaceholder}
              </span>
            </div>

            {existingLocation && (
              <div className="rounded-md border border-amber-200/80 bg-amber-50/70 px-2.5 py-1.5 text-[11px] text-amber-700 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-300">
                {i18nValue.t.popupAlreadySaved}「{existingLocation}」
              </div>
            )}

            {/* URL Input */}
            <div className="relative">
              <Link2 className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder={i18nValue.t.linkUrlPlaceholder}
                className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>

            {/* Title Input */}
            <div className="relative">
              <Type className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                autoFocus
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={i18nValue.t.linkTitlePlaceholder}
                className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>

            {/* Optional Short Title (shown when pinning) */}
            {targetId === PINNED_TARGET && (
              <input
                type="text"
                value={shortTitle}
                onChange={(e) => setShortTitle(e.target.value)}
                placeholder={i18nValue.t.linkShortTitlePlaceholder}
                className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            )}

            {/* Space + Destination Custom Select Menus */}
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {i18nValue.t.popupSpaceLabel}
                </label>
                <SelectMenu
                  value={selectedSpace?.id ?? ''}
                  onChange={handleSelectSpace}
                  options={spaces.map((sp): SelectOption => ({
                    value: sp.id,
                    label: sp.title,
                    icon: <NamedIcon name={sp.icon} fallback={Layers} size={14} />,
                  }))}
                />
              </div>

              <div>
                <label className="mb-1 block text-[11px] font-medium text-zinc-500 dark:text-zinc-400">
                  {i18nValue.t.popupTargetLabel}
                </label>
                <SelectMenu
                  value={targetId}
                  onChange={setTargetId}
                  options={[
                    {
                      value: PINNED_TARGET,
                      label: i18nValue.t.popupTargetPinned,
                      icon: <Pin className="h-3.5 w-3.5" strokeWidth={1.8} />,
                      dividerAfter: (selectedSpace?.categories.length ?? 0) > 0,
                    },
                    ...(selectedSpace?.categories ?? []).map(
                      (cat): SelectOption => ({
                        value: cat.id,
                        label: cat.title,
                        icon: <NamedIcon name={cat.icon} fallback={Folder} size={14} />,
                      })
                    ),
                  ]}
                />
              </div>
            </div>

            {/* Integrated 4-tab Icon Picker */}
            <IconPicker value={icon} onChange={setIcon} />

            {/* Action Buttons: One-click Read Later + Save to Links */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!canReadLater}
                onClick={() => void handleReadLater()}
                className={`flex shrink-0 items-center justify-center gap-1.5 rounded-md border px-3 py-2 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${
                  isInUnreadReadingList
                    ? 'border-emerald-200 bg-emerald-50/70 text-emerald-700 hover:bg-emerald-50 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-400'
                    : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-zinc-500 dark:hover:text-white'
                }`}
              >
                {isInUnreadReadingList ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <BookmarkPlus size={14} strokeWidth={1.85} trigger="parent" />
                )}
                <span>
                  {isInUnreadReadingList
                    ? i18nValue.t.popupInReadingList
                    : i18nValue.t.popupReadLaterButton}
                </span>
              </button>

              <button
                type="submit"
                disabled={!canSubmit}
                className="flex-1 rounded-md bg-zinc-900 py-2 text-xs font-medium text-white transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-45 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
              >
                {i18nValue.t.popupSaveButton}
              </button>
            </div>
          </form>
        )}
      </div>
    </I18nContext.Provider>
  );
}
