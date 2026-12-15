import { FolderPlus, Settings } from 'lucide-react';
import { useMemo, useState } from 'react';
import { BackgroundLayer } from './components/BackgroundLayer';
import { CategoryBoard } from './components/CategoryBoard';
import { CategoryModal } from './components/CategoryModal';
import { ClockHeader } from './components/ClockHeader';
import { LinkModal } from './components/LinkModal';
import { SearchBar } from './components/SearchBar';
import { SettingsDrawer } from './components/SettingsDrawer';
import { useCoveStore } from './hooks/useCoveStore';
import { useTheme } from './hooks/useTheme';
import { LOCALES } from './i18n/locales';
import { I18nContext } from './i18n/useI18n';
import type { Category, LinkItem } from './types';

export function App() {
  const {
    data,
    wallpaperUrl,
    updateSettings,
    addCategory,
    updateCategory,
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

  const { settings, searchEngines, categories } = data;
  const { isDark, preset } = useTheme(settings.themeMode, settings.themePresetId);
  const hasWallpaper = settings.wallpaper.enabled && Boolean(wallpaperUrl);

  const i18nValue = useMemo(
    () => ({
      locale: settings.locale,
      t: LOCALES[settings.locale] ?? LOCALES['zh-CN'],
    }),
    [settings.locale]
  );

  const [settingsOpen, setSettingsOpen] = useState(false);

  const [categoryModal, setCategoryModal] = useState<{
    open: boolean;
    category: Category | null;
  }>({ open: false, category: null });

  const [linkModal, setLinkModal] = useState<{
    open: boolean;
    categoryId: string;
    link: LinkItem | null;
  }>({ open: false, categoryId: '', link: null });

  return (
    <I18nContext.Provider value={i18nValue}>
      <div className="relative min-h-screen w-full text-slate-900 dark:text-slate-100">
        <BackgroundLayer
          isDark={isDark}
          preset={preset}
          wallpaperUrl={wallpaperUrl}
          wallpaper={settings.wallpaper}
        />

        {/* Top-right subtle controls */}
        <div className="fixed right-5 top-5 z-20 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => setCategoryModal({ open: true, category: null })}
            title={i18nValue.t.addCategory}
            aria-label={i18nValue.t.addCategory}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
              hasWallpaper
                ? 'border-white/20 bg-black/20 text-white/85 backdrop-blur-md hover:bg-black/35 hover:text-white'
                : 'border-slate-200/70 bg-white/60 text-slate-500 backdrop-blur-md hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
            }`}
          >
            <FolderPlus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            title={i18nValue.t.settings}
            aria-label={i18nValue.t.settings}
            className={`flex h-9 w-9 items-center justify-center rounded-xl border transition-all ${
              hasWallpaper
                ? 'border-white/20 bg-black/20 text-white/85 backdrop-blur-md hover:bg-black/35 hover:text-white'
                : 'border-slate-200/70 bg-white/60 text-slate-500 backdrop-blur-md hover:bg-white hover:text-slate-900 dark:border-white/10 dark:bg-white/[0.04] dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
            }`}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        {/* Main Canvas */}
        <main className="mx-auto flex min-h-screen w-full max-w-6xl flex-col px-5 pb-16 pt-16 sm:px-8 sm:pt-20">
          {/* Clock */}
          <ClockHeader
            clock={settings.clock}
            locale={settings.locale}
            hasWallpaper={hasWallpaper}
          />

          {/* Search Bar */}
          <div className={settings.clock.show ? 'mt-7 mb-10' : 'mt-6 mb-10'}>
            <SearchBar
              engines={searchEngines}
              activeEngineId={settings.activeSearchEngineId}
              onSelectEngine={(id) =>
                updateSettings({ activeSearchEngineId: id })
              }
              hasWallpaper={hasWallpaper}
            />
          </div>

          {/* Multi-Column Categorized Links */}
          <div className="w-full">
            <CategoryBoard
              categories={categories}
              columns={settings.columns}
              openInNewTab={settings.openInNewTab}
              hasWallpaper={hasWallpaper}
              cardOpacity={settings.wallpaper.cardOpacity}
              isDark={isDark}
              onChangeCategories={setCategories}
              onAddCategory={() =>
                setCategoryModal({ open: true, category: null })
              }
              onEditCategory={(cat) =>
                setCategoryModal({ open: true, category: cat })
              }
              onAddLink={(categoryId) =>
                setLinkModal({ open: true, categoryId, link: null })
              }
              onEditLink={(categoryId, link) =>
                setLinkModal({ open: true, categoryId, link })
              }
            />
          </div>
        </main>

        {/* Modals & Settings Drawer */}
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
            setLinkModal({ open: false, categoryId: '', link: null })
          }
          onSubmit={(payload) => {
            if (linkModal.link) {
              updateLink(linkModal.categoryId, linkModal.link.id, payload);
            } else {
              addLink(linkModal.categoryId, payload);
            }
          }}
          onDelete={
            linkModal.link
              ? () => deleteLink(linkModal.categoryId, linkModal.link!.id)
              : undefined
          }
        />

        <SettingsDrawer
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
