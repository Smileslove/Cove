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
}

function EngineGlyph({ engine }: { engine: SearchEngine }) {
  const brand = engine.iconSlug ? BRAND_ICON_MAP[engine.iconSlug] : undefined;
  if (brand) {
    return (
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0 fill-current"
        aria-hidden="true"
      >
        <path d={brand.path} />
      </svg>
    );
  }
  return <Globe className="h-4 w-4 shrink-0" />;
}

export function SearchBar({
  engines,
  activeEngineId,
  onSelectEngine,
  hasWallpaper,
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
    window.location.href = targetUrl;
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
        className={`group flex items-center rounded-2xl border transition-all duration-200 ${
          hasWallpaper
            ? 'border-white/25 bg-white/80 shadow-[0_8px_32px_rgba(0,0,0,0.18)] backdrop-blur-xl focus-within:border-white/50 focus-within:bg-white/92 dark:border-white/15 dark:bg-slate-900/72 dark:focus-within:border-white/30 dark:focus-within:bg-slate-900/86'
            : 'border-slate-200/80 bg-white/85 shadow-[0_2px_12px_rgba(15,23,42,0.04)] backdrop-blur-md focus-within:border-indigo-400/70 focus-within:bg-white focus-within:shadow-[0_6px_24px_rgba(99,102,241,0.1)] dark:border-white/10 dark:bg-white/[0.05] dark:shadow-none dark:focus-within:border-indigo-400/50 dark:focus-within:bg-white/[0.08]'
        }`}
      >
        {/* Engine Switcher Button */}
        <button
          type="button"
          onClick={() => setMenuOpen((o) => !o)}
          className="ml-2 flex shrink-0 items-center gap-1.5 rounded-xl px-2.5 py-2 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/10 dark:hover:text-white"
          title={activeEngine?.name}
        >
          {activeEngine && <EngineGlyph engine={activeEngine} />}
          <span className="hidden max-w-[80px] truncate sm:inline">
            {activeEngine?.name}
          </span>
          <ChevronDown className="h-3.5 w-3.5 opacity-60" />
        </button>

        <div className="h-5 w-px bg-slate-200/80 dark:bg-white/10" />

        {/* Search Input */}
        <input
          ref={inputRef}
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          autoFocus
          placeholder={t.searchPlaceholder}
          className="w-full bg-transparent px-3.5 py-3.5 text-[15px] text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-slate-100 dark:placeholder:text-slate-500"
        />

        {/* Submit Button */}
        <button
          type="submit"
          aria-label="Search"
          className="mr-2 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-slate-900/5 hover:text-slate-700 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-slate-100"
        >
          <Search className="h-4 w-4" />
        </button>
      </form>

      {/* Engine Dropdown */}
      {menuOpen && (
        <div className="absolute left-2 top-full z-30 mt-2 w-48 overflow-hidden rounded-xl border border-slate-200/80 bg-white/95 p-1.5 shadow-xl backdrop-blur-xl dark:border-white/12 dark:bg-slate-900/95">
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
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-indigo-500/12 font-medium text-indigo-600 dark:bg-indigo-400/15 dark:text-indigo-300'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-white/8'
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
