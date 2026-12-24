export type Locale = 'zh-CN' | 'en-US';

export type ThemeMode = 'system' | 'light' | 'dark';

export type AccentColorId = string; // preset id ('mono' | 'blue' | ...) or '#RRGGBB'

export type FontSizePreset = 'sm' | 'md' | 'lg';

export type SpaceNavPosition = 'center' | 'left';

export type CardStyle = 'card' | 'minimal';
export type CardHeightMode = 'bento' | 'auto';

export type PinnedStyle = 'compact' | 'icon';

export type ListDensity = 'compact' | 'normal' | 'relaxed';

export type FontPresetId = 'system' | 'sans' | 'mono' | 'serif' | 'rounded';

export type ClockStyle = 'minimal' | 'flip' | 'dot-matrix' | 'pixel' | 'analog';

export type ClockFontWeight = 'light' | 'normal' | 'bold';

export type IconSpec =
  | { type: 'auto' }
  | { type: 'kubai'; name: string; color?: string }
  | { type: 'lucide'; name: string; color?: string }
  | { type: 'brand'; slug: string; color?: string }
  | { type: 'monogram'; text?: string; color?: string };

export interface LinkItem {
  id: string;
  title: string;
  shortTitle?: string;
  url: string;
  icon: IconSpec;
}

export interface ReadingItem {
  id: string;
  title: string;
  url: string;
  createdAt: number;
  readAt?: number;
}

export interface Category {
  id: string;
  title: string;
  icon?: string; // Optional Lucide icon name
  collapsed?: boolean;
  column?: number; // 0-based preferred column index for multi-column stacking
  items: LinkItem[];
}

export interface Space {
  id: string;
  title: string;
  icon?: string; // Optional Lucide icon name
  pinned: LinkItem[];
  categories: Category[];
}

export interface SearchEngine {
  id: string;
  name: string;
  urlTemplate: string; // e.g. https://www.google.com/search?q=%s
  iconSlug?: string; // Optional simple-icons slug
  isCustom?: boolean;
}

export type WallpaperMode = 'none' | 'gradient' | 'image';

export interface CustomGradientConfig {
  from: string;
  to: string;
  angle: number; // 0 - 360
}

export interface WallpaperConfig {
  enabled: boolean;
  mode: WallpaperMode;
  gradientId: string; // light-mode preset id or 'custom'
  darkGradientId: string; // dark-mode preset id or 'custom'
  customGradient: CustomGradientConfig;
  darkCustomGradient: CustomGradientConfig;
  grain: boolean;
  animate: boolean;
  blur: number; // 0 - 24 px
  scrim: number; // 0 - 75 (%)
  cardOpacity: number; // 35 - 95 (%)
}

export interface ClockConfig {
  show: boolean;
  style: ClockStyle;
  use24Hour: boolean;
  showDate: boolean;
  showSeconds: boolean;
  useCustomFont: boolean;
  fontPreset: FontPresetId;
  customFont: string;
  fontWeight?: ClockFontWeight;
  matrixColor?: string;
}

export interface AppSettings {
  locale: Locale;
  themeMode: ThemeMode;
  themePresetId: string;
  accentColor: AccentColorId;
  cornerRadius: number; // 0 - 20 px
  fontSize: FontSizePreset;
  fontPreset: FontPresetId;
  customFont: string;
  pageTitle: string;
  showSearchBar: boolean;
  autoFocusSearch: boolean;
  zenMode: boolean;
  openInNewTab: boolean;
  openSearchInNewTab: boolean;
  columns: 'auto' | 2 | 3 | 4;
  spaceNavPosition: SpaceNavPosition;
  cardStyle: CardStyle;
  cardHeight: CardHeightMode;
  pinnedStyle: PinnedStyle;
  density: ListDensity;
  rowGap: number; // 0 - 16 px
  activeSpaceId: string;
  clock: ClockConfig;
  wallpaper: WallpaperConfig;
  activeSearchEngineId: string;
}

export interface CoveData {
  version: number;
  settings: AppSettings;
  searchEngines: SearchEngine[];
  spaces: Space[];
  readingList: ReadingItem[];
}
