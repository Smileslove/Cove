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
    <div className="group/pinned flex flex-wrap items-center justify-center gap-2">
      {items.map((link) => (
        <div
          key={link.id}
          className={`group/chip relative flex items-center rounded-md border transition-colors duration-150 ${
            hasWallpaper
              ? 'border-white/20 bg-black/30 text-white backdrop-blur-xl hover:border-white/40 hover:bg-black/45'
              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white'
          }`}
        >
          <a
            href={link.url}
            target={openInNewTab ? '_blank' : undefined}
            rel={openInNewTab ? 'noopener noreferrer' : undefined}
            title={`${link.title}\n${link.url}`}
            className="flex items-center gap-2 py-1.5 pl-2 pr-3 text-xs font-medium focus:outline-none group-hover/chip:pr-6"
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
            className="absolute right-1 flex h-5 w-5 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:bg-zinc-100 hover:text-zinc-800 group-hover/chip:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <Pencil className="h-2.5 w-2.5" />
          </button>
        </div>
      ))}

      <button
        type="button"
        onClick={onAdd}
        title={t.addPinned}
        aria-label={t.addPinned}
        className={`flex h-8 w-8 items-center justify-center rounded-md border border-dashed opacity-0 transition-all focus:opacity-100 group-hover/pinned:opacity-100 ${
          hasWallpaper
            ? 'border-white/25 bg-black/25 text-white/75 hover:border-white/50 hover:text-white'
            : 'border-zinc-300 bg-transparent text-zinc-400 hover:border-zinc-500 hover:text-zinc-800 dark:border-zinc-700 dark:text-zinc-500 dark:hover:border-zinc-500 dark:hover:text-zinc-200'
        }`}
      >
        <Plus className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
