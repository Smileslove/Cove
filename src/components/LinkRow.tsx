import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Pencil } from 'lucide-react';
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

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className={`group/row relative flex items-center gap-2.5 rounded-xl px-2.5 py-2 transition-colors ${
        isDragging
          ? 'opacity-35'
          : isOverlay
            ? 'border border-indigo-400/40 bg-white/95 shadow-lg backdrop-blur-xl dark:bg-slate-900/95'
            : 'hover:bg-slate-900/[0.045] dark:hover:bg-white/[0.07]'
      }`}
    >
      <a
        href={link.url}
        target={openInNewTab ? '_blank' : undefined}
        rel={openInNewTab ? 'noopener noreferrer' : undefined}
        title={`${link.title}\n${link.url}`}
        className="flex min-w-0 flex-1 items-center gap-2.5 focus:outline-none"
        draggable={false}
      >
        <LinkIcon icon={link.icon} title={link.title} url={link.url} />
        <span className="min-w-0 flex-1 line-clamp-2 break-words text-[13.5px] font-medium leading-[1.38] text-slate-700 transition-colors group-hover/row:text-slate-950 dark:text-slate-200 dark:group-hover/row:text-white">
          {link.title}
        </span>
      </a>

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
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg text-slate-400 opacity-0 transition-all hover:bg-slate-900/8 hover:text-slate-700 focus:opacity-100 group-hover/row:opacity-100 dark:text-slate-500 dark:hover:bg-white/12 dark:hover:text-slate-100"
        >
          <Pencil className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
