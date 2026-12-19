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
    swatchLight: '#f4f4f5',
    swatchDark: '#141417',
  },
  {
    id: 'obsidian',
    nameZh: '极简纯白',
    nameEn: 'Pure Mono',
    lightBg: '#ffffff',
    darkBg: '#000000',
    lightFallback: '#ffffff',
    darkFallback: '#000000',
    swatchLight: '#ffffff',
    swatchDark: '#050505',
  },
  {
    id: 'mist',
    nameZh: '冷峻石板',
    nameEn: 'Linear Slate',
    lightBg: '#f1f5f9',
    darkBg: '#0f172a',
    lightFallback: '#f1f5f9',
    darkFallback: '#0f172a',
    swatchLight: '#e8eff6',
    swatchDark: '#162238',
  },
  {
    id: 'warm-paper',
    nameZh: '建筑暖灰',
    nameEn: 'Warm Stone',
    lightBg: '#f5f3ef',
    darkBg: '#141210',
    lightFallback: '#f5f3ef',
    darkFallback: '#141210',
    swatchLight: '#efeae2',
    swatchDark: '#211d19',
  },
  {
    id: 'oat-cream',
    nameZh: '燕麦奶油',
    nameEn: 'Oat Cream',
    lightBg: '#f7f1e6',
    darkBg: '#1c1712',
    lightFallback: '#f7f1e6',
    darkFallback: '#1c1712',
    swatchLight: '#f3e9d8',
    swatchDark: '#2b221a',
  },
  {
    id: 'morandi-blue',
    nameZh: '莫兰迪雾蓝',
    nameEn: 'Mist Blue',
    lightBg: '#e9f0f7',
    darkBg: '#0f1b2b',
    lightFallback: '#e9f0f7',
    darkFallback: '#0f1b2b',
    swatchLight: '#dce8f5',
    swatchDark: '#182b45',
  },
  {
    id: 'celadon-jade',
    nameZh: '天青豆沙',
    nameEn: 'Celadon Mist',
    lightBg: '#e7f2ec',
    darkBg: '#0e1d18',
    lightFallback: '#e7f2ec',
    darkFallback: '#0e1d18',
    swatchLight: '#d8ebe1',
    swatchDark: '#162f26',
  },
  {
    id: 'sage',
    nameZh: '幽暗青墨',
    nameEn: 'Deep Pine',
    lightBg: '#eef4f0',
    darkBg: '#0c1713',
    lightFallback: '#eef4f0',
    darkFallback: '#0c1713',
    swatchLight: '#e0ede5',
    swatchDark: '#13261f',
  },
  {
    id: 'blush-clay',
    nameZh: '烟粉陶土',
    nameEn: 'Blush Clay',
    lightBg: '#f6ecee',
    darkBg: '#1d1216',
    lightFallback: '#f6ecee',
    darkFallback: '#1d1216',
    swatchLight: '#f1dfe3',
    swatchDark: '#2f1c23',
  },
  {
    id: 'lavender-milk',
    nameZh: '雾紫丁香',
    nameEn: 'Soft Lilac',
    lightBg: '#efeaf8',
    darkBg: '#171226',
    lightFallback: '#efeaf8',
    darkFallback: '#171226',
    swatchLight: '#e5dcf6',
    swatchDark: '#251d3d',
  },
  {
    id: 'dusk',
    nameZh: '极客炭紫',
    nameEn: 'Raycast Ink',
    lightBg: '#f3f1f8',
    darkBg: '#130f1e',
    lightFallback: '#f3f1f8',
    darkFallback: '#130f1e',
    swatchLight: '#e9e4f5',
    swatchDark: '#1f1833',
  },
  {
    id: 'sand-dune',
    nameZh: '暖杏沙丘',
    nameEn: 'Warm Apricot',
    lightBg: '#f7ece2',
    darkBg: '#1e1510',
    lightFallback: '#f7ece2',
    darkFallback: '#1e1510',
    swatchLight: '#f2e0d0',
    swatchDark: '#302119',
  },
];

export function getThemePreset(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}
