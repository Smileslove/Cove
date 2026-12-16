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
import type { CardStyle, Category, LinkItem } from '../types';
import { CategoryColumn } from './CategoryColumn';
import { LinkRow } from './LinkRow';

interface CategoryBoardProps {
  categories: Category[];
  columns: 'auto' | 2 | 3 | 4;
  openInNewTab: boolean;
  hasWallpaper: boolean;
  cardOpacity: number;
  cardStyle: CardStyle;
  isDark: boolean;
  onChangeCategories: (next: Category[]) => void;
  onAddCategory: () => void;
  onEditCategory: (cat: Category) => void;
  onToggleCollapse: (categoryId: string) => void;
  onAddLink: (categoryId: string) => void;
  onEditLink: (categoryId: string, link: LinkItem) => void;
}

type ActiveDrag =
  | { type: 'category'; category: Category }
  | { type: 'link'; categoryId: string; link: LinkItem }
  | null;

export function CategoryBoard({
  categories,
  columns,
  openInNewTab,
  hasWallpaper,
  cardOpacity,
  cardStyle,
  isDark,
  onChangeCategories,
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

  const findCategoryByLinkId = (linkId: string): Category | undefined =>
    categories.find((c) => c.items.some((i) => i.id === linkId));

  const handleDragStart = (event: DragStartEvent) => {
    const data = event.active.data.current;
    if (data?.type === 'category') {
      setActiveDrag({ type: 'category', category: data.category as Category });
    } else if (data?.type === 'link') {
      setActiveDrag({
        type: 'link',
        categoryId: data.categoryId as string,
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
    const sourceCat = findCategoryByLinkId(activeLinkId);
    if (!sourceCat) return;

    const overData = over.data.current;
    let targetCatId: string | null = null;
    let overLinkId: string | null = null;

    if (overData?.type === 'link') {
      targetCatId = overData.categoryId as string;
      overLinkId = String(over.id);
    } else if (overData?.type === 'category-drop') {
      targetCatId = overData.categoryId as string;
    } else if (overData?.type === 'category') {
      targetCatId = String(over.id);
    }

    if (!targetCatId || sourceCat.id === targetCatId) return;

    const movingItem = sourceCat.items.find((i) => i.id === activeLinkId);
    if (!movingItem) return;

    const next = categories.map((cat) => {
      if (cat.id === sourceCat.id) {
        return {
          ...cat,
          items: cat.items.filter((i) => i.id !== activeLinkId),
        };
      }
      if (cat.id === targetCatId) {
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
      }
      return cat;
    });

    onChangeCategories(next);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveDrag(null);
    if (!over || active.id === over.id) return;

    const activeType = active.data.current?.type;

    if (activeType === 'category') {
      const oldIndex = categories.findIndex((c) => c.id === active.id);
      const overId =
        over.data.current?.type === 'category-drop'
          ? (over.data.current.categoryId as string)
          : over.data.current?.type === 'link'
            ? (over.data.current.categoryId as string)
            : String(over.id);
      const newIndex = categories.findIndex((c) => c.id === overId);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        onChangeCategories(arrayMove(categories, oldIndex, newIndex));
      }
      return;
    }

    if (activeType === 'link') {
      const activeLinkId = String(active.id);
      const overLinkId = String(over.id);
      const cat = findCategoryByLinkId(activeLinkId);
      if (!cat) return;

      const oldIndex = cat.items.findIndex((i) => i.id === activeLinkId);
      const newIndex = cat.items.findIndex((i) => i.id === overLinkId);
      if (oldIndex !== -1 && newIndex !== -1 && oldIndex !== newIndex) {
        const next = categories.map((c) =>
          c.id === cat.id
            ? { ...c, items: arrayMove(c.items, oldIndex, newIndex) }
            : c
        );
        onChangeCategories(next);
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

  if (categories.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300/70 bg-white/50 px-6 py-12 text-center backdrop-blur-md dark:border-white/12 dark:bg-white/[0.03]">
        <p className="text-sm text-slate-500 dark:text-slate-400">
          {t.emptyBoard}
        </p>
        <button
          type="button"
          onClick={onAddCategory}
          className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2 text-xs font-medium text-white shadow-xs transition-colors hover:bg-indigo-500"
        >
          <FolderPlus className="h-4 w-4" />
          {t.addCategory}
        </button>
      </div>
    );
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={handleDragStart}
      onDragOver={handleDragOver}
      onDragEnd={handleDragEnd}
    >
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
              isDark={isDark}
              onAddLink={() => onAddLink(category.id)}
              onEditCategory={() => onEditCategory(category)}
              onToggleCollapse={() => onToggleCollapse(category.id)}
              onEditLink={(link) => onEditLink(category.id, link)}
            />
          ))}
        </div>
      </SortableContext>

      <DragOverlay dropAnimation={null}>
        {activeDrag?.type === 'link' && (
          <div className="w-72">
            <LinkRow
              link={activeDrag.link}
              categoryId={activeDrag.categoryId}
              openInNewTab={openInNewTab}
              onEdit={() => {}}
              isOverlay
            />
          </div>
        )}
        {activeDrag?.type === 'category' && (
          <div className="w-80 opacity-95">
            <CategoryColumn
              category={activeDrag.category}
              openInNewTab={openInNewTab}
              hasWallpaper={hasWallpaper}
              cardOpacity={cardOpacity}
              cardStyle={cardStyle}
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
