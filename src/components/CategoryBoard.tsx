import {
  DndContext,
  DragOverlay,
  PointerSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  rectSortingStrategy,
} from '@dnd-kit/sortable';
import { FolderPlus } from 'lucide-react';
import { useState } from 'react';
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

export function CategoryBoard({
  pinned,
  categories,
  columns,
  openInNewTab,
  hasWallpaper,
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

  const gridColsClass =
    columns === 2
      ? 'grid-cols-1 md:grid-cols-2'
      : columns === 3
        ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        : columns === 4
          ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
          : 'grid-cols-[repeat(auto-fill,minmax(250px,1fr))]';

  const isDraggingLink = activeDrag?.type === 'link';

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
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
        <SortableContext
          items={categories.map((c) => c.id)}
          strategy={rectSortingStrategy}
        >
          <div className={`grid items-stretch gap-4 ${gridColsClass}`}>
            {categories.map((category) => (
              <CategoryColumn
                key={category.id}
                category={category}
                openInNewTab={openInNewTab}
                hasWallpaper={hasWallpaper}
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

      <DragOverlay dropAnimation={null}>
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
          <div className="w-80 opacity-95">
            <CategoryColumn
              category={activeDrag.category}
              openInNewTab={openInNewTab}
              hasWallpaper={hasWallpaper}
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
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
