import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  BRAND_ICON_LIST,
  LUCIDE_ICON_LIST,
  MONOGRAM_COLORS,
} from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { IconSpec } from '../types';

interface IconPickerProps {
  value: IconSpec;
  onChange: (next: IconSpec) => void;
}

type TabKey = IconSpec['type'];

export function IconPicker({ value, onChange }: IconPickerProps) {
  const { t } = useI18n();
  const [tab, setTab] = useState<TabKey>(value.type);
  const [search, setSearch] = useState('');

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
    }
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/50">
      {/* Segmented Tab Bar */}
      <div className="grid grid-cols-4 gap-0.5 rounded-md border border-zinc-200/80 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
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

        {(tab === 'lucide' || tab === 'brand') && (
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

            {tab === 'lucide' && (
              <>
                <div className="grid max-h-36 grid-cols-8 gap-1 overflow-y-auto pr-0.5">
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
                            color:
                              value.type === 'lucide' ? value.color : undefined,
                          })
                        }
                        className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                          selected
                            ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                            : 'border-transparent bg-white text-zinc-600 hover:border-zinc-200 hover:text-zinc-950 dark:bg-zinc-900/70 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white'
                        }`}
                      >
                        <Comp className="h-3.5 w-3.5" strokeWidth={1.85} />
                      </button>
                    );
                  })}
                  {filteredLucide.length === 0 && (
                    <p className="col-span-8 py-4 text-center text-xs text-zinc-400">
                      {t.noIconsFound}
                    </p>
                  )}
                </div>

                {value.type === 'lucide' && (
                  <div className="flex items-center gap-1.5 pt-0.5">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ type: 'lucide', name: value.name })
                      }
                      className={`h-4 w-4 rounded-full border border-zinc-300 bg-zinc-200 dark:border-zinc-600 dark:bg-zinc-700 ${
                        !value.color
                          ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-950'
                          : ''
                      }`}
                      title="Default"
                    />
                    {MONOGRAM_COLORS.map((hex) => (
                      <button
                        key={hex}
                        type="button"
                        onClick={() =>
                          onChange({
                            type: 'lucide',
                            name: value.name,
                            color: hex,
                          })
                        }
                        className={`h-4 w-4 rounded-full transition-transform hover:scale-110 ${
                          value.color === hex
                            ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-950'
                            : ''
                        }`}
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                )}
              </>
            )}

            {tab === 'brand' && (
              <div className="grid max-h-40 grid-cols-8 gap-1 overflow-y-auto pr-0.5">
                {filteredBrands.map((brand) => {
                  const selected =
                    value.type === 'brand' && value.slug === brand.slug;
                  return (
                    <button
                      key={brand.slug}
                      type="button"
                      title={brand.title}
                      onClick={() =>
                        onChange({ type: 'brand', slug: brand.slug })
                      }
                      className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                        selected
                          ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-950'
                          : 'border-transparent bg-white text-zinc-700 hover:border-zinc-200 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-700'
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-3.5 w-3.5 fill-current"
                        aria-hidden="true"
                      >
                        <path d={brand.path} />
                      </svg>
                    </button>
                  );
                })}
                {filteredBrands.length === 0 && (
                  <p className="col-span-8 py-4 text-center text-xs text-zinc-400">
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
              <div className="flex flex-wrap gap-1.5">
                {MONOGRAM_COLORS.map((hex) => {
                  const selected =
                    value.type === 'monogram' && value.color === hex;
                  return (
                    <button
                      key={hex}
                      type="button"
                      onClick={() =>
                        onChange({
                          type: 'monogram',
                          text: value.type === 'monogram' ? value.text : '',
                          color: hex,
                        })
                      }
                      className={`h-5 w-5 rounded-full transition-transform hover:scale-110 ${
                        selected
                          ? 'ring-2 ring-zinc-900 ring-offset-1 dark:ring-zinc-100 dark:ring-offset-zinc-950'
                          : ''
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
