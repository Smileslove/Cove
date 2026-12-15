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
  /** Preview swatch gradient */
  swatchLight: string;
  swatchDark: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: 'alabaster',
    nameZh: '静谧素白',
    nameEn: 'Alabaster',
    lightBg:
      'radial-gradient(ellipse 80% 60% at 50% -10%, rgba(99, 102, 241, 0.08), transparent 70%), linear-gradient(180deg, #f8f9fb 0%, #f1f3f6 100%)',
    darkBg:
      'radial-gradient(ellipse 80% 55% at 50% -15%, rgba(99, 102, 241, 0.14), transparent 70%), linear-gradient(180deg, #0b0d12 0%, #10131a 100%)',
    lightFallback: '#f5f6f9',
    darkFallback: '#0b0d12',
    swatchLight: 'linear-gradient(135deg, #ffffff 0%, #e5e7eb 100%)',
    swatchDark: 'linear-gradient(135deg, #181c26 0%, #0b0d12 100%)',
  },
  {
    id: 'mist',
    nameZh: '晨雾青蓝',
    nameEn: 'Nordic Mist',
    lightBg:
      'radial-gradient(ellipse 90% 70% at 20% 0%, rgba(56, 189, 248, 0.14), transparent 60%), radial-gradient(ellipse 70% 60% at 85% 15%, rgba(129, 140, 248, 0.12), transparent 60%), linear-gradient(180deg, #f2f7fb 0%, #e9f0f7 100%)',
    darkBg:
      'radial-gradient(ellipse 90% 70% at 20% 0%, rgba(56, 189, 248, 0.15), transparent 60%), radial-gradient(ellipse 70% 60% at 85% 20%, rgba(99, 102, 241, 0.14), transparent 60%), linear-gradient(180deg, #09111a 0%, #0d1622 100%)',
    lightFallback: '#eef4fa',
    darkFallback: '#09111a',
    swatchLight: 'linear-gradient(135deg, #e0f2fe 0%, #e0e7ff 100%)',
    swatchDark: 'linear-gradient(135deg, #0c2238 0%, #111827 100%)',
  },
  {
    id: 'warm-paper',
    nameZh: '暖调沙纸',
    nameEn: 'Warm Sand',
    lightBg:
      'radial-gradient(ellipse 80% 60% at 75% 0%, rgba(251, 146, 60, 0.11), transparent 65%), linear-gradient(180deg, #faf7f2 0%, #f3ede4 100%)',
    darkBg:
      'radial-gradient(ellipse 80% 60% at 75% 0%, rgba(217, 119, 6, 0.13), transparent 65%), linear-gradient(180deg, #14110f 0%, #1a1613 100%)',
    lightFallback: '#f7f3ec',
    darkFallback: '#14110f',
    swatchLight: 'linear-gradient(135deg, #fef3c7 0%, #f5ebe0 100%)',
    swatchDark: 'linear-gradient(135deg, #29211a 0%, #14110f 100%)',
  },
  {
    id: 'sage',
    nameZh: '林间鼠尾草',
    nameEn: 'Sage Meadow',
    lightBg:
      'radial-gradient(ellipse 85% 65% at 15% 5%, rgba(16, 185, 129, 0.11), transparent 65%), linear-gradient(180deg, #f3f8f5 0%, #e9f2ed 100%)',
    darkBg:
      'radial-gradient(ellipse 85% 65% at 15% 5%, rgba(16, 185, 129, 0.14), transparent 65%), linear-gradient(180deg, #0a1411 0%, #0f1b17 100%)',
    lightFallback: '#eef5f1',
    darkFallback: '#0a1411',
    swatchLight: 'linear-gradient(135deg, #d1fae5 0%, #ecfdf5 100%)',
    swatchDark: 'linear-gradient(135deg, #0c2920 0%, #0a1411 100%)',
  },
  {
    id: 'dusk',
    nameZh: '暮色微光',
    nameEn: 'Twilight Dusk',
    lightBg:
      'radial-gradient(ellipse 80% 60% at 80% 0%, rgba(244, 114, 182, 0.12), transparent 60%), radial-gradient(ellipse 80% 60% at 15% 10%, rgba(167, 139, 250, 0.12), transparent 60%), linear-gradient(180deg, #faf5fb 0%, #f3edf7 100%)',
    darkBg:
      'radial-gradient(ellipse 80% 60% at 80% 0%, rgba(236, 72, 153, 0.13), transparent 60%), radial-gradient(ellipse 80% 60% at 15% 10%, rgba(139, 92, 246, 0.15), transparent 60%), linear-gradient(180deg, #120d17 0%, #17111f 100%)',
    lightFallback: '#f6f0f9',
    darkFallback: '#120d17',
    swatchLight: 'linear-gradient(135deg, #fce7f3 0%, #ede9fe 100%)',
    swatchDark: 'linear-gradient(135deg, #2e1636 0%, #120d17 100%)',
  },
  {
    id: 'obsidian',
    nameZh: '纯粹炭墨',
    nameEn: 'Pure Ink',
    lightBg: '#ffffff',
    darkBg: '#09090b',
    lightFallback: '#ffffff',
    darkFallback: '#09090b',
    swatchLight: 'linear-gradient(135deg, #ffffff 48%, #d4d4d8 100%)',
    swatchDark: 'linear-gradient(135deg, #09090b 55%, #27272a 100%)',
  },
];

export function getThemePreset(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}
