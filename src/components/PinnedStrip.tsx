import { Pencil, Plus } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { LinkItem } from '../types';
import { LinkIcon } from './LinkIcon';

interface PinnedStripProps {
  items: LinkItem[];
  openInNewTab: boolean;
  hasWallpaper: boolean;
  onAdd: () => void;
  onEdit: (link: LinkItem) => void;
}

export function PinnedStrip({
  items,
  openInNewTab,
  hasWallpaper,
  onAdd,
  onEdit,
}: PinnedStripProps) {
  const { t } = useI18n();

  if (items.length === 0) return null;

  return (
    <div className="group/pinned flex flex-wrap items-center justify-center gap-2.5">
      {items.map((link) => (
        <div
          key={link.id}
          className={`group/chip relative flex items-center rounded-2xl transition-all duration-200 hover:-translate-y-0.5 ${
            hasWallpaper
              ? 'border border-white/22 bg-white/18 text-white shadow-[0_4px_16px_rgba(0,0,0,0.16)] backdrop-blur-xl hover:bg-white/28 dark:border-white/15 dark:bg-slate-900/55 dark:hover:bg-slate-900/75'
              : 'cove-dock-tile text-slate-700 hover:text-slate-950 dark:text-slate-200 dark:hover:text-white'
          }`}
        >
          <a
            href={link.url}
            target={openInNewTab ? '_blank' : undefined}
            rel={openInNewTab ? 'noopener noreferrer' : undefined}
            title={`${link.title}\n${link.url}`}
            className="flex items-center gap-2.5 py-2 pl-2.5 pr-4 text-[13px] font-medium focus:outline-none group-hover/chip:pr-7"
          >
            <LinkIcon icon={link.icon} title={link.title} url={link.url} size="sm" />
            <span className="max-w-[140px] truncate">{link.title}</span>
          </a>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onEdit(link);
            }}
            title={t.editPinned}
            aria-label={t.editPinned}
            className="absolute right-1.5 flex h-5 w-5 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-slate-900/10 hover:text-slate-700 group-hover/chip:opacity-100 dark:text-slate-400 dark:hover:bg-white/15 dark:hover:text-white"
          >
            <Pencil className="h-3 w-3" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={onAdd}
        title={t.addPinned}
        aria-label={t.addPinned}
        className={`flex h-9 w-9 items-center justify-center rounded-2xl border border-dashed opacity-0 transition-all focus:opacity-100 group-hover/pinned:opacity-100 ${
          hasWallpaper
            ? 'border-white/30 bg-black/20 text-white/80 hover:bg-black/35 hover:text-white'
            : 'border-slate-300/80 bg-white/50 text-slate-400 hover:border-slate-400 hover:text-slate-700 dark:border-white/15 dark:bg-white/[0.03] dark:text-slate-500 dark:hover:border-white/30 dark:hover:text-slate-200'
        }`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
