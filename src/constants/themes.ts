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
    nameZh: '晨曦柔雾',
    nameEn: 'Morning Silk',
    lightBg:
      'radial-gradient(ellipse 75% 55% at 15% 10%, rgba(165, 180, 252, 0.34), transparent 60%), radial-gradient(ellipse 65% 55% at 88% 12%, rgba(253, 186, 116, 0.24), transparent 58%), radial-gradient(ellipse 70% 60% at 50% 95%, rgba(196, 181, 253, 0.22), transparent 65%), linear-gradient(180deg, #f7f6f9 0%, #eff1f7 100%)',
    darkBg:
      'radial-gradient(ellipse 75% 55% at 18% 8%, rgba(99, 102, 241, 0.24), transparent 60%), radial-gradient(ellipse 65% 50% at 85% 15%, rgba(56, 189, 248, 0.16), transparent 58%), radial-gradient(ellipse 70% 55% at 50% 98%, rgba(168, 85, 247, 0.14), transparent 65%), linear-gradient(180deg, #090b11 0%, #0e111a 100%)',
    lightFallback: '#f3f2f8',
    darkFallback: '#090b11',
    swatchLight: 'linear-gradient(135deg, #e0e7ff 0%, #fef3c7 55%, #ede9fe 100%)',
    swatchDark: 'linear-gradient(135deg, #1e1b4b 0%, #0f172a 60%, #172554 100%)',
  },
  {
    id: 'mist',
    nameZh: '北欧冰湖',
    nameEn: 'Nordic Mist',
    lightBg:
      'radial-gradient(ellipse 85% 65% at 18% 5%, rgba(125, 211, 252, 0.34), transparent 60%), radial-gradient(ellipse 70% 60% at 86% 18%, rgba(165, 180, 252, 0.28), transparent 58%), radial-gradient(ellipse 60% 50% at 50% 95%, rgba(153, 246, 228, 0.2), transparent 60%), linear-gradient(180deg, #eef6fc 0%, #e6eff8 100%)',
    darkBg:
      'radial-gradient(ellipse 85% 65% at 20% 0%, rgba(56, 189, 248, 0.22), transparent 60%), radial-gradient(ellipse 70% 60% at 85% 20%, rgba(99, 102, 241, 0.2), transparent 60%), linear-gradient(180deg, #071019 0%, #0c1726 100%)',
    lightFallback: '#ebf3fa',
    darkFallback: '#071019',
    swatchLight: 'linear-gradient(135deg, #bae6fd 0%, #e0e7ff 100%)',
    swatchDark: 'linear-gradient(135deg, #0c4a6e 0%, #0f172a 100%)',
  },
  {
    id: 'warm-paper',
    nameZh: '暖调沙纸',
    nameEn: 'Warm Sand',
    lightBg:
      'radial-gradient(ellipse 80% 60% at 78% 6%, rgba(251, 191, 36, 0.24), transparent 62%), radial-gradient(ellipse 70% 55% at 18% 20%, rgba(251, 146, 60, 0.18), transparent 60%), linear-gradient(180deg, #faf6ef 0%, #f1e9dc 100%)',
    darkBg:
      'radial-gradient(ellipse 80% 60% at 75% 5%, rgba(217, 119, 6, 0.22), transparent 62%), radial-gradient(ellipse 65% 55% at 20% 85%, rgba(180, 83, 9, 0.16), transparent 60%), linear-gradient(180deg, #13100d 0%, #1b1612 100%)',
    lightFallback: '#f6f0e6',
    darkFallback: '#13100d',
    swatchLight: 'linear-gradient(135deg, #fde68a 0%, #f5ebe0 100%)',
    swatchDark: 'linear-gradient(135deg, #451a03 0%, #17120e 100%)',
  },
  {
    id: 'sage',
    nameZh: '林间鼠尾草',
    nameEn: 'Sage Meadow',
    lightBg:
      'radial-gradient(ellipse 85% 65% at 15% 5%, rgba(110, 231, 183, 0.28), transparent 62%), radial-gradient(ellipse 65% 55% at 85% 20%, rgba(167, 243, 208, 0.24), transparent 60%), linear-gradient(180deg, #f0f8f4 0%, #e5f1eb 100%)',
    darkBg:
      'radial-gradient(ellipse 85% 65% at 15% 5%, rgba(16, 185, 129, 0.22), transparent 62%), radial-gradient(ellipse 65% 55% at 85% 85%, rgba(20, 184, 166, 0.15), transparent 60%), linear-gradient(180deg, #08130f 0%, #0e1c17 100%)',
    lightFallback: '#ebf4ef',
    darkFallback: '#08130f',
    swatchLight: 'linear-gradient(135deg, #a7f3d0 0%, #ecfdf5 100%)',
    swatchDark: 'linear-gradient(135deg, #064e3b 0%, #08130f 100%)',
  },
  {
    id: 'dusk',
    nameZh: '暮色微光',
    nameEn: 'Twilight Dusk',
    lightBg:
      'radial-gradient(ellipse 80% 60% at 80% 5%, rgba(244, 114, 182, 0.26), transparent 60%), radial-gradient(ellipse 80% 60% at 15% 12%, rgba(167, 139, 250, 0.26), transparent 60%), linear-gradient(180deg, #faf3fa 0%, #f1eaf7 100%)',
    darkBg:
      'radial-gradient(ellipse 80% 60% at 80% 5%, rgba(236, 72, 153, 0.22), transparent 60%), radial-gradient(ellipse 80% 60% at 15% 12%, rgba(139, 92, 246, 0.24), transparent 60%), linear-gradient(180deg, #110b16 0%, #181022 100%)',
    lightFallback: '#f5eef8',
    darkFallback: '#110b16',
    swatchLight: 'linear-gradient(135deg, #fbcfe8 0%, #ddd6fe 100%)',
    swatchDark: 'linear-gradient(135deg, #4a1d6a 0%, #110b16 100%)',
  },
  {
    id: 'obsidian',
    nameZh: '纯粹炭墨',
    nameEn: 'Pure Ink',
    lightBg: 'linear-gradient(180deg, #fafafa 0%, #f2f2f4 100%)',
    darkBg: 'radial-gradient(ellipse 70% 50% at 50% 0%, rgba(255, 255, 255, 0.05), transparent 65%), #09090b',
    lightFallback: '#f6f6f7',
    darkFallback: '#09090b',
    swatchLight: 'linear-gradient(135deg, #ffffff 48%, #d4d4d8 100%)',
    swatchDark: 'linear-gradient(135deg, #27272a 0%, #09090b 100%)',
  },
];

export function getThemePreset(id: string): ThemePreset {
  return THEME_PRESETS.find((t) => t.id === id) ?? THEME_PRESETS[0];
}
