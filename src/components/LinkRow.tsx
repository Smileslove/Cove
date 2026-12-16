import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil } from 'lucide-react';
import { useRef, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type { LinkItem } from '../types';
import { LinkIcon } from './LinkIcon';

interface LinkRowProps {
  link: LinkItem;
  categoryId: string;
  openInNewTab: boolean;
  onEdit: () => void;
  isOverlay?: boolean;
}

export function LinkRow({
  link,
  categoryId,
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
    transform: CSS.Transform.toString(transform),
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
      className={`group/row relative flex h-9 items-center rounded-xl px-2 transition-all duration-150 ${
        isDragging
          ? 'opacity-35'
          : isOverlay
            ? 'border border-indigo-400/40 bg-white/95 shadow-lg backdrop-blur-xl dark:bg-slate-900/95'
            : 'hover:bg-white/85 hover:shadow-[0_2px_8px_-2px_rgba(15,23,42,0.08)] dark:hover:bg-white/[0.08] dark:hover:shadow-none'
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
          className="min-w-0 flex-1 truncate text-[13.5px] font-medium leading-none text-slate-700 transition-colors group-hover/row:text-slate-950 dark:text-slate-200 dark:group-hover/row:text-white"
        >
          {link.title}
        </span>
      </a>

      {/* Instant full-title popover only when truncated */}
      {!isOverlay && !isDragging && showFullTooltip && (
        <div className="pointer-events-none absolute -top-2 left-2.5 z-40 max-w-[320px] -translate-y-full rounded-lg border border-slate-200/90 bg-white/95 px-2.5 py-1.5 text-xs font-medium leading-snug text-slate-800 shadow-lg backdrop-blur-md dark:border-white/15 dark:bg-slate-900/95 dark:text-slate-100">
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
          className="absolute right-1.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-slate-900/8 hover:text-slate-700 focus:opacity-100 group-hover/row:opacity-100 dark:text-slate-500 dark:hover:bg-white/12 dark:hover:text-slate-100"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
