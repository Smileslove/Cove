export interface ThemePreset {
  id: string;
  nameZh: string;
  nameEn: string;
  /** CSS background value in light mode */
  lightBg: string;
  /** CSS background value in dark mode */
  darkBg: string;
  /** Solid fallback color for zero-flash html background */
  lightFallback: string;
  darkFallback: string;
  /** Preview swatch */
  swatchLight: string;
  swatchDark: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'alabaster',
    nameZh: '纯粹锌灰',
    nameEn: 'Vercel Zinc',
    lightBg: '#fafafa',
    darkBg: '#09090b',
    lightFallback: '#fafafa',
    darkFallback: '#09090b',
    swatchLight: '#fafafa',
    swatchDark: '#09090b',
  },
  {
    id: 'obsidian',
    nameZh: '极简纯白 / 纯黑',
    nameEn: 'Pure Mono',
    lightBg: '#ffffff',
    darkBg: '#000000',
    lightFallback: '#ffffff',
    darkFallback: '#000000',
    swatchLight: '#ffffff',
    swatchDark: '#000000',
  },
  {
    id: 'mist',
    nameZh: '冷峻石板',
    nameEn: 'Linear Slate',
    lightBg: '#f6f8fa',
    darkBg: '#0b0e14',
    lightFallback: '#f6f8fa',
    darkFallback: '#0b0e14',
    swatchLight: '#f1f5f9',
    swatchDark: '#0f172a',
  },
  {
    id: 'warm-paper',
    nameZh: '建筑暖灰',
    nameEn: 'Warm Stone',
    lightBg: '#f7f6f3',
    darkBg: '#11100f',
    lightFallback: '#f7f6f3',
    darkFallback: '#11100f',
    swatchLight: '#f5f5f4',
    swatchDark: '#1c1917',
  },
  {
    id: 'sage',
    nameZh: '幽暗青墨',
    nameEn: 'Deep Pine',
    lightBg: '#f4f7f5',
    darkBg: '#090e0c',
    lightFallback: '#f4f7f5',
    darkFallback: '#090e0c',
    swatchLight: '#ecfdf5',
    swatchDark: '#0c1a14',
  },
  {
    id: 'dusk',
    nameZh: '极客炭紫',
    nameEn: 'Raycast Ink',
    lightBg: '#f6f5f9',
    darkBg: '#0c0a12',
    lightFallback: '#f6f5f9',
    darkFallback: '#0c0a12',
    swatchLight: '#f3f0ff',
    swatchDark: '#161124',
  },
];

export function getThemePreset(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}
