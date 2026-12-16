import { FolderPlus, Pin, Settings } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BackgroundLayer } from './components/BackgroundLayer';
import { CategoryBoard } from './components/CategoryBoard';
import { CategoryModal } from './components/CategoryModal';
import { ClockHeader } from './components/ClockHeader';
import { LinkModal } from './components/LinkModal';
import { PinnedStrip } from './components/PinnedStrip';
import { SearchBar } from './components/SearchBar';
import { SettingsModal } from './components/SettingsModal';
import { SpaceModal } from './components/SpaceModal';
import { SpaceNav } from './components/SpaceNav';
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
    setCategories,
    addLink,
    updateLink,
    deleteLink,
    addSearchEngine,
    deleteSearchEngine,
    uploadWallpaper,
    removeWallpaper,
    importData,
    resetToDefaults,
  } = useCoveStore();

  const { settings, searchEngines, spaces } = data;
  const { isDark, preset } = useTheme(
    settings.themeMode,
    settings.themePresetId,
    settings.fontPreset,
    settings.customFont
  );
  const hasWallpaper = settings.wallpaper.enabled && Boolean(wallpaperUrl);
  const isLeftRail = settings.spaceNavPosition === 'left';

  const i18nValue = useMemo(
    () => ({
      locale: settings.locale,
      t: LOCALES[settings.locale] ?? LOCALES['zh-CN'],
    }),
    [settings.locale]
  );

  const [settingsOpen, setSettingsOpen] = useState(false);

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
            <Pin className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setCategoryModal({ open: true, category: null })}
            title={i18nValue.t.addCategory}
            aria-label={i18nValue.t.addCategory}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
          >
            <FolderPlus className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={i18nValue.t.settings}
            aria-label={i18nValue.t.settings}
            className={`flex h-8 w-8 items-center justify-center rounded-md border transition-colors ${topActionBtnClass}`}
          >
            <Settings className="h-3.5 w-3.5" />
          </button>
        </div>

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
          <div className={settings.clock.show ? 'mt-5' : 'mt-4'}>
            <SearchBar
              engines={searchEngines}
              activeEngineId={settings.activeSearchEngineId}
              onSelectEngine={(id) =>
                updateSettings({ activeSearchEngineId: id })
              }
              hasWallpaper={hasWallpaper}
            />
          </div>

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

          {/* Ungrouped Pinned Quick Strip */}
          {activeSpace.pinned.length > 0 && (
            <div className="mt-3.5">
              <PinnedStrip
                items={activeSpace.pinned}
                openInNewTab={settings.openInNewTab}
                hasWallpaper={hasWallpaper}
                onAdd={() =>
                  setLinkModal({
                    open: true,
                    target: 'pinned',
                    categoryId: '',
                    link: null,
                  })
                }
                onEdit={(link) =>
                  setLinkModal({
                    open: true,
                    target: 'pinned',
                    categoryId: '',
                    link,
                  })
                }
              />
            </div>
          )}

          {/* Multi-Column Categorized Links */}
          <div className="mt-6 w-full">
            <CategoryBoard
              categories={activeSpace.categories}
              columns={settings.columns}
              openInNewTab={settings.openInNewTab}
              hasWallpaper={hasWallpaper}
              cardOpacity={settings.wallpaper.cardOpacity}
              cardStyle={settings.cardStyle}
              isDark={isDark}
              onChangeCategories={setCategories}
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
