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
    <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-white/10 dark:bg-white/[0.03]">
      {/* Tab Bar */}
      <div className="grid grid-cols-4 gap-1 rounded-lg bg-slate-200/60 p-1 dark:bg-white/[0.06]">
        {tabs.map((item) => {
          const active = tab === item.key;
          return (
            <button
              key={item.key}
              type="button"
              onClick={() => selectTab(item.key)}
              className={`rounded-md px-2 py-1.5 text-xs font-medium transition-all ${
                active
                  ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-white'
                  : 'text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div className="mt-3">
        {tab === 'auto' && (
          <p className="text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {t.iconAutoHint}
          </p>
        )}

        {(tab === 'lucide' || tab === 'brand') && (
          <div className="space-y-2.5">
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={t.iconSearchPlaceholder}
                className="w-full rounded-lg border border-slate-200 bg-white py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-400 focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </div>

            {tab === 'lucide' && (
              <>
                <div className="grid max-h-40 grid-cols-8 gap-1.5 overflow-y-auto pr-1">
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
                        className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                          selected
                            ? 'bg-indigo-500 text-white shadow-xs'
                            : 'bg-white text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/12'
                        }`}
                      >
                        <Comp className="h-4 w-4" strokeWidth={1.85} />
                      </button>
                    );
                  })}
                  {filteredLucide.length === 0 && (
                    <p className="col-span-8 py-4 text-center text-xs text-slate-400">
                      {t.noIconsFound}
                    </p>
                  )}
                </div>

                {/* Optional Accent Color for Lucide */}
                {value.type === 'lucide' && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onChange({ type: 'lucide', name: value.name })
                      }
                      className={`h-5 w-5 rounded-full border border-slate-300 bg-slate-200 dark:border-white/20 dark:bg-slate-700 ${
                        !value.color ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900' : ''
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
                        className={`h-5 w-5 rounded-full transition-transform hover:scale-110 ${
                          value.color === hex
                            ? 'ring-2 ring-indigo-500 ring-offset-1 dark:ring-offset-slate-900'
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
              <div className="grid max-h-44 grid-cols-8 gap-1.5 overflow-y-auto pr-1">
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
                      className={`flex h-8 w-8 items-center justify-center rounded-lg transition-all ${
                        selected
                          ? 'bg-indigo-500 text-white shadow-xs'
                          : 'bg-white text-slate-700 hover:bg-slate-100 dark:bg-white/[0.05] dark:text-slate-200 dark:hover:bg-white/12'
                      }`}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        className="h-4 w-4 fill-current"
                        aria-hidden="true"
                      >
                        <path d={brand.path} />
                      </svg>
                    </button>
                  );
                })}
                {filteredBrands.length === 0 && (
                  <p className="col-span-8 py-4 text-center text-xs text-slate-400">
                    {t.noIconsFound}
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {tab === 'monogram' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-slate-600 dark:text-slate-400">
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
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-400 focus:outline-none dark:border-white/10 dark:bg-slate-900/70 dark:text-slate-100"
              />
            </div>

            <div>
              <span className="mb-1.5 block text-xs text-slate-600 dark:text-slate-400">
                {t.iconColorLabel}
              </span>
              <div className="flex flex-wrap gap-2">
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
                      className={`h-6 w-6 rounded-full transition-transform hover:scale-110 ${
                        selected
                          ? 'ring-2 ring-indigo-500 ring-offset-2 dark:ring-offset-slate-900'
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
