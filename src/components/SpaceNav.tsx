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
    <nav aria-label="Spaces" className={`flex justify-center ${extraClass}`}>
      <div
        className={`inline-flex max-w-full items-center gap-0.5 overflow-x-auto rounded-lg border p-0.5 transition-colors ${
          hasWallpaper
            ? 'border-white/18 bg-black/35 backdrop-blur-xl'
            : 'border-zinc-200/90 bg-zinc-100/85 dark:border-zinc-800 dark:bg-zinc-900/90'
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
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-xs font-medium whitespace-nowrap transition-all ${
                  active
                    ? hasWallpaper
                      ? 'bg-white text-zinc-950 group-hover/item:pr-6'
                      : 'bg-white text-zinc-950 shadow-[0_1px_2px_rgba(0,0,0,0.06)] group-hover/item:pr-6 dark:bg-zinc-800 dark:text-zinc-50 dark:shadow-none'
                    : hasWallpaper
                      ? 'text-white/75 hover:bg-white/10 hover:text-white'
                      : 'text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100'
                }`}
              >
                {IconComp && (
                  <IconComp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.8} />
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
                  className="absolute right-1 flex h-4 w-4 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:text-zinc-900 group-hover/item:opacity-100 dark:hover:text-zinc-100"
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
          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md transition-colors ${
            hasWallpaper
              ? 'text-white/65 hover:bg-white/12 hover:text-white'
              : 'text-zinc-400 hover:bg-zinc-200/70 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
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

  return (
    <>
      {renderCenterBar('md:hidden')}

      <aside
        aria-label="Spaces"
        className="fixed left-4 top-1/2 z-20 hidden -translate-y-1/2 md:block"
      >
        <div
          className={`flex flex-col items-center gap-1 rounded-lg border p-1 transition-colors ${
            hasWallpaper
              ? 'border-white/18 bg-black/40 backdrop-blur-xl'
              : 'border-zinc-200 bg-white dark:border-zinc-800 dark:bg-[#111113]'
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
                  className={`flex w-12 flex-col items-center justify-center gap-1 rounded-md px-1.5 py-2 text-[11px] font-medium transition-colors ${
                    active
                      ? hasWallpaper
                        ? 'bg-white text-zinc-950'
                        : 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-950'
                      : hasWallpaper
                        ? 'text-white/75 hover:bg-white/10 hover:text-white'
                        : 'text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
                  }`}
                >
                  <IconComp className="h-3.5 w-3.5 shrink-0" strokeWidth={1.85} />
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
                    className="absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-500 opacity-0 transition-opacity hover:text-zinc-900 group-hover/rail:opacity-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300"
                  >
                    <Pencil className="h-2.5 w-2.5" />
                  </button>
                )}
              </div>
            );
          })}

          <div
            className={`my-0.5 h-px w-8 ${
              hasWallpaper
                ? 'bg-white/15'
                : 'bg-zinc-200 dark:bg-zinc-800'
            }`}
          />

          <button
            type="button"
            onClick={onAdd}
            title={t.addSpace}
            aria-label={t.addSpace}
            className={`flex h-8 w-12 items-center justify-center rounded-md transition-colors ${
              hasWallpaper
                ? 'text-white/65 hover:bg-white/10 hover:text-white'
                : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-800 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
            }`}
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </aside>
    </>
  );
}
