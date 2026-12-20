import { useDroppable } from '@dnd-kit/core';
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { ChevronUp, Pencil, Plus } from 'lucide-react';
import { useI18n } from '../i18n/useI18n';
import type {
  CardHeightMode,
  CardStyle,
  Category,
  LinkItem,
  ListDensity,
} from '../types';
import { LinkRow } from './LinkRow';
import { NamedIcon } from './NamedIcon';

interface CategoryColumnProps {
  category: Category;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  hasGlassCard?: boolean;
  cardOpacity: number;
  cardStyle: CardStyle;
  cardHeight: CardHeightMode;
  density: ListDensity;
  rowGap: number;
  isDark: boolean;
  onAddLink: () => void;
  onEditCategory: () => void;
  onToggleCollapse: () => void;
  onEditLink: (link: LinkItem) => void;
  isOverlay?: boolean;
}

/**
 * Compute Bento modular height (in rem) so stacked cards align pixel-for-pixel
 * with adjacent taller cards: 1U + gap(1rem) + 1U === 2U, 2U + gap + 1U === 3U, etc.
 */
function computeBentoHeightRem(
  itemCount: number,
  density: ListDensity,
  rowGapPx: number
): string {
  const CARD_GAP_REM = 1; // matches Tailwind gap-4 (1rem)
  const chromeRem =
    density === 'compact' ? 2.9375 : density === 'relaxed' ? 3.4375 : 3.1875;
  const rowHRem =
    density === 'compact' ? 2 : density === 'relaxed' ? 2.75 : 2.25;
  const rowGapRem = rowGapPx / 16;

  const oneItemRem = chromeRem + rowHRem + 0.375;
  const fourItemRem = chromeRem + 4 * rowHRem + 3 * rowGapRem + 0.375;
  const unitRem = Math.max(oneItemRem, (fourItemRem - CARD_GAP_REM) / 2);

  const naturalRem =
    itemCount === 0
      ? oneItemRem
      : chromeRem + itemCount * rowHRem + (itemCount - 1) * rowGapRem + 0.25;

  let span = 4;
  for (const candidate of [1, 2, 3, 4]) {
    if (candidate * unitRem + (candidate - 1) * CARD_GAP_REM >= naturalRem) {
      span = candidate;
      break;
    }
  }

  return `${(span * unitRem + (span - 1) * CARD_GAP_REM).toFixed(4)}rem`;
}

export function CategoryColumn({
  category,
  openInNewTab,
  hasWallpaper,
  hasGlassCard = false,
  cardOpacity,
  cardStyle,
  cardHeight,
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

  const isMinimal = cardStyle === 'minimal';
  const useGlass = hasGlassCard || hasWallpaper;

  const alpha = cardOpacity / 100;
  const useBentoHeight = !isMinimal && cardHeight === 'bento';
  const bentoHeight = useBentoHeight
    ? computeBentoHeightRem(category.items.length, density, rowGap)
    : undefined;
  const cardInlineStyle: React.CSSProperties = {
    transform: CSS.Translate.toString(transform),
    transition,
    ...(bentoHeight ? { height: bentoHeight } : {}),
    ...(useGlass && !isMinimal
      ? {
          backgroundColor: isDark
            ? `rgba(17, 17, 19, ${alpha})`
            : `rgba(255, 255, 255, ${alpha})`,
        }
      : {}),
  };

  const cardPadClass =
    density === 'compact'
      ? 'px-2 pt-1.5 pb-2'
      : density === 'relaxed'
        ? 'px-3 pt-2.5 pb-3'
        : 'px-2.5 pt-2 pb-2.5';

  const surfaceClass = isMinimal
    ? hasWallpaper
      ? `rounded-[var(--cove-radius-card)] bg-zinc-950/45 ${cardPadClass} backdrop-blur-md`
      : 'px-1 py-0.5'
    : useGlass
      ? hasWallpaper
        ? `rounded-[var(--cove-radius-card)] border border-white/20 ${cardPadClass} backdrop-blur-xl dark:border-white/12`
        : `rounded-[var(--cove-radius-card)] border border-zinc-900/[0.07] shadow-[0_1px_2px_rgba(0,0,0,0.03)] ${cardPadClass} backdrop-blur-xl dark:border-white/12`
      : `rounded-[var(--cove-radius-card)] border border-zinc-200/90 bg-white ${cardPadClass} dark:border-zinc-800/90 dark:bg-[#111113]`;

  return (
    <section
      ref={setSortableRef}
      style={cardInlineStyle}
      className={`group/col isolate flex flex-col transition-[padding,background-color,border-color,opacity] duration-200 ease-out ${surfaceClass} ${
        isDragging ? 'border-dashed opacity-30' : ''
      } ${
        isOverlay
          ? 'shadow-[0_18px_40px_-12px_rgba(0,0,0,0.28)] dark:shadow-[0_20px_44px_-12px_rgba(0,0,0,0.55)]'
          : ''
      } ${
        isOver ? 'border-zinc-900 dark:border-zinc-400' : ''
      }`}
    >
      {/* Category Header */}
      <div
        className={`relative mb-1 flex items-center justify-between gap-2 border-b px-2 pb-1.5 ${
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
          {category.icon && (
            <span className="flex h-5 w-6 shrink-0 items-center justify-center">
              <NamedIcon
                name={category.icon}
                size={14}
                className={
                  hasWallpaper && isMinimal
                    ? 'text-white/75'
                    : 'text-zinc-400 dark:text-zinc-500'
                }
              />
            </span>
          )}
          <h2
            className={`truncate text-xs font-medium leading-none tracking-tight ${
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
          <div className="relative flex h-5 shrink-0 items-center">
            <span className="pointer-events-none font-mono text-[11px] leading-none tabular-nums text-zinc-400 transition-opacity duration-150 group-hover/col:opacity-0 dark:text-zinc-600">
              {category.items.length}
            </span>

            <div className="absolute right-0 flex items-center gap-0.5 opacity-0 transition-opacity duration-150 focus-within:opacity-100 group-hover/col:opacity-100">
              <button
                type="button"
                onClick={onAddLink}
                title={t.addLink}
                aria-label={t.addLink}
                className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onEditCategory}
                title={t.editCategory}
                aria-label={t.editCategory}
                className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <Pencil className="h-3 w-3" />
              </button>
              <button
                type="button"
                onClick={onToggleCollapse}
                title={t.collapseGroup}
                aria-label={t.collapseGroup}
                className="flex h-5 w-5 items-center justify-center rounded text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <ChevronUp className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Links List (internal scroll when a category holds many links) */}
      <div
        ref={setDroppableRef}
        className={`cove-thin-scroll flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain pr-1 transition-[gap] duration-200 ease-out ${
          !useBentoHeight ? 'max-h-[min(420px,54vh)] min-h-[34px]' : ''
        }`}
        style={{ gap: `${rowGap}px` }}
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
            className="flex flex-1 items-center justify-center rounded-md border border-dashed border-zinc-200 px-3 py-1.5 text-center text-[11px] leading-snug text-zinc-400 transition-colors hover:border-zinc-400 hover:text-zinc-700 dark:border-zinc-800 dark:text-zinc-500 dark:hover:border-zinc-600 dark:hover:text-zinc-300"
          >
            {t.emptyCategory}
          </button>
        )}
      </div>
    </section>
  );
}
