import Bookmark from 'kubai-icons-react/line/icons/bookmark';
import FolderPlus from 'kubai-icons-react/line/icons/folder-plus';
import Plus from 'kubai-icons-react/line/icons/plus';
import Settings from 'kubai-icons-react/line/icons/settings';
import { useEffect, useMemo, useState } from 'react';
import { BackgroundLayer } from './components/BackgroundLayer';
import { CategoryBoard } from './components/CategoryBoard';
import { CategoryModal } from './components/CategoryModal';
import { ClockHeader } from './components/ClockHeader';
import { GitHubIcon } from './components/GitHubIcon';
import { LinkModal } from './components/LinkModal';
import { ReadingListDrawer } from './components/ReadingListDrawer';
import { SearchBar } from './components/SearchBar';
import { SettingsModal } from './components/SettingsModal';
import { SpaceModal } from './components/SpaceModal';
import { SpaceNav } from './components/SpaceNav';
import { GITHUB_REPO_URL } from './constants/app';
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

  const topActionBtnClass = hasWallpaper
    ? 'border-white/20 bg-black/30 text-white/80 backdrop-blur-md hover:border-white/40 hover:bg-black/45 hover:text-white'
    : 'border-zinc-200 bg-white text-zinc-500 hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-400 dark:hover:border-zinc-600 dark:hover:text-zinc-100';

  return (
    <I18nContext.Provider value={i18nValue}>
      <div className="relative min-h-screen w-full text-zinc-900 dark:text-zinc-100">
        <BackgroundLayer
          isDark={isDark}
          preset={preset}
          wallpaperUrl={wallpaperUrl}
          wallpaper={settings.wallpaper}
        />

        {/* Top-right subtle controls */}
        <div className="fixed right-4 top-4 z-20 flex items-center gap-1.5">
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
            onClick={() => setCategoryModal({ open: true, category: null })}
            title={i18nValue.t.addCategory}
            aria-label={i18nValue.t.addCategory}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
          >
            <FolderPlus size={15} strokeWidth={1.85} trigger="parent" />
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

        {/* Bottom-right subtle open-source GitHub link */}
        <a
          href={GITHUB_REPO_URL}
          target="_blank"
          rel="noopener noreferrer"
          title={i18nValue.t.visitGithub}
          aria-label={i18nValue.t.visitGithub}
          className={`fixed bottom-4 right-4 z-10 flex h-8 w-8 items-center justify-center rounded-md border transition-all ${
            hasWallpaper
              ? 'border-white/15 bg-black/20 text-white/55 backdrop-blur-md hover:border-white/35 hover:bg-black/40 hover:text-white'
              : 'border-transparent text-zinc-400/70 hover:border-zinc-200 hover:bg-white/90 hover:text-zinc-900 dark:text-zinc-500/70 dark:hover:border-zinc-800 dark:hover:bg-[#111113]/90 dark:hover:text-zinc-100'
          }`}
        >
          <GitHubIcon className="h-3.5 w-3.5" />
        </a>

        {/* Left-rail SpaceNav renders outside main flow when position === 'left' */}
        {isLeftRail && (
          <SpaceNav
            spaces={spaces}
            activeSpaceId={activeSpace.id}
            position="left"
            hasWallpaper={hasWallpaper}
            onSelect={selectSpace}
            onAdd={() => setSpaceModal({ open: true, space: null })}
            onEdit={(sp) => setSpaceModal({ open: true, space: sp })}
          />
        )}

        {/* Main Canvas */}
        <main
          className={`mx-auto flex min-h-screen w-full max-w-7xl flex-col px-5 pb-14 pt-10 sm:px-8 sm:pt-12 ${
            isLeftRail ? 'md:pl-24' : ''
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
            <div className={settings.clock.show ? 'mt-5' : 'mt-4'}>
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
          {!isLeftRail && (
            <div className="mt-4">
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
          )}

          {/* Unified Pinned Strip + Multi-Column Categorized Links (cross-container DnD) */}
          <div className="mt-4 w-full">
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
