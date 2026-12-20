import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil } from 'lucide-react';
import { useRef, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { LinkItem, ListDensity } from '../types';
import { LinkIcon } from './LinkIcon';

interface LinkRowProps {
  link: LinkItem;
  categoryId: string;
  density: ListDensity;
  openInNewTab: boolean;
  onEdit: () => void;
  isOverlay?: boolean;
}

export function LinkRow({
  link,
  categoryId,
  density,
  openInNewTab,
  onEdit,
  isOverlay = false,
}: LinkRowProps) {
  const { t } = useI18n();
  const titleRef = useRef<HTMLSpanElement>(null);
  const [showFullTooltip, setShowFullTooltip] = useState(false);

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
      categoryId,
      link,
    },
    disabled: isOverlay,
  });

  const style: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const handleMouseEnter = () => {
    const el = titleRef.current;
    if (el && el.scrollWidth > el.clientWidth + 1) {
      setShowFullTooltip(true);
    }
  };

  const handleMouseLeave = () => {
    setShowFullTooltip(false);
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`group/row relative flex shrink-0 items-center rounded-md px-2 transition-[height,background-color] duration-200 ease-out ${
        density === 'compact'
          ? 'h-8'
          : density === 'relaxed'
            ? 'h-11'
            : 'h-9'
      } ${
        isDragging
          ? 'opacity-35'
          : isOverlay
            ? 'border border-zinc-300 bg-white shadow-md dark:border-zinc-700 dark:bg-zinc-900'
            : 'hover:bg-zinc-100/90 dark:hover:bg-zinc-800/70'
      }`}
    >
      <a
        href={link.url}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
        className="flex min-w-0 flex-1 items-center gap-2.5 focus:outline-none group-hover/row:pr-7"
        draggable={false}
      >
        <LinkIcon icon={link.icon} title={link.title} url={link.url} />
        <span
          ref={titleRef}
          className="min-w-0 flex-1 truncate text-[13px] font-medium leading-none text-zinc-700 transition-colors group-hover/row:text-zinc-950 dark:text-zinc-300 dark:group-hover/row:text-zinc-50"
        >
          {link.title}
        </span>
      </a>

      {/* Instant full-title popover only when truncated */}
      {!isOverlay && !isDragging && showFullTooltip && (
        <div className="pointer-events-none absolute -top-1.5 left-2 z-40 max-w-[320px] -translate-y-full rounded-md border border-zinc-200 bg-zinc-900 px-2.5 py-1 text-xs font-medium leading-snug text-zinc-50 shadow-md dark:border-zinc-700 dark:bg-zinc-100 dark:text-zinc-950">
          {link.title}
        </div>
      )}

      {!isOverlay && (
        <button
          type="button"
          aria-label={t.editLink}
          title={t.editLink}
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEdit();
          }}
          className="absolute right-1 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded text-zinc-400 opacity-0 transition-opacity hover:bg-zinc-200/80 hover:text-zinc-900 focus:opacity-100 group-hover/row:opacity-100 dark:text-zinc-500 dark:hover:bg-zinc-700 dark:hover:text-zinc-100"
        >
          <Pencil className="h-3 w-3" />
        </button>
      )}
    </div>
  );
}
