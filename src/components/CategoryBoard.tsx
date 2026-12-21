import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  closestCorners,
  defaultDropAnimationSideEffects,
  pointerWithin,
  useDroppable,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
  type DropAnimation,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { ChevronDown, Folder, FolderPlus } from 'lucide-react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type {
  CardHeightMode,
  CardStyle,
  Category,
  LinkItem,
  ListDensity,
  PinnedStyle,
} from '../types';
import { CategoryColumn, estimateCardHeightRem } from './CategoryColumn';
import { LinkRow } from './LinkRow';
import { NamedIcon } from './NamedIcon';
import {
  PINNED_CONTAINER_ID,
  PinnedChip,
  PinnedStrip,
} from './PinnedStrip';

interface CategoryBoardProps {
  pinned: LinkItem[];
  categories: Category[];
  columns: 'auto' | 2 | 3 | 4;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  hasGlassCard?: boolean;
  cardOpacity: number;
  cardStyle: CardStyle;
  cardHeight: CardHeightMode;
  pinnedStyle: PinnedStyle;
  density: ListDensity;
  rowGap: number;
  isDark: boolean;
  onChangeSpaceContent: (pinned: LinkItem[], categories: Category[]) => void;
  onAddPinned: () => void;
  onEditPinned: (link: LinkItem) => void;
  onAddCategory: () => void;
  onEditCategory: (cat: Category) => void;
  onToggleCollapse: (categoryId: string) => void;
  onAddLink: (categoryId: string) => void;
  onEditLink: (categoryId: string, link: LinkItem) => void;
}

type ActiveDrag =
  | { type: 'category'; category: Category }
  | { type: 'link'; containerId: string; link: LinkItem }
  | null;

const DROP_ANIMATION: DropAnimation = {
  duration: 180,
  easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
  sideEffects: defaultDropAnimationSideEffects({
    styles: {
      active: {
        opacity: '0.3',
      },
    },
  }),
};

function computeViewportMaxCols(columns: 'auto' | 2 | 3 | 4): number {
  if (typeof window === 'undefined') {
    return columns === 'auto' ? 4 : columns;
  }
  const w = window.innerWidth;
  if (columns === 2) {
    return w >= 768 ? 2 : 1;
  }
  if (columns === 3) {
    if (w >= 1024) return 3;
    if (w >= 640) return 2;
    return 1;
  }
  // 'auto' or 4
  if (w >= 1280) return 4;
  if (w >= 1024) return 3;
  if (w >= 640) return 2;
  return 1;
}

function getRawColumnIndex(
  cat: Category,
  expandedIdx: number,
  maxCols: number
): number {
  if (
    typeof cat.column === 'number' &&
    Number.isInteger(cat.column) &&
    cat.column >= 0
  ) {
    return Math.min(cat.column, maxCols - 1);
  }
  return expandedIdx % maxCols;
}

function buildColumnBuckets(
  expanded: Category[],
  maxCols: number,
  lockedColCount: number | null
): Category[][] {
  if (expanded.length === 0) return [];
  const cap = Math.max(1, lockedColCount ?? maxCols);
  const buckets: Category[][] = Array.from({ length: cap }, () => []);

  expanded.forEach((cat, idx) => {
    const rawCol = getRawColumnIndex(cat, idx, maxCols);
    const col = Math.min(rawCol, cap - 1);
    buckets[col].push(cat);
  });

  if (lockedColCount !== null) {
    return buckets;
  }
  const nonEmpty = buckets.filter((b) => b.length > 0);
  return nonEmpty.length > 0 ? nonEmpty : [[]];
}

function compactCategoryColumns(
  categories: Category[],
  maxCols: number
): Category[] {
  const expanded = categories.filter((c) => !c.collapsed);
  const usedCols = Array.from(
    new Set(expanded.map((c, idx) => getRawColumnIndex(c, idx, maxCols)))
  ).sort((a, b) => a - b);

  const colRemap = new Map<number, number>();
  usedCols.forEach((col, denseIdx) => colRemap.set(col, denseIdx));

  let expIdx = 0;
  return categories.map((cat) => {
    if (cat.collapsed) return cat;
    const rawCol = getRawColumnIndex(cat, expIdx++, maxCols);
    const nextCol = colRemap.get(rawCol) ?? 0;
    return cat.column === nextCol ? cat : { ...cat, column: nextCol };
  });
}

function BoardColumn({
  columnIndex,
  categories,
  isDraggingCategory,
  hasWallpaper,
  openInNewTab,
  hasGlassCard,
  cardOpacity,
  cardStyle,
  stretchColumn,
  density,
  rowGap,
  isDark,
  onAddLink,
  onEditCategory,
  onToggleCollapse,
  onEditLink,
}: {
  columnIndex: number;
  categories: Category[];
  isDraggingCategory: boolean;
  hasWallpaper: boolean;
  openInNewTab: boolean;
  hasGlassCard: boolean;
  cardOpacity: number;
  cardStyle: CardStyle;
  stretchColumn: boolean;
  density: ListDensity;
  rowGap: number;
  isDark: boolean;
  onAddLink: (categoryId: string) => void;
  onEditCategory: (cat: Category) => void;
  onToggleCollapse: (categoryId: string) => void;
  onEditLink: (categoryId: string, link: LinkItem) => void;
}) {
  const { t } = useI18n();
  const { setNodeRef, isOver } = useDroppable({
    id: `board-col-${columnIndex}`,
    data: {
      type: 'board-column',
      columnIndex,
    },
  });

  const isEmpty = categories.length === 0;

  return (
    <div
      ref={setNodeRef}
      className={`flex min-w-0 flex-col gap-4 rounded-[var(--cove-radius-card)] transition-colors duration-150 ${
        isEmpty && isDraggingCategory
          ? isOver
            ? hasWallpaper
              ? 'min-h-[140px] items-center justify-center border border-dashed border-white/55 bg-white/10 backdrop-blur-sm'
              : 'min-h-[140px] items-center justify-center border border-dashed border-zinc-400 bg-zinc-100/70 dark:border-zinc-500 dark:bg-zinc-800/50'
            : hasWallpaper
              ? 'min-h-[140px] items-center justify-center border border-dashed border-white/20 bg-white/[0.03]'
              : 'min-h-[140px] items-center justify-center border border-dashed border-zinc-200/90 bg-zinc-50/50 dark:border-zinc-800 dark:bg-zinc-900/30'
          : ''
      }`}
    >
      <SortableContext
        items={categories.map((c) => c.id)}
        strategy={verticalListSortingStrategy}
      >
        {categories.map((category) => (
          <CategoryColumn
            key={category.id}
            category={category}
            openInNewTab={openInNewTab}
            hasWallpaper={hasWallpaper}
            hasGlassCard={hasGlassCard}
            cardOpacity={cardOpacity}
            cardStyle={cardStyle}
            stretchToFill={stretchColumn}
            density={density}
            rowGap={rowGap}
            isDark={isDark}
            onAddLink={() => onAddLink(category.id)}
            onEditCategory={() => onEditCategory(category)}
            onToggleCollapse={() => onToggleCollapse(category.id)}
            onEditLink={(link) => onEditLink(category.id, link)}
          />
        ))}
      </SortableContext>

      {isEmpty && isDraggingCategory && (
        <span
          className={`pointer-events-none select-none px-3 text-center text-xs font-medium ${
            hasWallpaper
              ? 'text-white/55'
              : 'text-zinc-400 dark:text-zinc-500'
          }`}
        >
          {t.dropNewColumn}
        </span>
      )}
    </div>
  );
}

function CollapsedCategoryPill({
  category,
  hasWallpaper,
  onExpand,
}: {
  category: Category;
  hasWallpaper: boolean;
  onExpand: () => void;
}) {
  const { t } = useI18n();
  const { setNodeRef, isOver } = useDroppable({
    id: `drop-${category.id}`,
    data: {
      type: 'category-drop',
      categoryId: category.id,
    },
  });

  return (
    <button
      ref={setNodeRef}
      type="button"
      onClick={onExpand}
      title={t.expandGroup}
      className={`inline-flex items-center gap-2 rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
        isOver
          ? 'border-zinc-900 bg-zinc-100 text-zinc-950 dark:border-zinc-300 dark:bg-zinc-800 dark:text-zinc-50'
          : hasWallpaper
            ? 'border-white/20 bg-black/30 text-white/85 backdrop-blur-xl hover:border-white/40 hover:bg-black/45 hover:text-white'
            : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100'
      }`}
    >
      <NamedIcon
        name={category.icon}
        fallback={Folder}
        size={14}
        className="opacity-75"
      />
      <span className="max-w-[140px] truncate">{category.title}</span>
      <span className="font-mono text-[11px] text-zinc-400 dark:text-zinc-500">
        {category.items.length}
      </span>
      <ChevronDown className="h-3 w-3 opacity-60" />
    </button>
  );
}

export function CategoryBoard({
  pinned,
  categories,
  columns,
  openInNewTab,
  hasWallpaper,
  hasGlassCard = false,
  cardOpacity,
  cardStyle,
  cardHeight,
  pinnedStyle,
  density,
  rowGap,
  isDark,
  onChangeSpaceContent,
  onAddPinned,
  onEditPinned,
  onAddCategory,
  onEditCategory,
  onToggleCollapse,
  onAddLink,
  onEditLink,
}: CategoryBoardProps) {
  const { t } = useI18n();
  const [activeDrag, setActiveDrag] = useState<ActiveDrag>(null);
  const [dragColCount, setDragColCount] = useState<number | null>(null);
  const [maxCols, setMaxCols] = useState(() => computeViewportMaxCols(columns));

  useEffect(() => {
    const sync = () => setMaxCols(computeViewportMaxCols(columns));
    sync();
    window.addEventListener('resize', sync);
    return () => window.removeEventListener('resize', sync);
  }, [columns]);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
  );

  const expandedCategories = useMemo(
    () => categories.filter((c) => !c.collapsed),
    [categories]
  );
  const collapsedCategories = useMemo(
    () => categories.filter((c) => c.collapsed),
    [categories]
  );

  const columnBuckets = useMemo(
    () => buildColumnBuckets(expandedCategories, maxCols, dragColCount),
    [expandedCategories, maxCols, dragColCount]
  );

  // Smart column bottom alignment: stretch a column's cards (flex: 1 0 auto)
  // only when its natural height is within ~1.55 rows per card of the tallest column,
  // so near-equal columns align flush while short standalone cards keep zero blank void.
  const columnStretchFlags = useMemo(() => {
    if (cardStyle === 'minimal' || cardHeight !== 'bento') {
      return columnBuckets.map(() => false);
    }
    const nonEmptyCount = columnBuckets.filter((b) => b.length > 0).length;
    if (nonEmptyCount <= 1) {
      return columnBuckets.map(() => false);
    }

    const CARD_GAP_REM = 1; // matches Tailwind gap-4
    const rowHRem =
      density === 'compact' ? 2 : density === 'relaxed' ? 2.75 : 2.25;
    const maxStretchPerCardRem = rowHRem * 1.55;

    const colHeights = columnBuckets.map((bucket) => {
      if (bucket.length === 0) return 0;
      const cardsSum = bucket.reduce(
        (sum, cat) => sum + estimateCardHeightRem(cat.items.length, density, rowGap),
        0
      );
      return cardsSum + (bucket.length - 1) * CARD_GAP_REM;
    });

    const maxColHeight = Math.max(...colHeights);

    return columnBuckets.map((bucket, idx) => {
      if (bucket.length === 0) return false;
      const deficit = maxColHeight - colHeights[idx];
      if (deficit <= 0.01) return false;
      return deficit / bucket.length <= maxStretchPerCardRem;
    });
  }, [columnBuckets, cardStyle, cardHeight, density, rowGap]);

  const findColumnByCategoryId = useCallback(
    (categoryId: string): number => {
      return columnBuckets.findIndex((bucket) =>
        bucket.some((c) => c.id === categoryId)
      );
    },
    [columnBuckets]
  );

  const findContainerByLinkId = (linkId: string): string | null => {
    if (pinned.some((i) => i.id === linkId)) return PINNED_CONTAINER_ID;
    const cat = categories.find((c) => c.items.some((i) => i.id === linkId));
    return cat ? cat.id : null;
  };

  const getItemsByContainer = (containerId: string): LinkItem[] => {
    if (containerId === PINNED_CONTAINER_ID) return pinned;
    return categories.find((c) => c.id === containerId)?.items ?? [];
  };

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.type === 'category') {
      const currentCols = buildColumnBuckets(
        expandedCategories,
        maxCols,
        null
      ).length;
      const canOfferNewCol =
        currentCols < maxCols && expandedCategories.length > currentCols;
      setDragColCount(canOfferNewCol ? currentCols + 1 : currentCols);
      setActiveDrag({ type: 'category', category: data.category as Category });
    } else if (data?.type === 'link') {
      setDragColCount(null);
      setActiveDrag({
        type: 'link',
        containerId: data.categoryId as string,
        link: data.link as LinkItem,
      });
    }
  };

  const handleDragCancel = () => {
    setActiveDrag(null);
    setDragColCount(null);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeType = active.data.current?.type;

    if (activeType === 'category') {
      const activeCatId = String(active.id);
      const sourceCol = findColumnByCategoryId(activeCatId);
      if (sourceCol === -1) return;

      const overData = over.data.current;
      let targetCol = -1;
      let overCatId: string | null = null;

      if (overData?.type === 'board-column') {
        targetCol = overData.columnIndex as number;
      } else if (overData?.type === 'category') {
        overCatId = String(over.id);
        targetCol = findColumnByCategoryId(overCatId);
      }

      if (targetCol === -1 || sourceCol === targetCol) return;

      // Freeze every expanded category's current visual column before moving
      const visualColMap = new Map<string, number>();
      columnBuckets.forEach((bucket, colIdx) => {
        bucket.forEach((c) => visualColMap.set(c.id, colIdx));
      });

      const frozen = categories.map((c) => {
        if (c.collapsed) return c;
        const col = visualColMap.get(c.id) ?? 0;
        return c.column === col ? c : { ...c, column: col };
      });

      const moving = frozen.find((c) => c.id === activeCatId);
      if (!moving) return;

      const updatedMoving: Category = { ...moving, column: targetCol };
      const withoutMoving = frozen.filter((c) => c.id !== activeCatId);

      if (overCatId) {
        const overIdx = withoutMoving.findIndex((c) => c.id === overCatId);
        if (overIdx >= 0) {
          const activeTranslated = active.rect.current.translated;
          const activeCenterY = activeTranslated
            ? activeTranslated.top + activeTranslated.height / 2
            : 0;
          const overMidY = over.rect.top + over.rect.height / 2;
          const insertAfter = activeTranslated && activeCenterY > overMidY;
          withoutMoving.splice(
            insertAfter ? overIdx + 1 : overIdx,
            0,
            updatedMoving
          );
        } else {
          withoutMoving.push(updatedMoving);
        }
      } else {
        withoutMoving.push(updatedMoving);
      }

      onChangeSpaceContent(pinned, withoutMoving);
      return;
    }

    if (activeType !== 'link') return;

    const activeLinkId = String(active.id);
    const sourceId = findContainerByLinkId(activeLinkId);
    if (!sourceId) return;

    const overData = over.data.current;
    let targetId: string | null = null;
    let overLinkId: string | null = null;

    if (overData?.type === 'link') {
      targetId = overData.categoryId as string;
      overLinkId = String(over.id);
    } else if (
      overData?.type === 'category-drop' ||
      overData?.type === 'pinned-drop'
    ) {
      targetId = overData.categoryId as string;
    } else if (overData?.type === 'category') {
      targetId = String(over.id);
    }

    if (!targetId || sourceId === targetId) return;

    const sourceItems = getItemsByContainer(sourceId);
    const movingItem = sourceItems.find((i) => i.id === activeLinkId);
    if (!movingItem) return;

    let nextPinned = pinned;
    let nextCategories = categories;

    // 1. Remove from source
    if (sourceId === PINNED_CONTAINER_ID) {
      nextPinned = pinned.filter((i) => i.id !== activeLinkId);
    } else {
      nextCategories = categories.map((cat) =>
        cat.id === sourceId
          ? { ...cat, items: cat.items.filter((i) => i.id !== activeLinkId) }
          : cat
      );
    }

    // 2. Insert into target
    if (targetId === PINNED_CONTAINER_ID) {
      const filtered = nextPinned.filter((i) => i.id !== activeLinkId);
      const overIndex = overLinkId
        ? filtered.findIndex((i) => i.id === overLinkId)
        : -1;
      if (overIndex >= 0) {
        filtered.splice(overIndex, 0, movingItem);
      } else {
        filtered.push(movingItem);
      }
      nextPinned = filtered;
    } else {
      nextCategories = nextCategories.map((cat) => {
        if (cat.id !== targetId) return cat;
        const filtered = cat.items.filter((i) => i.id !== activeLinkId);
        const overIndex = overLinkId
          ? filtered.findIndex((i) => i.id === overLinkId)
          : -1;
        if (overIndex >= 0) {
          filtered.splice(overIndex, 0, movingItem);
        } else {
          filtered.push(movingItem);
        }
        return { ...cat, items: filtered };
      });
    }

    onChangeSpaceContent(nextPinned, nextCategories);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    setDragColCount(null);

    const activeType = active.data.current?.type;

    if (activeType === 'category') {
      let nextCategories = categories;
      if (over && active.id !== over.id && over.data.current?.type === 'category') {
        const oldIndex = categories.findIndex((c) => c.id === active.id);
        const newIndex = categories.findIndex((c) => c.id === over.id);
        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          nextCategories = arrayMove(categories, oldIndex, newIndex);
        }
      }
      const compacted = compactCategoryColumns(nextCategories, maxCols);
      onChangeSpaceContent(pinned, compacted);
      return;
    }

    if (!over || active.id === over.id) return;

    if (activeType === 'link') {
      const activeLinkId = String(active.id);
      const overLinkId = String(over.id);
      const containerId = findContainerByLinkId(activeLinkId);
      if (!containerId) return;

      if (containerId === PINNED_CONTAINER_ID) {
        const oldIndex = pinned.findIndex((i) => i.id === activeLinkId);
        const newIndex = pinned.findIndex((i) => i.id === overLinkId);
        if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
          onChangeSpaceContent(
            arrayMove(pinned, oldIndex, newIndex),
            categories
          );
        }
        return;
      }

      const cat = categories.find((c) => c.id === containerId);
      if (!cat) return;
      const oldIndex = cat.items.findIndex((i) => i.id === activeLinkId);
      const newIndex = cat.items.findIndex((i) => i.id === overLinkId);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const nextCategories = categories.map((c) =>
          c.id === cat.id
            ? { ...c, items: arrayMove(c.items, oldIndex, newIndex) }
            : c
        );
        onChangeSpaceContent(pinned, nextCategories);
      }
    }
  };

  const isDraggingLink = activeDrag?.type === 'link';
  const isDraggingCategory = activeDrag?.type === 'category';
  const effectiveCols = Math.max(1, columnBuckets.length);

  const boardWidthClass =
    effectiveCols === 1
      ? 'mx-auto w-full max-w-md'
      : effectiveCols === 2
        ? 'mx-auto w-full max-w-3xl'
        : effectiveCols === 3
          ? 'mx-auto w-full max-w-5xl'
          : 'w-full';

  const collisionDetection: CollisionDetection = useCallback((args) => {
    const activeType = args.active.data.current?.type;
    if (activeType === 'category') {
      const categoryContainers = args.droppableContainers.filter(
        (c) => c.data.current?.type === 'category'
      );
      const columnContainers = args.droppableContainers.filter(
        (c) => c.data.current?.type === 'board-column'
      );

      // Prefer a category card directly under the pointer for smooth vertical stacking
      const pointerCatHits = pointerWithin({
        ...args,
        droppableContainers: categoryContainers,
      });
      if (pointerCatHits.length > 0) return pointerCatHits;

      // Otherwise check if pointer is in empty space of a column (or the new-column slot)
      const pointerColHits = pointerWithin({
        ...args,
        droppableContainers: columnContainers,
      });
      if (pointerColHits.length > 0) return pointerColHits;

      // Fallback to closest center among all categories and columns
      return closestCenter({
        ...args,
        droppableContainers: [...categoryContainers, ...columnContainers],
      });
    }

    // Link drag: exclude board-column wrappers so links hit categories/links/pinned directly
    const linkTargets = args.droppableContainers.filter(
      (c) => c.data.current?.type !== 'board-column'
    );
    return closestCorners({
      ...args,
      droppableContainers: linkTargets,
    });
  }, []);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
      onDragCancel={handleDragCancel}
    >
      {/* Unified Pinned Strip (supports dragging links in & out) */}
      <div className={pinned.length > 0 || isDraggingLink ? 'mb-5' : ''}>
        <PinnedStrip
          items={pinned}
          pinnedStyle={pinnedStyle}
          openInNewTab={openInNewTab}
          hasWallpaper={hasWallpaper}
          isDraggingLink={isDraggingLink}
          onAdd={onAddPinned}
          onEdit={onEditPinned}
        />
      </div>

      {/* Categorized Multi-Column Stacking Board */}
      {categories.length === 0 ? (
        <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-lg border border-dashed border-zinc-300 bg-white/60 px-6 py-10 text-center dark:border-zinc-800 dark:bg-zinc-900/40">
          <p className="text-xs text-zinc-500 dark:text-zinc-400">
            {t.emptyBoard}
          </p>
          <button
            type="button"
            onClick={onAddCategory}
            className="mt-3.5 inline-flex items-center gap-1.5 rounded-md bg-zinc-900 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-950 dark:hover:bg-white"
          >
            <FolderPlus className="h-3.5 w-3.5" />
            {t.addCategory}
          </button>
        </div>
      ) : (
        <>
          {expandedCategories.length > 0 && (
            <div
              className={`grid items-stretch gap-4 ${boardWidthClass}`}
              style={{
                gridTemplateColumns: `repeat(${effectiveCols}, minmax(0, 1fr))`,
              }}
            >
              {columnBuckets.map((colCategories, colIdx) => (
                <BoardColumn
                  key={colIdx}
                  columnIndex={colIdx}
                  categories={colCategories}
                  isDraggingCategory={isDraggingCategory}
                  hasWallpaper={hasWallpaper}
                  openInNewTab={openInNewTab}
                  hasGlassCard={hasGlassCard}
                  cardOpacity={cardOpacity}
                  cardStyle={cardStyle}
                  stretchColumn={columnStretchFlags[colIdx] ?? false}
                  density={density}
                  rowGap={rowGap}
                  isDark={isDark}
                  onAddLink={onAddLink}
                  onEditCategory={onEditCategory}
                  onToggleCollapse={onToggleCollapse}
                  onEditLink={onEditLink}
                />
              ))}
            </div>
          )}

          {/* Fixed Bottom Dock for Collapsed Categories (stays anchored at bottom even when all are collapsed) */}
          {collapsedCategories.length > 0 && (
            <div className="pointer-events-none fixed inset-x-0 bottom-5 z-20 flex justify-center px-4">
              <div
                className={`cove-animate-fade-up pointer-events-auto flex max-w-full flex-wrap items-center justify-center gap-1.5 rounded-lg border p-1.5 shadow-sm transition-colors ${
                  hasWallpaper
                    ? 'border-white/18 bg-black/35 backdrop-blur-xl'
                    : 'border-zinc-200/90 bg-white/90 backdrop-blur-md dark:border-zinc-800 dark:bg-[#111113]/90'
                }`}
              >
                {collapsedCategories.map((category) => (
                  <CollapsedCategoryPill
                    key={category.id}
                    category={category}
                    hasWallpaper={hasWallpaper}
                    onExpand={() => onToggleCollapse(category.id)}
                  />
                ))}
              </div>
            </div>
          )}
        </>
      )}

      <DragOverlay dropAnimation={DROP_ANIMATION}>
        {activeDrag?.type === 'link' &&
          (activeDrag.containerId === PINNED_CONTAINER_ID ? (
            <PinnedChip
              link={activeDrag.link}
              pinnedStyle={pinnedStyle}
              openInNewTab={openInNewTab}
              hasWallpaper={hasWallpaper}
              onEdit={() => {}}
              isOverlay
            />
          ) : (
            <div className="w-72">
              <LinkRow
                link={activeDrag.link}
                categoryId={activeDrag.containerId}
                density={density}
                openInNewTab={openInNewTab}
                onEdit={() => {}}
                isOverlay
              />
            </div>
          ))}
        {activeDrag?.type === 'category' && (
          <CategoryColumn
            category={activeDrag.category}
            openInNewTab={openInNewTab}
            hasWallpaper={hasWallpaper}
            hasGlassCard={hasGlassCard}
            cardOpacity={cardOpacity}
            cardStyle={cardStyle}
            density={density}
            rowGap={rowGap}
            isDark={isDark}
            onAddLink={() => {}}
            onEditCategory={() => {}}
            onToggleCollapse={() => {}}
            onEditLink={() => {}}
            isOverlay
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}
