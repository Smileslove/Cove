import { Check, ChevronDown, RefreshCw, Search } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { FONT_PRESETS } from '../constants/fonts';
import { useI18n } from '../i18n/useI18n';
import type { FontPresetId } from '../types';

interface LocalFontEntry {
  family: string;
  isMono: boolean;
}

interface FontSelectProps {
  fontPreset: FontPresetId;
  customFont: string;
  placement?: 'up' | 'down';
  onChange: (patch: { fontPreset?: FontPresetId; customFont?: string }) => void;
}

/** Detect whether a font family renders as true monospace via offscreen Canvas metrics */
function detectMonospaceFamilies(families: string[]): LocalFontEntry[] {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return families.map((family) => ({
      family,
      isMono: /mono|code|consol|menlo|courier|hack|iosevka|terminal/i.test(family),
    }));
  }

  return families.map((family) => {
    const safeName = family.replace(/"/g, '');
    ctx.font = `16px "${safeName}", sans-serif`;
    const wThin = ctx.measureText('iiiiii').width;
    const wWide = ctx.measureText('WWWWWW').width;
    const wDigit = ctx.measureText('111111').width;
    const isMono =
      wThin > 0 &&
      Math.abs(wThin - wWide) < 0.5 &&
      Math.abs(wThin - wDigit) < 0.5;
    return { family, isMono };
  });
}

// Module-level cache so reopening Settings doesn't re-query or re-measure
let cachedLocalFonts: LocalFontEntry[] | null = null;

export function FontSelect({
  fontPreset,
  customFont,
  placement = 'down',
  onChange,
}: FontSelectProps) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [monoOnly, setMonoOnly] = useState(false);
  const [localFonts, setLocalFonts] = useState<LocalFontEntry[]>(
    () => cachedLocalFonts ?? []
  );
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => searchInputRef.current?.focus(), 20);
    } else {
      setQuery('');
    }
  }, [open]);

  const handleLoadLocalFonts = async () => {
    const win = window as Window & {
      queryLocalFonts?: () => Promise<Array<{ family: string }>>;
    };
    if (typeof win.queryLocalFonts !== 'function') {
      setNotice(t.localFontsUnsupported);
      return;
    }
    setLoading(true);
    setNotice(null);
    try {
      const fonts = await win.queryLocalFonts();
      const uniqueNames = Array.from(
        new Set(fonts.map((f) => f.family).filter(Boolean))
      ).sort((a, b) => a.localeCompare(b));
      if (uniqueNames.length === 0) {
        setNotice(t.localFontsDenied);
      } else {
        const measured = detectMonospaceFamilies(uniqueNames);
        cachedLocalFonts = measured;
        setLocalFonts(measured);
      }
    } catch {
      setNotice(t.localFontsDenied);
    } finally {
      setLoading(false);
    }
  };

  const activePreset =
    FONT_PRESETS.find((f) => f.id === fontPreset) ?? FONT_PRESETS[0];

  const activeLabel = customFont.trim()
    ? customFont.trim()
    : locale === 'zh-CN'
      ? activePreset.nameZh
      : activePreset.nameEn;

  const activeIsMono = useMemo(() => {
    if (customFont.trim()) {
      const hit = localFonts.find((f) => f.family === customFont.trim());
      if (hit) return hit.isMono;
      return /mono|code|consol|menlo|courier/i.test(customFont);
    }
    return fontPreset === 'mono';
  }, [customFont, fontPreset, localFonts]);

  const filteredPresets = useMemo(() => {
    const q = query.trim().toLowerCase();
    return FONT_PRESETS.filter((fp) => {
      if (monoOnly && fp.id !== 'mono') return false;
      if (!q) return true;
      return (
        fp.nameZh.toLowerCase().includes(q) ||
        fp.nameEn.toLowerCase().includes(q) ||
        fp.id.includes(q)
      );
    });
  }, [query, monoOnly]);

  const filteredLocal = useMemo(() => {
    const q = query.trim().toLowerCase();
    return localFonts.filter((entry) => {
      if (monoOnly && !entry.isMono) return false;
      if (!q) return true;
      return entry.family.toLowerCase().includes(q);
    });
  }, [localFonts, query, monoOnly]);

  const trimmedQuery = query.trim();
  const exactMatchExists =
    trimmedQuery.length > 0 &&
    (filteredPresets.some(
      (p) =>
        p.nameZh.toLowerCase() === trimmedQuery.toLowerCase() ||
        p.nameEn.toLowerCase() === trimmedQuery.toLowerCase()
    ) ||
      localFonts.some(
        (f) => f.family.toLowerCase() === trimmedQuery.toLowerCase()
      ));

  return (
    <div className="relative" ref={containerRef}>
      {/* Dropdown Trigger */}
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex h-7 w-full items-center justify-between gap-2 rounded-md border border-zinc-200 bg-white px-2.5 text-left text-xs transition-colors hover:border-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-zinc-600 dark:focus:border-zinc-500"
      >
        <div className="flex min-w-0 items-center gap-2">
          <span className="truncate font-medium text-zinc-900 dark:text-zinc-100">
            {activeLabel}
          </span>
          {activeIsMono && (
            <span className="shrink-0 rounded border border-zinc-200 bg-zinc-100 px-1.5 py-0.5 font-mono text-[10px] leading-none text-zinc-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-400">
              {t.fontTagMono}
            </span>
          )}
        </div>
        <ChevronDown
          className={`h-3.5 w-3.5 shrink-0 text-zinc-400 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Dropdown Popover */}
      {open && (
        <div
          className={`absolute right-0 z-30 w-72 overflow-hidden rounded-lg border border-zinc-200 bg-white shadow-xl dark:border-zinc-800 dark:bg-[#111113] ${
            placement === 'up' ? 'bottom-full mb-1.5' : 'top-full mt-1.5'
          }`}
        >
          {/* Search + Filter Header */}
          <div className="flex items-center gap-1.5 border-b border-zinc-100 p-2 dark:border-zinc-800">
            <div className="relative min-w-0 flex-1">
              <Search className="pointer-events-none absolute left-2 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && trimmedQuery) {
                    e.preventDefault();
                    onChange({ customFont: trimmedQuery });
                    setOpen(false);
                  }
                }}
                placeholder={t.searchLocalFontsPlaceholder}
                className="w-full rounded-md border border-zinc-200 bg-zinc-50 py-1.5 pl-7 pr-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-500 focus:bg-white focus:outline-none dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-100"
              />
            </div>

            {/* All / Mono filter toggle */}
            <div className="flex shrink-0 rounded-md border border-zinc-200 bg-zinc-50 p-0.5 text-[11px] dark:border-zinc-800 dark:bg-zinc-950">
              <button
                type="button"
                onClick={() => setMonoOnly(false)}
                className={`rounded px-2 py-1 font-medium transition-colors ${
                  !monoOnly
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.fontFilterAll}
              </button>
              <button
                type="button"
                onClick={() => setMonoOnly(true)}
                className={`rounded px-2 py-1 font-medium transition-colors ${
                  monoOnly
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                    : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {t.fontFilterMono}
              </button>
            </div>
          </div>

          {/* Scrollable Options */}
          <div className="max-h-56 overflow-y-auto p-1.5">
            {/* Custom typed font quick-apply */}
            {trimmedQuery && !exactMatchExists && (
              <button
                type="button"
                onClick={() => {
                  onChange({ customFont: trimmedQuery });
                  setOpen(false);
                }}
                className="mb-1 flex w-full items-center justify-between rounded-md bg-zinc-100 px-2.5 py-1.5 text-left text-xs font-medium text-zinc-900 hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
              >
                <span className="truncate">
                  {t.fontCustomApply} “{trimmedQuery}”
                </span>
                <span className="font-mono text-[10px] text-zinc-400">↵</span>
              </button>
            )}

            {/* Built-in Presets Group */}
            {filteredPresets.length > 0 && (
              <div className="mb-1.5">
                <div className="px-2 py-1 text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                  {t.fontGroupBuiltin}
                </div>
                {filteredPresets.map((fp) => {
                  const selected =
                    !customFont.trim() && fontPreset === fp.id;
                  return (
                    <button
                      key={fp.id}
                      type="button"
                      onClick={() => {
                        onChange({ fontPreset: fp.id, customFont: '' });
                        setOpen(false);
                      }}
                      className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                        selected
                          ? 'bg-zinc-100 font-medium text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50'
                          : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                      }`}
                    >
                      <span className="truncate">
                        {locale === 'zh-CN' ? fp.nameZh : fp.nameEn}
                      </span>
                      <div className="flex shrink-0 items-center gap-1.5">
                        {fp.id === 'mono' && (
                          <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] leading-none text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                            {t.fontTagMono}
                          </span>
                        )}
                        {selected && (
                          <Check className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100" />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Local OS Fonts Group */}
            <div className="border-t border-zinc-100 pt-1.5 dark:border-zinc-800">
              <div className="flex items-center justify-between px-2 py-1">
                <span className="text-[10px] font-medium tracking-wider text-zinc-400 uppercase dark:text-zinc-500">
                  {t.fontGroupLocal}
                  {localFonts.length > 0 && ` (${filteredLocal.length})`}
                </span>
                {localFonts.length > 0 && (
                  <button
                    type="button"
                    onClick={() => void handleLoadLocalFonts()}
                    disabled={loading}
                    title={t.detectLocalFonts}
                    className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200"
                  >
                    <RefreshCw
                      className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`}
                    />
                  </button>
                )}
              </div>

              {localFonts.length === 0 ? (
                <div className="px-1.5 py-1">
                  <button
                    type="button"
                    onClick={() => void handleLoadLocalFonts()}
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-1.5 rounded-md border border-dashed border-zinc-300 bg-zinc-50 py-2 text-xs font-medium text-zinc-700 transition-colors hover:border-zinc-500 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-900/60 dark:text-zinc-300 dark:hover:border-zinc-500"
                  >
                    {loading ? t.detectingFonts : t.detectLocalFonts}
                  </button>
                  {notice && (
                    <p className="mt-1.5 px-1 text-[11px] text-amber-600 dark:text-amber-400">
                      {notice}
                    </p>
                  )}
                </div>
              ) : (
                <div className="space-y-0.5">
                  {filteredLocal.map((entry) => {
                    const selected = customFont.trim() === entry.family;
                    return (
                      <button
                        key={entry.family}
                        type="button"
                        onClick={() => {
                          onChange({ customFont: entry.family });
                          setOpen(false);
                        }}
                        className={`flex w-full items-center justify-between gap-2 rounded-md px-2.5 py-1.5 text-left text-xs transition-colors ${
                          selected
                            ? 'bg-zinc-100 font-medium text-zinc-950 dark:bg-zinc-800 dark:text-zinc-50'
                            : 'text-zinc-700 hover:bg-zinc-100/80 dark:text-zinc-300 dark:hover:bg-zinc-800/70'
                        }`}
                      >
                        <span className="truncate">{entry.family}</span>
                        <div className="flex shrink-0 items-center gap-1.5">
                          {entry.isMono && (
                            <span className="rounded border border-zinc-200 bg-zinc-50 px-1.5 py-0.5 font-mono text-[10px] leading-none text-zinc-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400">
                              {t.fontTagMono}
                            </span>
                          )}
                          {selected && (
                            <Check className="h-3.5 w-3.5 text-zinc-900 dark:text-zinc-100" />
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
