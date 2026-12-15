export type Locale = 'zh-CN' | 'en-US';

export type ThemeMode = 'system' | 'light' | 'dark';

export type IconSpec =
  | { type: 'auto' }
  | { type: 'lucide'; name: string; color?: string }
  | { type: 'brand'; slug: string; color?: string }
  | { type: 'monogram'; text?: string; color?: string };

export interface LinkItem {
  id: string;
  title: string;
  url: string;
  icon: IconSpec;
}

export interface Category {
  id: string;
  title: string;
  icon?: string; // Optional Lucide icon name
  items: LinkItem[];
}

export interface SearchEngine {
  id: string;
  name: string;
  urlTemplate: string; // e.g. https://www.google.com/search?q=%s
  iconSlug?: string; // Optional simple-icons slug
  isCustom?: boolean;
}

export interface WallpaperConfig {
  enabled: boolean;
  blur: number; // 0 - 24 px
  scrim: number; // 0 - 75 (%)
  cardOpacity: number; // 35 - 95 (%)
}

export interface ClockConfig {
  show: boolean;
  use24Hour: boolean;
  showDate: boolean;
  showSeconds: boolean;
}

export interface AppSettings {
  locale: Locale;
  themeMode: ThemeMode;
  themePresetId: string;
  openInNewTab: boolean;
  columns: 'auto' | 2 | 3 | 4;
  clock: ClockConfig;
  wallpaper: WallpaperConfig;
  activeSearchEngineId: string;
}

export interface CoveData {
  version: number;
  settings: AppSettings;
  searchEngines: SearchEngine[];
  categories: Category[];
}
