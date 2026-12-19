import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil, Pin, Plus } from 'lucide-react';
import { useRef, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { LinkItem, PinnedStyle } from '../types';
import { getPinnedDisplayTitle } from '../utils/linkTitle';
import { LinkIcon } from './LinkIcon';

export const PINNED_CONTAINER_ID = '__pinned__';

interface PinnedChipProps {
  link: LinkItem;
  pinnedStyle: PinnedStyle;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  onEdit: () => void;
  isOverlay?: boolean;
}

export function PinnedChip({
  link,
  pinnedStyle,
  openInNewTab,
  hasWallpaper,
  onEdit,
  isOverlay = false,
}: PinnedChipProps) {
  const { t } = useI18n();
  const labelRef = useRef<HTMLSpanElement>(null);
  const [showTooltip, setShowTooltip] = useState(false);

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

  const displayLabel = getPinnedDisplayTitle(link);
  const isIconOnly = pinnedStyle === 'icon';

  const handleMouseEnter = () => {
    if (isIconOnly) {
      setShowTooltip(true);
      return;
    }
    const el = labelRef.current;
    const isTruncated = Boolean(el && el.scrollWidth > el.clientWidth + 1);
    const isShortened = displayLabel !== link.title.trim();
    if (isTruncated || isShortened) {
      setShowTooltip(true);
    }
  };

  const handleMouseLeave = () => {
    setShowTooltip(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group/chip relative flex items-center rounded-[var(--cove-radius-ctrl)] border transition-colors duration-150 ${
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
        draggable={false}
        aria-label={link.title}
        className={
          isIconOnly
            ? 'flex h-9 w-9 items-center justify-center focus:outline-none'
            : 'flex items-center gap-2 py-1.5 pl-2 pr-3 text-xs font-medium focus:outline-none group-hover/chip:pr-6'
        }
      >
        <LinkIcon
          icon={link.icon}
          title={link.title}
          url={link.url}
          size={isIconOnly ? 'md' : 'sm'}
        />
        {!isIconOnly && (
          <span ref={labelRef} className="max-w-[104px] truncate">
            {displayLabel}
          </span>
        )}
      </a>

      {/* Instant full-title popover */}
      {!isOverlay && !isDragging && showTooltip && (
        <div className="pointer-events-none absolute -top-2 left-1/2 z-40 max-w-[280px] -translate-x-1/2 -translate-y-full truncate rounded-md border border-zinc-200 bg-zinc-900 px-2.5 py-1 text-xs font-medium text-zinc-50 shadow-md dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-950">
          {link.title}
        </div>
      )}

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
          className={
            isIconOnly
              ? 'absolute -right-1.5 -top-1.5 flex h-4 w-4 items-center justify-center rounded border border-zinc-200 bg-white text-zinc-500 opacity-0 shadow-xs transition-opacity hover:text-zinc-900 group-hover/chip:opacity-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300'
              : 'absolute right-1 flex h-5 w-5 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:bg-zinc-100 hover:text-zinc-800 group-hover/chip:opacity-100 dark:hover:bg-zinc-800 dark:hover:text-zinc-100'
          }
        >
          <Pencil className="h-2.5 w-2.5" />
        </button>
      )}
    </div>
  );
}

interface PinnedStripProps {
  items: LinkItem[];
  pinnedStyle: PinnedStyle;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  isDraggingLink: boolean;
  onAdd: () => void;
  onEdit: (link: LinkItem) => void;
}

export function PinnedStrip({
  items,
  pinnedStyle,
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
            pinnedStyle={pinnedStyle}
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
          className={`flex items-center justify-center rounded-md border border-dashed opacity-0 transition-all focus:opacity-100 group-hover/pinned:opacity-100 ${
            pinnedStyle === 'icon' ? 'h-9 w-9' : 'h-8 w-8'
          } ${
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
