import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCenter,
  closestCorners,
  defaultDropAnimationSideEffects,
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
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { ChevronDown, Folder, FolderPlus } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useI18n } from '../i18n/useI18n';
import type {
  CardStyle,
  Category,
  LinkItem,
  ListDensity,
  PinnedStyle,
} from '../types';
import { CategoryColumn } from './CategoryColumn';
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

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 6,
      },
    })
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
      setActiveDrag({ type: 'category', category: data.category as Category });
    } else if (data?.type === 'link') {
      setActiveDrag({
        type: 'link',
        containerId: data.categoryId as string,
        link: data.link as LinkItem,
      });
    }
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const activeType = active.data.current?.type;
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
    if (!over || active.id === over.id) return;

    const activeType = active.data.current?.type;

    if (activeType === 'category') {
      const oldIndex = categories.findIndex((c) => c.id === active.id);
      const overData = over.data.current;
      const overId =
        overData?.type === 'category-drop' || overData?.type === 'link'
          ? (overData.categoryId as string)
          : String(over.id);
      const newIndex = categories.findIndex((c) => c.id === overId);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        onChangeSpaceContent(pinned, arrayMove(categories, oldIndex, newIndex));
      }
      return;
    }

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
  const expandedCategories = categories.filter((c) => !c.collapsed);
  const collapsedCategories = categories.filter((c) => c.collapsed);

  const maxCols = columns === 'auto' ? 4 : columns;
  const effectiveCols = Math.max(
    1,
    Math.min(expandedCategories.length || 1, maxCols)
  );

  const gridColsClass =
    effectiveCols === 1
      ? 'mx-auto w-full max-w-md grid-cols-1'
      : effectiveCols === 2
        ? 'mx-auto w-full max-w-3xl grid-cols-1 md:grid-cols-2'
        : effectiveCols === 3
          ? 'mx-auto w-full max-w-5xl grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          : 'w-full grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4';

  const collisionDetection: CollisionDetection = useCallback((args) => {
    const activeType = args.active.data.current?.type;
    if (activeType === 'category') {
      const categoryContainers = args.droppableContainers.filter(
        (container) => container.data.current?.type === 'category'
      );
      return closestCenter({
        ...args,
        droppableContainers: categoryContainers,
      });
    }
    return closestCorners(args);
  }, []);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={collisionDetection}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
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

      {/* Categorized Columns */}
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
            <SortableContext
              items={expandedCategories.map((c) => c.id)}
              strategy={rectSortingStrategy}
            >
              <div className={`grid items-start gap-4 ${gridColsClass}`}>
                {expandedCategories.map((category) => (
                  <CategoryColumn
                    key={category.id}
                    category={category}
                    openInNewTab={openInNewTab}
                    hasWallpaper={hasWallpaper}
                    hasGlassCard={hasGlassCard}
                    cardOpacity={cardOpacity}
                    cardStyle={cardStyle}
                    density={density}
                    rowGap={rowGap}
                    isDark={isDark}
                    onAddLink={() => onAddLink(category.id)}
                    onEditCategory={() => onEditCategory(category)}
                    onToggleCollapse={() => onToggleCollapse(category.id)}
                    onEditLink={(link) => onEditLink(category.id, link)}
                  />
                ))}
              </div>
            </SortableContext>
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
