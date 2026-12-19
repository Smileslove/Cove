import { Bookmark, ChevronDown, Globe, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { BRAND_ICON_MAP } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { IconSpec, ReadingItem, SearchEngine, Space } from '../types';
import { LinkIcon } from './LinkIcon';

interface SearchBarProps {
  engines: SearchEngine[];
  activeEngineId: string;
  onSelectEngine: (id: string) => void;
  hasWallpaper: boolean;
  autoFocus?: boolean;
  openInNewTab?: boolean;
  linkOpenInNewTab?: boolean;
  spaces?: Space[];
  readingList?: ReadingItem[];
}

interface LocalSuggestion {
  key: string;
  kind: 'link' | 'reading';
  title: string;
  url: string;
  icon?: IconSpec;
  sourceLabel: string;
  score: number;
}

function EngineGlyph({ engine }: { engine: SearchEngine }) {
  const brand = engine.iconSlug ? BRAND_ICON_MAP[engine.iconSlug] : undefined;
  if (brand) {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-3.5 w-3.5 shrink-0 fill-current"
        aria-hidden="true"
      >
        <path d={brand.path} />
      </svg>
    );
  }
  return <Globe className="h-3.5 w-3.5 shrink-0" />;
}

function getDisplayHost(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}

export function SearchBar({
  engines,
  activeEngineId,
  onSelectEngine,
  hasWallpaper,
  autoFocus = true,
  openInNewTab = false,
  linkOpenInNewTab = false,
  spaces = [],
  readingList = [],
}: SearchBarProps) {
  const { t, locale } = useI18n();
  const isZh = locale === 'zh-CN';
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const activeEngine =
    engines.find((e) => e.id === activeEngineId) ?? engines[0];

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
        setFocused(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const suggestions = useMemo<LocalSuggestion[]>(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];

    const results: LocalSuggestion[] = [];
    const seenUrls = new Set<string>();
    const multiSpace = spaces.length > 1;

    const scoreItem = (
      title: string,
      url: string,
      shortTitle?: string,
      groupText?: string
    ): number => {
      const tLow = title.toLowerCase();
      const sLow = (shortTitle ?? '').toLowerCase();
      const uLow = url.toLowerCase();
      const gLow = (groupText ?? '').toLowerCase();
      if (tLow.startsWith(q) || (sLow && sLow.startsWith(q))) return 100;
      if (tLow.includes(q) || (sLow && sLow.includes(q))) return 75;
      if (uLow.includes(q)) return 50;
      if (gLow.includes(q)) return 25;
      return 0;
    };

    for (const sp of spaces) {
      for (const link of sp.pinned) {
        const s = scoreItem(link.title, link.url, link.shortTitle, sp.title);
        if (s > 0 && !seenUrls.has(link.url)) {
          seenUrls.add(link.url);
          results.push({
            key: `pin-${sp.id}-${link.id}`,
            kind: 'link',
            title: link.title,
            url: link.url,
            icon: link.icon,
            sourceLabel: multiSpace
              ? `${sp.title} · ${isZh ? '置顶' : 'Pinned'}`
              : isZh
                ? '置顶'
                : 'Pinned',
            score: s + 8,
          });
        }
      }

      for (const cat of sp.categories) {
        for (const link of cat.items) {
          const s = scoreItem(
            link.title,
            link.url,
            link.shortTitle,
            `${sp.title} ${cat.title}`
          );
          if (s > 0 && !seenUrls.has(link.url)) {
            seenUrls.add(link.url);
            results.push({
              key: `cat-${cat.id}-${link.id}`,
              kind: 'link',
              title: link.title,
              url: link.url,
              icon: link.icon,
              sourceLabel: multiSpace
                ? `${sp.title} · ${cat.title}`
                : cat.title,
              score: s,
            });
          }
        }
      }
    }

    for (const item of readingList) {
      const s = scoreItem(item.title, item.url);
      if (s > 0 && !seenUrls.has(item.url)) {
        seenUrls.add(item.url);
        results.push({
          key: `read-${item.id}`,
          kind: 'reading',
          title: item.title,
          url: item.url,
          sourceLabel: item.readAt
            ? isZh
              ? '已读'
              : 'Read'
            : isZh
              ? '稍后阅读'
              : 'Reading List',
          score: item.readAt ? s - 10 : s - 2,
        });
      }
    }

    return results.sort((a, b) => b.score - a.score).slice(0, 6);
  }, [query, spaces, readingList, isZh]);

  const showSuggestions = focused && !menuOpen && suggestions.length > 0;

  useEffect(() => {
    setActiveIndex(-1);
  }, [query]);

  const openUrl = (url: string, newTab: boolean) => {
    if (newTab) {
      window.open(url, '_blank', 'noopener,noreferrer');
    } else {
      window.location.href = url;
    }
  };

  const runWebSearch = () => {
    const trimmed = query.trim();
    if (!trimmed || !activeEngine) return;
    const encoded = encodeURIComponent(trimmed);
    const targetUrl = activeEngine.urlTemplate.includes('%s')
      ? activeEngine.urlTemplate.replace('%s', encoded)
      : `${activeEngine.urlTemplate}${encoded}`;
    if (openInNewTab) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setQuery('');
      setFocused(false);
    } else {
      window.location.href = targetUrl;
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (showSuggestions && activeIndex >= 0 && suggestions[activeIndex]) {
      openUrl(suggestions[activeIndex].url, linkOpenInNewTab);
      if (linkOpenInNewTab) {
        setQuery('');
        setFocused(false);
      }
      return;
    }
    runWebSearch();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' && query === '' && engines.length > 1) {
      e.preventDefault();
      const idx = engines.findIndex((eng) => eng.id === activeEngine?.id);
      const next = engines[(idx + 1) % engines.length];
      onSelectEngine(next.id);
      return;
    }

    if (showSuggestions) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : -1
        );
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          prev > -1 ? prev - 1 : suggestions.length - 1
        );
        return;
      }
      if (e.key === 'Escape') {
        setFocused(false);
        setActiveIndex(-1);
      }
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-xl" ref={containerRef}>
      <form
        onSubmit={handleSubmit}
        className={`cove-search-focus group flex items-center rounded-[var(--cove-radius-card)] border transition-colors duration-150 ${
          hasWallpaper
            ? 'border-white/20 bg-white/85 backdrop-blur-xl focus-within:bg-white/95 dark:border-white/15 dark:bg-zinc-950/75 dark:focus-within:bg-zinc-950/90'
            : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]'
        }`}
      >
        {/* Engine Switcher Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="ml-1.5 flex shrink-0 items-center gap-1.5 rounded-[var(--cove-radius-ctrl)] px-2 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
          title={activeEngine?.name}
        >
          {activeEngine && <EngineGlyph engine={activeEngine} />}
          <span className="hidden max-w-[80px] truncate sm:inline">
            {activeEngine?.name}
          </span>
          <ChevronDown className="h-3 w-3 opacity-55" />
        </button>

        <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

        {/* Search Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            if (!focused) setFocused(true);
          }}
          onFocus={() => setFocused(true)}
          onKeyDown={handleKeyDown}
          autoFocus={autoFocus}
          placeholder={t.searchPlaceholder}
          className="w-full bg-transparent px-3 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none dark:text-zinc-100 dark:placeholder:text-zinc-500"
        />

        {/* Subtle Tab keycap hint when empty */}
        {query === '' && engines.length > 1 && (
          <kbd className="mr-1.5 hidden shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] text-zinc-400 sm:inline-block dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-500">
            Tab
          </kbd>
        )}

        {/* Submit Button */}
        <button
          type="submit"
          aria-label="Search"
          className="mr-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[var(--cove-radius-ctrl)] text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Inline Local Bookmarks & Reading List Suggestions */}
      {showSuggestions && (
        <div className="cove-animate-fade-in absolute inset-x-0 top-full z-30 mt-1.5 overflow-hidden rounded-[var(--cove-radius-card)] border border-zinc-200/90 bg-white/95 p-1 shadow-xl backdrop-blur-xl dark:border-zinc-800 dark:bg-[#111113]/95">
          {suggestions.map((item, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.key}
                type="button"
                onMouseEnter={() => setActiveIndex(idx)}
                onClick={() => {
                  openUrl(item.url, linkOpenInNewTab);
                  if (linkOpenInNewTab) {
                    setQuery('');
                    setFocused(false);
                  }
                }}
                className={`flex w-full items-center gap-2.5 rounded-[var(--cove-radius-ctrl)] px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? 'bg-zinc-100 text-zinc-950 dark:bg-zinc-800/90 dark:text-zinc-50'
                    : 'text-zinc-700 hover:bg-zinc-100/70 dark:text-zinc-300 dark:hover:bg-zinc-800/60'
                }`}
              >
                {item.kind === 'link' && item.icon ? (
                  <LinkIcon
                    icon={item.icon}
                    title={item.title}
                    url={item.url}
                  />
                ) : (
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-zinc-200/80 bg-zinc-50 text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                    <Bookmark className="h-3.5 w-3.5" />
                  </span>
                )}

                <div className="min-w-0 flex-1">
                  <div className="truncate text-[13px] font-medium leading-tight">
                    {item.title}
                  </div>
                  <div className="mt-0.5 truncate font-mono text-[10px] text-zinc-400 dark:text-zinc-500">
                    {getDisplayHost(item.url)}
                  </div>
                </div>

                <span className="shrink-0 rounded bg-zinc-100 px-1.5 py-0.5 text-[10px] font-medium text-zinc-500 dark:bg-zinc-800/90 dark:text-zinc-400">
                  {item.sourceLabel}
                </span>
              </button>
            );
          })}

          {activeEngine && (
            <button
              type="button"
              onClick={runWebSearch}
              className={`mt-0.5 flex w-full items-center justify-between gap-2 border-t border-zinc-100 px-2.5 py-1.5 text-left text-[11px] transition-colors dark:border-zinc-800/80 ${
                activeIndex === -1
                  ? 'text-zinc-600 dark:text-zinc-300'
                  : 'text-zinc-400 hover:text-zinc-700 dark:text-zinc-500 dark:hover:text-zinc-200'
              }`}
            >
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <Search className="h-3 w-3 shrink-0 opacity-65" />
                <span className="truncate">
                  {isZh
                    ? `使用 ${activeEngine.name} 搜索「${query.trim()}」`
                    : `Search ${activeEngine.name} for "${query.trim()}"`}
                </span>
              </span>
              <kbd className="shrink-0 rounded border border-zinc-200 bg-zinc-50 px-1 py-0.5 font-mono text-[9px] text-zinc-400 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-500">
                Enter
              </kbd>
            </button>
          )}
        </div>
      )}

      {/* Engine Dropdown */}
      {menuOpen && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-44 overflow-hidden rounded-[var(--cove-radius-card)] border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-[#111113]">
          {engines.map((engine) => {
            const selected = engine.id === activeEngine?.id;
            return (
              <button
                key={engine.id}
                type="button"
                onClick={() => {
                  onSelectEngine(engine.id);
                  setMenuOpen(false);
                  inputRef.current?.focus();
                }}
                className={`flex w-full items-center gap-2 rounded-[var(--cove-radius-ctrl)] px-2.5 py-1.5 text-left text-xs transition-colors ${
                  selected
                    ? 'cove-accent-solid font-medium'
                    : 'text-zinc-600 hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50'
                }`}
              >
                <EngineGlyph engine={engine} />
                <span className="truncate">{engine.name}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
