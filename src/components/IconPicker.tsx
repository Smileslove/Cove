import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BRAND_ICON_LIST,
  LUCIDE_ICON_LIST,
  MONOGRAM_COLORS,
} from '../constants/icons';
import { KUBAI_ICON_LIST } from '../constants/kubaiIcons';
import { useI18n } from '../i18n/useI18n';
import type { IconSpec } from '../types';
import { ColorPaletteRow } from './ColorPaletteRow';

function isVeryDarkHex(hex: string): boolean {
  const clean = hex.replace('#', '');
  if (clean.length !== 6) return false;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b < 45;
}

interface IconPickerProps {
  value: IconSpec;
  onChange: (next: IconSpec) => void;
}

type TabKey = IconSpec['type'];

const DEFAULT_KUBAI_COLOR = MONOGRAM_COLORS[1]; // #3b82f6

export function IconPicker({ value, onChange }: IconPickerProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabKey>(value.type);
  const [search, setSearch] = useState('');
  const [activeColor, setActiveColor] = useState<string | undefined>(() => {
    if (value.type === 'kubai') return value.color ?? DEFAULT_KUBAI_COLOR;
    if (value.type === 'lucide') return value.color;
    if (value.type === 'brand') return value.color;
    return DEFAULT_KUBAI_COLOR;
  });

  const filteredKubai = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return KUBAI_ICON_LIST;
    return KUBAI_ICON_LIST.filter((item) => item.keywords.includes(q));
  }, [search]);

  const filteredLucide = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return LUCIDE_ICON_LIST;
    return LUCIDE_ICON_LIST.filter((item) => item.keywords.includes(q));
  }, [search]);

  const filteredBrands = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return BRAND_ICON_LIST;
    return BRAND_ICON_LIST.filter(
      (b) =>
        b.title.toLowerCase().includes(q) || b.slug.toLowerCase().includes(q)
    );
  }, [search]);

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'auto', label: t.iconTabAuto },
    { key: 'brand', label: t.iconTabBrand },
    { key: 'kubai', label: t.iconTabKubai },
    { key: 'lucide', label: t.iconTabLucide },
    { key: 'monogram', label: t.iconTabMonogram },
  ];

  const selectTab = (nextTab: TabKey) => {
    setTab(nextTab);
    setSearch('');
    if (nextTab === 'auto') {
      onChange({ type: 'auto' });
    } else if (nextTab === 'monogram' && value.type !== 'monogram') {
      onChange({ type: 'monogram', text: '', color: MONOGRAM_COLORS[0] });
    } else if (nextTab === 'kubai' && !activeColor) {
      setActiveColor(DEFAULT_KUBAI_COLOR);
    } else if (nextTab === 'brand') {
      setActiveColor(value.type === 'brand' ? value.color : undefined);
    }
  };

  const handleSelectColor = (nextColor?: string) => {
    setActiveColor(nextColor);
    if (tab === 'kubai' && value.type === 'kubai') {
      onChange({ type: 'kubai', name: value.name, color: nextColor });
    } else if (tab === 'lucide' && value.type === 'lucide') {
      onChange({ type: 'lucide', name: value.name, color: nextColor });
    } else if (tab === 'brand' && value.type === 'brand') {
      onChange({ type: 'brand', slug: value.slug, color: nextColor });
    }
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/50">
      {/* Segmented Tab Bar */}
      <div className="grid grid-cols-5 gap-0.5 rounded-md border border-zinc-200/80 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              className={`rounded px-1.5 py-1 text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] dark:bg-zinc-800 dark:text-zinc-50 dark:shadow-none'
                  : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-2.5">
        {tab === 'auto' && (
          <p className="px-0.5 text-[11px] leading-relaxed text-zinc-500 dark:text-zinc-400">
            {t.iconAutoHint}
          </p>
        )}

        {(tab === 'kubai' || tab === 'lucide' || tab === 'brand') && (
          <div className="space-y-2">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.iconSearchPlaceholder}
                className="w-full rounded-md border border-zinc-200 bg-white py-1.5 pl-8 pr-2.5 text-xs text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>

            {/* Always-visible Palette Row for Brand, Kubai & Lucide: pick color first to preview all icons live */}
            <ColorPaletteRow value={activeColor} onChange={handleSelectColor} />

            {tab === 'kubai' && (
              <div className="grid h-36 content-start grid-cols-8 gap-1 overflow-y-auto pr-0.5">
                {filteredKubai.map((entry) => {
                  const Comp = entry.component;
                  const selected =
                    value.type === 'kubai' && value.name === entry.name;
                  return (
                    <button
                      key={entry.name}
                      type="button"
                      title={entry.label}
                      onClick={() =>
                        onChange({
                          type: 'kubai',
                          name: entry.name,
                          color: activeColor,
                        })
                      }
                      className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                        selected
                          ? 'border-zinc-900 bg-zinc-100 text-zinc-950 dark:border-zinc-300 dark:bg-zinc-800 dark:text-white'
                          : 'border-transparent bg-white text-zinc-700 hover:border-zinc-200 hover:text-zinc-950 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white'
                      }`}
                    >
                      <Comp
                        size={18}
                        color={activeColor}
                        trigger="parent"
                      />
                    </button>
                  );
                })}
                {filteredKubai.length === 0 && (
                  <p className="col-span-8 flex h-32 items-center justify-center text-xs text-zinc-400">
                    {t.noIconsFound}
                  </p>
                )}
              </div>
            )}

            {tab === 'lucide' && (
              <div className="grid h-36 content-start grid-cols-8 gap-1 overflow-y-auto pr-0.5">
                {filteredLucide.map((entry) => {
                  const Comp = entry.component;
                  const selected =
                    value.type === 'lucide' && value.name === entry.name;
                  return (
                    <button
                      key={entry.name}
                      type="button"
                      title={entry.label}
                      onClick={() =>
                        onChange({
                          type: 'lucide',
                          name: entry.name,
                          color: activeColor,
                        })
                      }
                      className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                        selected
                          ? 'border-zinc-900 bg-zinc-100 text-zinc-950 dark:border-zinc-300 dark:bg-zinc-800 dark:text-white'
                          : 'border-transparent bg-white text-zinc-600 hover:border-zinc-200 hover:text-zinc-950 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white'
                      }`}
                    >
                      <Comp
                        className="h-3.5 w-3.5"
                        style={activeColor ? { color: activeColor } : undefined}
                        strokeWidth={1.85}
                      />
                    </button>
                  );
                })}
                {filteredLucide.length === 0 && (
                  <p className="col-span-8 flex h-32 items-center justify-center text-xs text-zinc-400">
                    {t.noIconsFound}
                  </p>
                )}
              </div>
            )}

            {tab === 'brand' && (
              <div className="grid h-36 content-start grid-cols-8 gap-1 overflow-y-auto pr-0.5">
                {filteredBrands.map((brand) => {
                  const selected =
                    value.type === 'brand' && value.slug === brand.slug;
                  const darkBrand = isVeryDarkHex(brand.hex);
                  const brandColor =
                    activeColor ?? (darkBrand ? undefined : `#${brand.hex}`);
                  return (
                    <button
                      key={brand.slug}
                      type="button"
                      title={brand.title}
                      onClick={() =>
                        onChange({
                          type: 'brand',
                          slug: brand.slug,
                          color: activeColor,
                        })
                      }
                      className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                        selected
                          ? 'border-zinc-900 bg-zinc-100 text-zinc-950 dark:border-zinc-300 dark:bg-zinc-800 dark:text-white'
                          : 'border-transparent bg-white text-zinc-800 hover:border-zinc-200 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-700'
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5 fill-current"
                        style={brandColor ? { color: brandColor } : undefined}
                        aria-hidden="true"
                      >
                        <path d={brand.path} />
                      </svg>
                    </button>
                  );
                })}
                {filteredBrands.length === 0 && (
                  <p className="col-span-8 flex h-32 items-center justify-center text-xs text-zinc-400">
                    {t.noIconsFound}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'monogram' && (
          <div className="space-y-2.5">
            <div>
              <label className="mb-1 block text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.iconMonogramLabel}
              </label>
              <input
                type="text"
                maxLength={2}
                value={value.type === 'monogram' ? value.text ?? '' : ''}
                onChange={(e) =>
                  onChange({
                    type: 'monogram',
                    text: e.target.value,
                    color:
                      value.type === 'monogram'
                        ? value.color
                        : MONOGRAM_COLORS[0],
                  })
                }
                placeholder={t.iconMonogramPlaceholder}
                className="w-full rounded-md border border-zinc-200 bg-white px-2.5 py-1.5 text-xs text-zinc-900 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-[11px] text-zinc-500 dark:text-zinc-400">
                {t.iconColorLabel}
              </span>
              <ColorPaletteRow
                size="md"
                allowDefault={false}
                value={
                  value.type === 'monogram'
                    ? value.color ?? MONOGRAM_COLORS[0]
                    : MONOGRAM_COLORS[0]
                }
                onChange={(hex) =>
                  onChange({
                    type: 'monogram',
                    text: value.type === 'monogram' ? value.text : '',
                    color: hex ?? MONOGRAM_COLORS[0],
                  })
                }
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
