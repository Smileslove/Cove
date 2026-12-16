import { Folder, Pencil, Plus } from 'lucide-react';
import { LUCIDE_ICON_MAP } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { Space, SpaceNavPosition } from '../types';

interface SpaceNavProps {
  spaces: Space[];
  activeSpaceId: string;
  position: SpaceNavPosition;
  hasWallpaper: boolean;
  onSelect: (spaceId: string) => void;
  onAdd: () => void;
  onEdit: (space: Space) => void;
}

export function SpaceNav({
  spaces,
  activeSpaceId,
  position,
  hasWallpaper,
  onSelect,
  onAdd,
  onEdit,
}: SpaceNavProps) {
  const { t } = useI18n();

  const renderCenterBar = (extraClass = '') => (
    <nav
      aria-label="Spaces"
      className={`flex justify-center ${extraClass}`}
    >
      <div
        className={`group/nav inline-flex max-w-full items-center gap-1 overflow-x-auto rounded-full border p-1 transition-all ${
          hasWallpaper
            ? 'border-white/20 bg-black/25 backdrop-blur-xl'
            : 'border-slate-200/80 bg-white/75 shadow-[0_2px_10px_rgba(15,23,42,0.03)] backdrop-blur-md dark:border-white/10 dark:bg-white/[0.04]'
        }`}
      >
        {spaces.map((sp) => {
          const active = sp.id === activeSpaceId;
          const IconComp = sp.icon ? LUCIDE_ICON_MAP[sp.icon] : undefined;
          return (
            <div key={sp.id} className="group/item relative flex items-center">
              <button
                type="button"
                onClick={() => onSelect(sp.id)}
                onDoubleClick={() => onEdit(sp)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? hasWallpaper
                      ? 'bg-white text-slate-900 shadow-xs group-hover/item:pr-7'
                      : 'bg-slate-900 text-white shadow-xs group-hover/item:pr-7 dark:bg-white dark:text-slate-950'
                    : hasWallpaper
                      ? 'text-white/80 hover:bg-white/12 hover:text-white'
                      : 'text-slate-600 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-white/8 dark:hover:text-white'
                }`}
              >
                {IconComp && (
                  <IconComp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.9} />
                )}
                <span>{sp.title}</span>
              </button>

              {active && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEdit(sp);
                  }}
                  title={t.editSpace}
                  aria-label={t.editSpace}
                  className={`absolute right-1.5 flex h-5 w-5 items-center justify-center rounded-full opacity-0 transition-opacity group-hover/item:opacity-100 ${
                    hasWallpaper
                      ? 'text-slate-500 hover:bg-slate-900/10 hover:text-slate-900'
                      : 'text-white/75 hover:bg-white/20 hover:text-white dark:text-slate-500 dark:hover:bg-slate-900/10 dark:hover:text-slate-900'
                  }`}
                >
                  <Pencil className="h-2.5 w-2.5" />
                </button>
              )}
            </div>
          );
        })}

        <button
          type="button"
          onClick={onAdd}
          title={t.addSpace}
          aria-label={t.addSpace}
          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-colors ${
            hasWallpaper
              ? 'text-white/70 hover:bg-white/15 hover:text-white'
              : 'text-slate-400 hover:bg-slate-900/6 hover:text-slate-800 dark:text-slate-500 dark:hover:bg-white/10 dark:hover:text-slate-100'
          }`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>
    </nav>
  );

  if (position === 'center') {
    return renderCenterBar();
  }

  // Left floating capsule rail on md+ viewports; gracefully falls back to centered bar on mobile
  return (
    <>
      {renderCenterBar('md:hidden')}

      <aside
        aria-label="Spaces"
        className="fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 md:block"
      >
        <div
          className={`flex flex-col items-center gap-1.5 rounded-2xl border p-1.5 transition-all ${
            hasWallpaper
              ? 'border-white/20 bg-black/35 shadow-[0_8px_28px_rgba(0,0,0,0.22)] backdrop-blur-xl'
              : 'border-slate-200/80 bg-white/80 shadow-[0_4px_20px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-white/10 dark:bg-slate-900/75 dark:shadow-none'
          }`}
        >
          {spaces.map((sp) => {
            const active = sp.id === activeSpaceId;
            const IconComp =
              (sp.icon && LUCIDE_ICON_MAP[sp.icon]) || Folder;

            return (
              <div key={sp.id} className="group/rail relative">
                <button
                  type="button"
                  onClick={() => onSelect(sp.id)}
                  onDoubleClick={() => onEdit(sp)}
                  title={sp.title}
                  className={`flex w-12 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[11px] font-medium transition-all ${
                    active
                      ? hasWallpaper
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'bg-slate-900 text-white shadow-xs dark:bg-white dark:text-slate-950'
                      : hasWallpaper
                        ? 'text-white/75 hover:bg-white/12 hover:text-white'
                        : 'text-slate-500 hover:bg-slate-900/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/8 dark:hover:text-white'
                  }`}
                >
                  <IconComp className="h-4 w-4 shrink-0" strokeWidth={1.85} />
                  <span className="max-w-full truncate leading-none">
                    {sp.title}
                  </span>
                </button>

                {active && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(sp);
                    }}
                    title={t.editSpace}
                    aria-label={t.editSpace}
                    className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 opacity-0 shadow-xs transition-opacity hover:text-indigo-600 group-hover/rail:opacity-100 dark:border-white/15 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          <div
            className={`my-0.5 h-px w-7 ${
              hasWallpaper
                ? 'bg-white/15'
                : 'bg-slate-200/80 dark:bg-white/10'
            }`}
          />

          <button
            type="button"
            onClick={onAdd}
            title={t.addSpace}
            aria-label={t.addSpace}
            className={`flex h-9 w-12 items-center justify-center rounded-xl transition-colors ${
              hasWallpaper
                ? 'text-white/70 hover:bg-white/12 hover:text-white'
                : 'text-slate-400 hover:bg-slate-900/5 hover:text-slate-800 dark:text-slate-500 dark:hover:bg-white/8 dark:hover:text-slate-100'
            }`}
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </aside>
    </>
  );
}
