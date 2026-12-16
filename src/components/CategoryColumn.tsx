import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, GripVertical, Pencil, Plus } from 'lucide-react';
import { LUCIDE_ICON_MAP } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { CardStyle, Category, LinkItem } from '../types';
import { LinkRow } from './LinkRow';

interface CategoryColumnProps {
  category: Category;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  cardOpacity: number;
  cardStyle: CardStyle;
  isDark: boolean;
  onAddLink: () => void;
  onEditCategory: () => void;
  onToggleCollapse: () => void;
  onEditLink: (link: LinkItem) => void;
  isOverlay?: boolean;
}

export function CategoryColumn({
  category,
  openInNewTab,
  hasWallpaper,
  cardOpacity,
  cardStyle,
  isDark,
  onAddLink,
  onEditCategory,
  onToggleCollapse,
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
  const isMinimal = cardStyle === 'minimal';
  const isCollapsed = Boolean(category.collapsed);

  const alpha = cardOpacity / 100;
  const cardInlineStyle: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    ...(hasWallpaper && !isMinimal
      ? {
          backgroundColor: isDark
            ? `rgba(15, 20, 30, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`,
        }
      : {}),
  };

  const surfaceClass = isMinimal
    ? hasWallpaper
      ? 'rounded-2xl bg-slate-950/35 p-3 backdrop-blur-md'
      : 'px-1.5 py-1'
    : hasWallpaper
      ? 'rounded-2xl border border-white/25 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.16)] backdrop-blur-xl dark:border-white/12'
      : 'rounded-2xl border border-slate-200/80 bg-white/88 p-3 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_8px_24px_-6px_rgba(15,23,42,0.05)] backdrop-blur-md dark:border-white/[0.08] dark:bg-white/[0.035] dark:shadow-none';

  return (
    <section
      ref={setSortableRef}
      style={cardInlineStyle}
      className={`group/col flex h-full flex-col transition-all duration-200 ${surfaceClass} ${
        isDragging ? 'opacity-40' : ''
      } ${
        isOver ? 'ring-2 ring-indigo-500/40 dark:ring-indigo-400/40' : ''
      }`}
    >
      {/* Category Header */}
      <div
        className={`relative mb-2 flex items-center justify-between gap-2 border-b px-1.5 pb-2 ${
          hasWallpaper
            ? 'border-white/15'
            : 'border-slate-100 dark:border-white/[0.07]'
        }`}
      >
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
              className={`h-3.5 w-3.5 shrink-0 ${
                hasWallpaper && isMinimal
                  ? 'text-white/75'
                  : 'text-slate-400 dark:text-slate-500'
              }`}
              strokeWidth={2}
            />
          )}
          <h2
            className={`truncate text-[13px] font-semibold tracking-[-0.01em] ${
              hasWallpaper && isMinimal
                ? 'text-white/90'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            {category.title}
          </h2>
        </div>

        {/* Item count at rest -> swaps to hover controls */}
        {!isOverlay && (
          <div className="relative flex shrink-0 items-center">
            <span className="pointer-events-none rounded-md bg-slate-100/90 px-1.5 py-0.5 text-[11px] font-medium tabular-nums text-slate-400 transition-opacity duration-150 group-hover/col:opacity-0 dark:bg-white/[0.06] dark:text-slate-500">
              {category.items.length}
            </span>

            <div className="absolute right-0 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/col:opacity-100">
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
              <button
                type="button"
                onClick={onToggleCollapse}
                title={isCollapsed ? t.expandGroup : t.collapseGroup}
                aria-label={isCollapsed ? t.expandGroup : t.collapseGroup}
                className="flex h-6 w-6 items-center justify-center rounded-lg text-slate-400 transition-colors hover:bg-slate-900/8 hover:text-slate-800 dark:text-slate-500 dark:hover:bg-white/12 dark:hover:text-slate-100"
              >
                {isCollapsed ? (
                  <ChevronDown className="h-3.5 w-3.5" />
                ) : (
                  <ChevronUp className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Links List */}
      <div
        ref={setDroppableRef}
        className="flex min-h-[36px] flex-1 flex-col gap-0.5"
      >
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex items-center justify-between rounded-xl px-2.5 py-2 text-xs text-slate-400 transition-colors hover:bg-slate-900/[0.03] hover:text-slate-600 dark:text-slate-500 dark:hover:bg-white/[0.05] dark:hover:text-slate-300"
          >
            <span>
              {category.items.length} {t.collapsedCount}
            </span>
            <ChevronDown className="h-3.5 w-3.5" />
          </button>
        ) : (
          <>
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
          </>
        )}
      </div>
    </section>
  );
}
