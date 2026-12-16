import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Pencil, Plus } from 'lucide-react';
import { LUCIDE_ICON_MAP } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { Category, LinkItem } from '../types';
import { LinkRow } from './LinkRow';

interface CategoryColumnProps {
  category: Category;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  cardOpacity: number;
  isDark: boolean;
  onAddLink: () => void;
  onEditCategory: () => void;
  onEditLink: (link: LinkItem) => void;
  isOverlay?: boolean;
}

export function CategoryColumn({
  category,
  openInNewTab,
  hasWallpaper,
  cardOpacity,
  isDark,
  onAddLink,
  onEditCategory,
  onEditLink,
  isOverlay = false,
}: CategoryColumnProps) {
  const { t } = useI18n();

  const {
    attributes,
    listeners,
    setNodeRef: setSortableRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: category.id,
    data: {
      type: 'category',
      category,
    },
    disabled: isOverlay,
  });

  const { setNodeRef: setDroppableRef, isOver } = useDroppable({
    id: `drop-${category.id}`,
    data: {
      type: 'category-drop',
      categoryId: category.id,
    },
    disabled: isOverlay,
  });

  const IconComp = category.icon ? LUCIDE_ICON_MAP[category.icon] : undefined;

  const alpha = cardOpacity / 100;
  const cardStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(hasWallpaper
      ? {
          backgroundColor: isDark
            ? `rgba(15, 20, 30, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`,
        }
      : {}),
  };

  return (
    <section
      ref={setSortableRef}
      style={cardStyle}
      className={`group/col flex h-full flex-col rounded-2xl border p-3.5 transition-all duration-200 ${
        isDragging ? 'opacity-40' : ''
      } ${
        hasWallpaper
          ? 'border-white/25 shadow-[0_8px_30px_rgba(0,0,0,0.14)] backdrop-blur-xl dark:border-white/12'
          : 'border-slate-200/75 bg-white/75 shadow-[0_1px_3px_rgba(15,23,42,0.03),0_4px_16px_rgba(15,23,42,0.025)] backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.035] dark:shadow-none'
      } ${
        isOver
          ? 'ring-2 ring-indigo-500/40 dark:ring-indigo-400/40'
          : ''
      }`}
    >
      {/* Category Header */}
      <div className="mb-2 flex items-center justify-between gap-2 px-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <button
            type="button"
            {...attributes}
            {...listeners}
            aria-label="Drag category"
            className="-ml-1 flex h-5 w-4 shrink-0 cursor-grab items-center justify-center rounded text-slate-400 opacity-0 transition-opacity hover:text-slate-600 active:cursor-grabbing group-hover/col:opacity-70 dark:text-slate-500 dark:hover:text-slate-300"
          >
            <GripVertical className="h-3.5 w-3.5" />
          </button>
          {IconComp && (
            <IconComp
              className="h-4 w-4 shrink-0 text-slate-400 dark:text-slate-500"
              strokeWidth={1.85}
            />
          )}
          <h2 className="truncate text-xs font-semibold tracking-wider text-slate-500 uppercase dark:text-slate-400">
            {category.title}
          </h2>
        </div>

        {/* Hover-reveal controls */}
        {!isOverlay && (
          <div className="flex shrink-0 items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/col:opacity-100">
            <button
              type="button"
              onClick={onAddLink}
              title={t.addLink}
              aria-label={t.addLink}
              className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-900/8 hover:text-slate-800 dark:text-slate-500 dark:hover:bg-white/12 dark:hover:text-slate-100"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={onEditCategory}
              title={t.editCategory}
              aria-label={t.editCategory}
              className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-900/8 hover:text-slate-800 dark:text-slate-500 dark:hover:bg-white/12 dark:hover:text-slate-100"
            >
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Links List */}
      <div
        ref={setDroppableRef}
        className="flex min-h-[44px] flex-1 flex-col gap-0.5"
      >
        <SortableContext
          items={category.items.map((i) => i.id)}
          strategy={verticalListSortingStrategy}
        >
          {category.items.map((link) => (
            <LinkRow
              key={link.id}
              link={link}
              categoryId={category.id}
              openInNewTab={openInNewTab}
              onEdit={() => onEditLink(link)}
            />
          ))}
        </SortableContext>

        {category.items.length === 0 && (
          <button
            type="button"
            onClick={onAddLink}
            className="flex flex-1 items-center justify-center rounded-xl border border-dashed border-slate-300/60 px-3 py-4 text-center text-xs text-slate-400 transition-colors hover:border-indigo-400/60 hover:text-indigo-500 dark:border-white/10 dark:text-slate-500 dark:hover:border-indigo-400/40 dark:hover:text-indigo-300"
          >
            {t.emptyCategory}
          </button>
        )}
      </div>
    </section>
  );
}
