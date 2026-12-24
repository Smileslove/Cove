import { Search, type LucideIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import {
  LUCIDE_ICON_LIST,
  LUCIDE_ICON_MAP,
  MONOGRAM_COLORS,
} from '../constants/icons';
import {
  KUBAI_ICON_LIST,
  KUBAI_ICON_MAP,
  KUBAI_ICON_PREFIX,
} from '../constants/kubaiIcons';
import { useI18n } from '../i18n/useI18n';
import { ColorPaletteRow } from './ColorPaletteRow';

const DEFAULT_KUBAI_COLOR = MONOGRAM_COLORS[1]; // #3b82f6

export function parseNamedIconToken(raw?: string): {
  pack: 'kubai' | 'lucide';
  name: string;
  color?: string;
} | null {
  if (!raw) return null;
  const hashIdx = raw.indexOf('#');
  const base = hashIdx >= 0 ? raw.slice(0, hashIdx) : raw;
  const color = hashIdx >= 0 ? raw.slice(hashIdx) : undefined;

  if (base.startsWith(KUBAI_ICON_PREFIX)) {
    const name = base.slice(KUBAI_ICON_PREFIX.length);
    if (!KUBAI_ICON_MAP[name]) return null;
    return { pack: 'kubai', name, color };
  }

  return { pack: 'lucide', name: base, color };
}

function buildNamedIconToken(
  pack: 'kubai' | 'lucide',
  name: string,
  color?: string
): string {
  const prefix = pack === 'kubai' ? KUBAI_ICON_PREFIX : '';
  return `${prefix}${name}${color ?? ''}`;
}

interface NamedIconProps {
  name?: string;
  fallback?: LucideIcon;
  size?: number;
  className?: string;
  trigger?: 'hover' | 'parent' | 'auto' | 'none';
}

export function NamedIcon({
  name,
  fallback: Fallback,
  size = 15,
  className = '',
  trigger = 'parent',
}: NamedIconProps) {
  const parsed = parseNamedIconToken(name);
  if (parsed?.pack === 'kubai') {
    const KubaiComp = KUBAI_ICON_MAP[parsed.name];
    return (
      <KubaiComp
        size={size + 2}
        color={parsed.color}
        trigger={trigger}
        className={`shrink-0 ${className}`}
      />
    );
  }

  const LucideComp =
    (parsed?.name && LUCIDE_ICON_MAP[parsed.name]) || Fallback;
  if (!LucideComp) return null;

  return (
    <LucideComp
      style={{
        width: size,
        height: size,
        ...(parsed?.color ? { color: parsed.color } : {}),
      }}
      className={`shrink-0 ${className}`}
      strokeWidth={1.85}
    />
  );
}

interface NamedIconPickerProps {
  value: string;
  onChange: (next: string) => void;
}

export function NamedIconPicker({ value, onChange }: NamedIconPickerProps) {
  const { t } = useI18n();
  const parsedValue = parseNamedIconToken(value);

  const [pack, setPack] = useState<'kubai' | 'lucide'>(() =>
    !value || parsedValue?.pack === 'kubai' ? 'kubai' : 'lucide'
  );
  const [activeColor, setActiveColor] = useState<string | undefined>(() => {
    if (parsedValue?.color) return parsedValue.color;
    return !value || parsedValue?.pack === 'kubai'
      ? DEFAULT_KUBAI_COLOR
      : undefined;
  });
  const [search, setSearch] = useState('');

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

  const handleSelectColor = (nextColor?: string) => {
    setActiveColor(nextColor);
    if (parsedValue && parsedValue.pack === pack) {
      onChange(buildNamedIconToken(pack, parsedValue.name, nextColor));
    }
  };

  const handleSwitchPack = (nextPack: 'kubai' | 'lucide') => {
    setPack(nextPack);
    if (nextPack === 'kubai' && !activeColor) {
      setActiveColor(DEFAULT_KUBAI_COLOR);
    }
  };

  return (
    <div className="space-y-2 rounded-lg border border-zinc-200 bg-zinc-50/70 p-2.5 dark:border-zinc-800 dark:bg-zinc-950/50">
      <div className="flex items-center gap-2">
        <div className="inline-flex shrink-0 rounded-md border border-zinc-200/80 bg-zinc-100 p-0.5 dark:border-zinc-800 dark:bg-zinc-900">
          <button
            type="button"
            onClick={() => handleSwitchPack('kubai')}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              pack === 'kubai'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {t.iconTabKubai}
          </button>
          <button
            type="button"
            onClick={() => handleSwitchPack('lucide')}
            className={`rounded px-2 py-0.5 text-[11px] font-medium transition-colors ${
              pack === 'lucide'
                ? 'bg-white text-zinc-950 shadow-xs dark:bg-zinc-800 dark:text-zinc-50'
                : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            {t.iconTabLucide}
          </button>
        </div>

        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-2 top-1/2 h-3 w-3 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t.iconSearchPlaceholder}
            className="h-7 w-full rounded-md border border-zinc-200 bg-white pl-7 pr-2 text-[11px] text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-zinc-500"
          />
        </div>
      </div>

      {/* Always-visible Palette Row: pick color first to preview all icons live */}
      <ColorPaletteRow value={activeColor} onChange={handleSelectColor} />

      <div className="grid h-36 content-start grid-cols-8 gap-1 overflow-y-auto pr-0.5">
        {pack === 'kubai' ? (
          filteredKubai.length > 0 ? (
            filteredKubai.map((entry) => {
              const Comp = entry.component;
              const selected =
                parsedValue?.pack === 'kubai' &&
                parsedValue.name === entry.name;
              return (
                <button
                  key={entry.name}
                  type="button"
                  title={entry.label}
                  onClick={() =>
                    onChange(
                      selected
                        ? ''
                        : buildNamedIconToken('kubai', entry.name, activeColor)
                    )
                  }
                  className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${
                    selected
                      ? 'border-zinc-900 bg-zinc-100 text-zinc-950 dark:border-zinc-300 dark:bg-zinc-800 dark:text-white'
                      : 'border-transparent bg-white text-zinc-700 hover:border-zinc-200 hover:text-zinc-950 dark:bg-zinc-900/70 dark:text-zinc-200 dark:hover:border-zinc-700 dark:hover:text-white'
                  }`}
                >
                  <Comp size={18} color={activeColor} trigger="parent" />
                </button>
              );
            })
          ) : (
            <p className="col-span-8 flex h-32 items-center justify-center text-xs text-zinc-400">
              {t.noIconsFound}
            </p>
          )
        ) : filteredLucide.length > 0 ? (
          filteredLucide.map((entry) => {
            const Comp = entry.component;
            const selected =
              parsedValue?.pack === 'lucide' && parsedValue.name === entry.name;
            return (
              <button
                key={entry.name}
                type="button"
                title={entry.label}
                onClick={() =>
                  onChange(
                    selected
                      ? ''
                      : buildNamedIconToken('lucide', entry.name, activeColor)
                  )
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
          })
        ) : (
          <p className="col-span-8 flex h-32 items-center justify-center text-xs text-zinc-400">
            {t.noIconsFound}
          </p>
        )}
      </div>
    </div>
  );
}
