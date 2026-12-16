import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Pin, Plus } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type { LinkItem } from '../types';
import { LinkIcon } from './LinkIcon';

export const PINNED_CONTAINER_ID = '__pinned__';

interface PinnedChipProps {
  link: LinkItem;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  onEdit: () => void;
  isOverlay?: boolean;
}

export function PinnedChip({
  link,
  openInNewTab,
  hasWallpaper,
  onEdit,
  isOverlay = false,
}: PinnedChipProps) {
  const { t } = useI18n();
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: link.id,
    data: {
      type: 'link',
      categoryId: PINNED_CONTAINER_ID,
      link,
    },
    disabled: isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group/chip relative flex items-center rounded-md border transition-colors duration-150 ${
        isDragging
          ? 'opacity-35'
          : isOverlay
            ? 'border-zinc-400 bg-white shadow-md dark:border-zinc-600 dark:bg-zinc-900'
            : hasWallpaper
              ? 'border-white/20 bg-black/30 text-white backdrop-blur-xl hover:border-white/40 hover:bg-black/45'
              : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-200 dark:hover:border-zinc-600 dark:hover:text-white'
      }`}
    >
      <a
        href={link.url}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
        title={`${link.title}\n${link.url}`}
        draggable={false}
        className="flex items-center gap-2 py-1.5 pl-2 pr-3 text-xs font-medium focus:outline-none group-hover/chip:pr-6"
      >
        <LinkIcon icon={link.icon} title={link.title} url={link.url} size="sm" />
        <span className="max-w-[140px] truncate">{link.title}</span>
      </a>

      {!isOverlay && (
        <button
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEdit();
          }}
          title={t.editPinned}
          aria-label={t.editPinned}
          className="absolute right-1 flex h-5 w-5 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:bg-zinc-100 hover:text-zinc-800 group-hover/chip:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
        >
          <Pencil className="h-2.5 w-2.5" />
        </button>
      )}
    </div>
  );
}

interface PinnedStripProps {
  items: LinkItem[];
  openInNewTab: boolean;
  hasWallpaper: boolean;
  isDraggingLink: boolean;
  onAdd: () => void;
  onEdit: (link: LinkItem) => void;
}

export function PinnedStrip({
  items,
  openInNewTab,
  hasWallpaper,
  isDraggingLink,
  onAdd,
  onEdit,
}: PinnedStripProps) {
  const { t } = useI18n();
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-${PINNED_CONTAINER_ID}`,
    data: {
      type: 'pinned-drop',
      categoryId: PINNED_CONTAINER_ID,
    },
  });

  if (items.length === 0 && !isDraggingLink) {
    return null;
  }

  return (
    <div
      ref={setNodeRef}
      className={`group/pinned mx-auto flex min-h-[38px] max-w-4xl flex-wrap items-center justify-center gap-2 rounded-lg px-3 py-1.5 transition-all ${
        isOver
          ? hasWallpaper
            ? 'border border-dashed border-white/60 bg-white/15 backdrop-blur-md'
            : 'border border-dashed border-zinc-900 bg-zinc-100/80 dark:border-zinc-400 dark:bg-zinc-800/60'
          : isDraggingLink
            ? hasWallpaper
              ? 'border border-dashed border-white/25 bg-black/20 backdrop-blur-md'
              : 'border border-dashed border-zinc-300 bg-zinc-50/70 dark:border-zinc-700 dark:bg-zinc-900/50'
            : 'border border-transparent'
      }`}
    >
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={horizontalListSortingStrategy}
      >
        {items.map((link) => (
          <PinnedChip
            key={link.id}
            link={link}
            openInNewTab={openInNewTab}
            hasWallpaper={hasWallpaper}
            onEdit={() => onEdit(link)}
          />
        ))}
      </SortableContext>

      {items.length === 0 && isDraggingLink && (
        <span
          className={`inline-flex items-center gap-1.5 text-xs font-medium ${
            hasWallpaper
              ? 'text-white/80'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          <Pin className="h-3.5 w-3.5" />
          {t.dropToPin}
        </span>
      )}

      {items.length > 0 && !isDraggingLink && (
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
      )}
    </div>
  );
}
