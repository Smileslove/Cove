import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronDown, ChevronUp, Pencil, Plus } from 'lucide-react';
import { LUCIDE_ICON_MAP } from '../constants/icons';
import { useI18n } from '../i18n/useI18n';
import type { CardStyle, Category, LinkItem, ListDensity } from '../types';
import { LinkRow } from './LinkRow';

interface CategoryColumnProps {
  category: Category;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  cardOpacity: number;
  cardStyle: CardStyle;
  density: ListDensity;
  rowGap: number;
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
  density,
  rowGap,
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
            ? `rgba(17, 17, 19, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`,
        }
      : {}),
  };

  const cardPadClass =
    density === 'compact'
      ? 'p-2'
      : density === 'relaxed'
        ? 'p-3.5'
        : 'p-2.5';

  const surfaceClass = isMinimal
    ? hasWallpaper
      ? `rounded-lg bg-zinc-950/45 ${cardPadClass} backdrop-blur-md`
      : 'px-1 py-0.5'
    : hasWallpaper
      ? `rounded-lg border border-white/20 ${cardPadClass} backdrop-blur-xl dark:border-white/12`
      : `rounded-lg border border-zinc-200/90 bg-white ${cardPadClass} dark:border-zinc-800/90 dark:bg-[#111113]`;

  return (
    <section
      ref={setSortableRef}
      style={cardInlineStyle}
      className={`group/col flex h-full flex-col transition-colors duration-150 ${surfaceClass} ${
        isDragging ? 'opacity-40' : ''
      } ${
        isOver ? 'border-zinc-900 dark:border-zinc-400' : ''
      }`}
    >
      {/* Category Header */}
      <div
        className={`relative mb-1.5 flex items-center justify-between gap-2 border-b px-2 pb-2 ${
          hasWallpaper
            ? 'border-white/15'
            : 'border-zinc-100 dark:border-zinc-800/80'
        }`}
      >
        <div
          {...attributes}
          {...listeners}
          className="flex min-w-0 flex-1 cursor-grab items-center gap-2.5 active:cursor-grabbing"
        >
          {IconComp && (
            <span className="flex h-6 w-6 shrink-0 items-center justify-center">
              <IconComp
                className={`h-4 w-4 ${
                  hasWallpaper && isMinimal
                    ? 'text-white/75'
                    : 'text-zinc-400 dark:text-zinc-500'
                }`}
                strokeWidth={1.85}
              />
            </span>
          )}
          <h2
            className={`truncate text-xs font-medium tracking-tight ${
              hasWallpaper && isMinimal
                ? 'text-white/90'
                : 'text-zinc-600 dark:text-zinc-300'
            }`}
          >
            {category.title}
          </h2>
        </div>

        {/* Item count at rest -> swaps to hover controls */}
        {!isOverlay && (
          <div className="relative flex shrink-0 items-center">
            <span className="pointer-events-none font-mono text-[11px] tabular-nums text-zinc-400 transition-opacity duration-150 group-hover/col:opacity-0 dark:text-zinc-600">
              {category.items.length}
            </span>

            <div className="absolute right-0 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/col:opacity-100">
              <button
                type="button"
                onClick={onAddLink}
                title={t.addLink}
                aria-label={t.addLink}
                className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onEditCategory}
                title={t.editCategory}
                aria-label={t.editCategory}
                className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={onToggleCollapse}
                title={isCollapsed ? t.expandGroup : t.collapseGroup}
                aria-label={isCollapsed ? t.expandGroup : t.collapseGroup}
                className="flex h-6 w-6 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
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
        className="flex min-h-[34px] flex-1 flex-col"
        style={{ gap: `${rowGap}px` }}
      >
        {isCollapsed ? (
          <button
            type="button"
            onClick={onToggleCollapse}
            className="flex items-center justify-between rounded-md px-2 py-1.5 text-xs text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-700 dark:text-zinc-500 dark:hover:bg-zinc-800/70 dark:hover:text-zinc-300"
          >
            <span className="font-mono text-[11px]">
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
                  density={density}
                  openInNewTab={openInNewTab}
                  onEdit={() => onEditLink(link)}
                />
              ))}
            </SortableContext>

            {category.items.length === 0 && (
              <button
                type="button"
                onClick={onAddLink}
                className="flex flex-1 items-center justify-center rounded-md border border-dashed border-zinc-200 px-3 py-4 text-center text-xs text-zinc-400 transition-colors hover:border-zinc-400 hover:text-zinc-700 dark:border-zinc-800 dark:text-zinc-500 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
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
