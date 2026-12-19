import { ChevronDown, Globe, Search } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { BRAND_ICON_MAP } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { SearchEngine } from '../types';

interface SearchBarProps {
  engines: SearchEngine[];
  activeEngineId: string;
  onSelectEngine: (id: string) => void;
  hasWallpaper: boolean;
  autoFocus?: boolean;
  openInNewTab?: boolean;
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

export function SearchBar({
  engines,
  activeEngineId,
  onSelectEngine,
  hasWallpaper,
  autoFocus = true,
  openInNewTab = false,
}: SearchBarProps) {
  const { t } = useI18n();
  const [query, setQuery] = useState('');
  const [menuOpen, setMenuOpen] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const activeEngine =
    engines.find((e) => e.id === activeEngineId) ?? engines[0];

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(e.target as Node)
      ) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (!trimmed || !activeEngine) return;
    const encoded = encodeURIComponent(trimmed);
    const targetUrl = activeEngine.urlTemplate.includes('%s')
      ? activeEngine.urlTemplate.replace('%s', encoded)
      : `${activeEngine.urlTemplate}${encoded}`;
    if (openInNewTab) {
      window.open(targetUrl, '_blank', 'noopener,noreferrer');
      setQuery('');
    } else {
      window.location.href = targetUrl;
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab' && query === '' && engines.length > 1) {
      e.preventDefault();
      const idx = engines.findIndex((eng) => eng.id === activeEngine?.id);
      const next = engines[(idx + 1) % engines.length];
      onSelectEngine(next.id);
    }
  };

  return (
    <div className="relative mx-auto w-full max-w-xl" ref={dropdownRef}>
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
          className="ml-1.5 flex shrink-0 items-center gap-1.5 rounded-md px-2 py-1.5 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-100 hover:text-zinc-950 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-zinc-50"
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
          onChange={(e) => setQuery(e.target.value)}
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
          className="mr-1.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Search className="h-3.5 w-3.5" />
        </button>
      </form>

      {/* Engine Dropdown */}
      {menuOpen && (
        <div className="absolute left-0 top-full z-30 mt-1.5 w-44 overflow-hidden rounded-lg border border-zinc-200 bg-white p-1 shadow-lg dark:border-zinc-800 dark:bg-[#111113]">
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
                className={`flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                  selected
                    ? 'bg-zinc-900 font-medium text-white dark:bg-zinc-100 dark:text-zinc-950'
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
