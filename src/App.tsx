import Bookmark from 'kubai-icons-react/line/icons/bookmark';
import FolderPlus from 'kubai-icons-react/line/icons/folder-plus';
import Plus from 'kubai-icons-react/line/icons/plus';
import Settings from 'kubai-icons-react/line/icons/settings';
import { Eye, EyeOff } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BackgroundLayer } from './components/BackgroundLayer';
import { CategoryBoard } from './components/CategoryBoard';
import { CategoryModal } from './components/CategoryModal';
import { ClockHeader } from './components/ClockHeader';
import { LinkModal } from './components/LinkModal';
import { ReadingListDrawer } from './components/ReadingListDrawer';
import { SearchBar } from './components/SearchBar';
import { SettingsModal } from './components/SettingsModal';
import { SpaceModal } from './components/SpaceModal';
import { SpaceNav } from './components/SpaceNav';
import {
  resolveActiveGradient,
  resolveGradientTone,
} from './constants/gradients';
import { useCoveStore } from './hooks/useCoveStore';
import { useTheme } from './hooks/useTheme';
import { LOCALES } from './i18n/locales';
import { I18nContext } from './i18n/useI18n';
import type { Category, LinkItem, Space } from './types';

export function App() {
  const {
    data,
    activeSpace,
    wallpaperUrl,
    updateSettings,
    selectSpace,
    addSpace,
    updateSpace,
    deleteSpace,
    addPinnedLink,
    updatePinnedLink,
    deletePinnedLink,
    addCategory,
    updateCategory,
    toggleCategoryCollapse,
    deleteCategory,
    setSpaceContent,
    addLink,
    updateLink,
    deleteLink,
    addSearchEngine,
    deleteSearchEngine,
    addReadingItem,
    toggleReadingItemRead,
    deleteReadingItem,
    clearReadItems,
    uploadWallpaper,
    removeWallpaper,
    importData,
    resetToDefaults,
  } = useCoveStore();

  const { settings, searchEngines, spaces, readingList } = data;
  const unreadReadingCount = useMemo(
    () => readingList.filter((item) => !item.readAt).length,
    [readingList]
  );
  const { isDark, preset } = useTheme(
    settings.themeMode,
    settings.themePresetId,
    settings.fontPreset,
    settings.customFont,
    settings.accentColor,
    settings.cornerRadius,
    settings.fontSize,
    settings.wallpaper,
    settings.pageTitle
  );
  const isImageWallpaper =
    settings.wallpaper.mode === 'image' && Boolean(wallpaperUrl);
  const isGradientWallpaper = settings.wallpaper.mode === 'gradient';
  const activeGradient = isGradientWallpaper
    ? resolveActiveGradient(settings.wallpaper, isDark)
    : null;
  const gradientTone = activeGradient
    ? resolveGradientTone(
        activeGradient.gradientId,
        activeGradient.customGradient
      )
    : null;
  const hasWallpaper =
    isImageWallpaper || (isGradientWallpaper && gradientTone === 'dark');
  const hasGlassCard = isImageWallpaper || isGradientWallpaper;
  const isLeftRail = settings.spaceNavPosition === 'left';
  const isZen = Boolean(settings.zenMode);

  const i18nValue = useMemo(
    () => ({
      locale: settings.locale,
      t: LOCALES[settings.locale] ?? LOCALES['zh-CN'],
    }),
    [settings.locale]
  );

  useEffect(() => {
    const customTitle = settings.pageTitle?.trim();
    document.title = customTitle || 'Cove';
  }, [settings.pageTitle]);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [readingOpen, setReadingOpen] = useState(false);

  const [spaceModal, setSpaceModal] = useState<{
    open: boolean;
    space: Space | null;
  }>({ open: false, space: null });

  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    category: Category | null;
  }>({ open: false, category: null });

  const [linkModal, setLinkModal] = useState<{
    open: boolean;
    target: 'category' | 'pinned';
    categoryId: string;
    link: LinkItem | null;
  }>({ open: false, target: 'category', categoryId: '', link: null });

  const toggleZenMode = () => {
    updateSettings({ zenMode: !isZen });
  };

  const handleCanvasDoubleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (
      settingsOpen ||
      readingOpen ||
      spaceModal.open ||
      categoryModal.open ||
      linkModal.open
    ) {
      return;
    }
    const target = e.target as HTMLElement | null;
    if (!target) return;
    if (
      target.closest(
        'a, button, input, textarea, select, label, [role="dialog"], [role="button"], [role="menu"], [data-zen-ignore="true"]'
      )
    ) {
      return;
    }
    window.getSelection()?.removeAllRanges();
    toggleZenMode();
  };

  const topActionBtnClass = hasWallpaper
    ? 'border-white/20 bg-black/30 text-white/80 backdrop-blur-md hover:border-white/40 hover:bg-black/45 hover:text-white'
    : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100';

  return (
    <I18nContext.Provider value={i18nValue}>
      <div
        onDoubleClick={handleCanvasDoubleClick}
        className="relative min-h-screen w-full text-zinc-900 dark:text-zinc-100"
      >
        <BackgroundLayer
          isDark={isDark}
          preset={preset}
          wallpaperUrl={wallpaperUrl}
          wallpaper={settings.wallpaper}
        />

        {/* Top-right subtle controls */}
        <div
          data-zen-ignore="true"
          className={`fixed right-4 top-4 z-20 flex items-center gap-1.5 transition-opacity duration-200 ${
            isZen
              ? 'opacity-45 hover:opacity-100 focus-within:opacity-100'
              : 'opacity-100'
          }`}
        >
          {!isZen && (
            <>
              <button
                type="button"
                onClick={() => setReadingOpen(true)}
                title={i18nValue.t.readingListTitle}
                aria-label={i18nValue.t.readingListTitle}
                className={`relative flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
              >
                <Bookmark size={15} strokeWidth={1.85} trigger="parent" />
                {unreadReadingCount > 0 && (
                  <span className="cove-accent-solid pointer-events-none absolute -right-1.5 -top-1.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 font-mono text-[10px] font-medium leading-none shadow-xs">
                    {unreadReadingCount > 99 ? '99+' : unreadReadingCount}
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() =>
                  setLinkModal({
                    open: true,
                    target: 'pinned',
                    categoryId: '',
                    link: null,
                  })
                }
                title={i18nValue.t.addPinned}
                aria-label={i18nValue.t.addPinned}
                className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
              >
                <Plus size={15} strokeWidth={1.85} trigger="parent" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setCategoryModal({ open: true, category: null })
                }
                title={i18nValue.t.addCategory}
                aria-label={i18nValue.t.addCategory}
                className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
              >
                <FolderPlus size={15} strokeWidth={1.85} trigger="parent" />
              </button>
            </>
          )}
          <button
            type="button"
            onClick={toggleZenMode}
            title={
              isZen ? i18nValue.t.exitZenMode : i18nValue.t.enterZenMode
            }
            aria-label={
              isZen ? i18nValue.t.exitZenMode : i18nValue.t.enterZenMode
            }
            aria-pressed={isZen}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
          >
            {isZen ? (
              <Eye className="h-[15px] w-[15px]" strokeWidth={1.85} />
            ) : (
              <EyeOff className="h-[15px] w-[15px]" strokeWidth={1.85} />
            )}
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={i18nValue.t.settings}
            aria-label={i18nValue.t.settings}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
          >
            <Settings size={15} strokeWidth={1.85} trigger="parent" />
          </button>
        </div>

        {/* Left-rail SpaceNav renders outside main flow when position === 'left' */}
        {!isZen && isLeftRail && (
          <div data-zen-ignore="true" className="cove-animate-fade-in">
            <SpaceNav
              spaces={spaces}
              activeSpaceId={activeSpace.id}
              position="left"
              hasWallpaper={hasWallpaper}
              onSelect={selectSpace}
              onAdd={() => setSpaceModal({ open: true, space: null })}
              onEdit={(sp) => setSpaceModal({ open: true, space: sp })}
            />
          </div>
        )}

        {/* Main Canvas */}
        <main
          className={`mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 transition-[padding] duration-300 ease-out sm:px-8 ${
            isZen
              ? 'pb-20 pt-[26vh] sm:pt-[28vh]'
              : `pb-14 pt-10 sm:pt-12 ${isLeftRail ? 'md:pl-24' : ''}`
          }`}
        >
          {/* Clock */}
          <ClockHeader
            clock={settings.clock}
            locale={settings.locale}
            hasWallpaper={hasWallpaper}
          />

          {/* Search Bar */}
          {settings.showSearchBar && (
            <div
              data-zen-ignore="true"
              className={settings.clock.show ? 'mt-5' : 'mt-4'}
            >
              <SearchBar
                engines={searchEngines}
                activeEngineId={settings.activeSearchEngineId}
                onSelectEngine={(id) =>
                  updateSettings({ activeSearchEngineId: id })
                }
                hasWallpaper={hasWallpaper}
                autoFocus={settings.autoFocusSearch}
                openInNewTab={settings.openSearchInNewTab}
                linkOpenInNewTab={settings.openInNewTab}
                spaces={spaces}
                readingList={readingList}
              />
            </div>
          )}

          {/* Centered SpaceNav when position === 'center' */}
          {!isZen && !isLeftRail && (
            <div className="cove-animate-fade-up mt-4 flex justify-center">
              <div data-zen-ignore="true">
                <SpaceNav
                  spaces={spaces}
                  activeSpaceId={activeSpace.id}
                  position="center"
                  hasWallpaper={hasWallpaper}
                  onSelect={selectSpace}
                  onAdd={() => setSpaceModal({ open: true, space: null })}
                  onEdit={(sp) => setSpaceModal({ open: true, space: sp })}
                />
              </div>
            </div>
          )}

          {/* Unified Pinned Strip + Multi-Column Categorized Links (cross-container DnD) */}
          {!isZen && (
            <div className="cove-animate-fade-up mt-4 w-full">
              <CategoryBoard
              pinned={activeSpace.pinned}
              categories={activeSpace.categories}
              columns={settings.columns}
              openInNewTab={settings.openInNewTab}
              hasWallpaper={hasWallpaper}
              hasGlassCard={hasGlassCard}
              cardOpacity={settings.wallpaper.cardOpacity}
              cardStyle={settings.cardStyle}
            cardHeight={settings.cardHeight}
              pinnedStyle={settings.pinnedStyle}
              density={settings.density}
              rowGap={settings.rowGap}
              isDark={isDark}
              onChangeSpaceContent={setSpaceContent}
              onAddPinned={() =>
                setLinkModal({
                  open: true,
                  target: 'pinned',
                  categoryId: '',
                  link: null,
                })
              }
              onEditPinned={(link) =>
                setLinkModal({
                  open: true,
                  target: 'pinned',
                  categoryId: '',
                  link,
                })
              }
              onAddCategory={() =>
                setCategoryModal({ open: true, category: null })
              }
              onEditCategory={(cat) =>
                setCategoryModal({ open: true, category: cat })
              }
              onToggleCollapse={toggleCategoryCollapse}
              onAddLink={(categoryId) =>
                setLinkModal({
                  open: true,
                  target: 'category',
                  categoryId,
                  link: null,
                })
              }
              onEditLink={(categoryId, link) =>
                setLinkModal({
                  open: true,
                  target: 'category',
                  categoryId,
                  link,
                })
              }
            />
            </div>
          )}
        </main>

        {/* Modals & Settings Drawer */}
        <SpaceModal
          open={spaceModal.open}
          initialSpace={spaceModal.space}
          canDelete={spaces.length > 1}
          onClose={() => setSpaceModal({ open: false, space: null })}
          onSubmit={(title, icon) => {
            if (spaceModal.space) {
              updateSpace(spaceModal.space.id, title, icon);
            } else {
              addSpace(title, icon);
            }
          }}
          onDelete={
            spaceModal.space
              ? () => deleteSpace(spaceModal.space!.id)
              : undefined
          }
        />

        <CategoryModal
          open={categoryModal.open}
          initialCategory={categoryModal.category}
          onClose={() => setCategoryModal({ open: false, category: null })}
          onSubmit={(title, icon) => {
            if (categoryModal.category) {
              updateCategory(categoryModal.category.id, title, icon);
            } else {
              addCategory(title, icon);
            }
          }}
          onDelete={
            categoryModal.category
              ? () => deleteCategory(categoryModal.category!.id)
              : undefined
          }
        />

        <LinkModal
          open={linkModal.open}
          initialLink={linkModal.link}
          onClose={() =>
            setLinkModal({
              open: false,
              target: 'category',
              categoryId: '',
              link: null,
            })
          }
          onSubmit={(payload) => {
            if (linkModal.target === 'pinned') {
              if (linkModal.link) {
                updatePinnedLink(linkModal.link.id, payload);
              } else {
                addPinnedLink(payload);
              }
            } else if (linkModal.link) {
              updateLink(linkModal.categoryId, linkModal.link.id, payload);
            } else {
              addLink(linkModal.categoryId, payload);
            }
          }}
          onDelete={
            linkModal.link
              ? () => {
                  if (linkModal.target === 'pinned') {
                    deletePinnedLink(linkModal.link!.id);
                  } else {
                    deleteLink(linkModal.categoryId, linkModal.link!.id);
                  }
                }
              : undefined
          }
        />

        <ReadingListDrawer
          open={readingOpen}
          items={readingList}
          onClose={() => setReadingOpen(false)}
          onAdd={addReadingItem}
          onToggleRead={toggleReadingItemRead}
          onDelete={deleteReadingItem}
          onClearRead={clearReadItems}
        />

        <SettingsModal
          open={settingsOpen}
          data={data}
          isDark={isDark}
          wallpaperUrl={wallpaperUrl}
          onClose={() => setSettingsOpen(false)}
          onUpdateSettings={updateSettings}
          onAddSearchEngine={addSearchEngine}
          onDeleteSearchEngine={deleteSearchEngine}
          onUploadWallpaper={uploadWallpaper}
          onRemoveWallpaper={removeWallpaper}
          onImportData={importData}
          onResetDefaults={resetToDefaults}
        />
      </div>
    </I18nContext.Provider>
  );
}
export default App;
