import type { AccentColorId, FontSizePreset } from '../types';

export interface AccentColorPreset {
  id: string;
  nameZh: string;
  nameEn: string;
  light: string;
  lightFg: string;
  dark: string;
  darkFg: string;
}

export const ACCENT_COLORS: AccentColorPreset[] = [
  {
    id: 'mono',
    nameZh: '极简黑白',
    nameEn: 'Mono',
    light: '#18181b',
    lightFg: '#ffffff',
    dark: '#f4f4f5',
    darkFg: '#09090b',
  },
  {
    id: 'blue',
    nameZh: '钴蓝',
    nameEn: 'Cobalt',
    light: '#2563eb',
    lightFg: '#ffffff',
    dark: '#3b82f6',
    darkFg: '#ffffff',
  },
  {
    id: 'sky',
    nameZh: '晴空青',
    nameEn: 'Sky',
    light: '#0284c7',
    lightFg: '#ffffff',
    dark: '#38bdf8',
    darkFg: '#082f49',
  },
  {
    id: 'indigo',
    nameZh: '靛紫',
    nameEn: 'Indigo',
    light: '#4f46e5',
    lightFg: '#ffffff',
    dark: '#6366f1',
    darkFg: '#ffffff',
  },
  {
    id: 'violet',
    nameZh: '薰衣草',
    nameEn: 'Violet',
    light: '#7c3aed',
    lightFg: '#ffffff',
    dark: '#a78bfa',
    darkFg: '#1e1b4b',
  },
  {
    id: 'emerald',
    nameZh: '翡翠',
    nameEn: 'Emerald',
    light: '#059669',
    lightFg: '#ffffff',
    dark: '#10b981',
    darkFg: '#042f2e',
  },
  {
    id: 'teal',
    nameZh: '松石绿',
    nameEn: 'Teal',
    light: '#0d9488',
    lightFg: '#ffffff',
    dark: '#2dd4bf',
    darkFg: '#042f2e',
  },
  {
    id: 'amber',
    nameZh: '琥珀',
    nameEn: 'Amber',
    light: '#d97706',
    lightFg: '#ffffff',
    dark: '#f59e0b',
    darkFg: '#1c1917',
  },
  {
    id: 'coral',
    nameZh: '珊瑚橙',
    nameEn: 'Coral',
    light: '#ea580c',
    lightFg: '#ffffff',
    dark: '#fb923c',
    darkFg: '#1c1917',
  },
  {
    id: 'rose',
    nameZh: '玫瑰',
    nameEn: 'Rose',
    light: '#e11d48',
    lightFg: '#ffffff',
    dark: '#f43f5e',
    darkFg: '#ffffff',
  },
];

export const CORNER_RADIUS_PRESETS = [
  { id: 'sharp', value: 4 },
  { id: 'default', value: 8 },
  { id: 'round', value: 14 },
] as const;

export function isCustomHexAccent(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

function hexLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) return 0.5;
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const toLinear = (v: number) =>
    v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function resolveAccentTokens(
  accentColor: AccentColorId,
  isDark: boolean
): { bg: string; fg: string } {
  if (isCustomHexAccent(accentColor)) {
    const lum = hexLuminance(accentColor);
    return {
      bg: accentColor,
      fg: lum > 0.45 ? '#09090b' : '#ffffff',
    };
  }
  const preset =
    ACCENT_COLORS.find((a) => a.id === accentColor) ?? ACCENT_COLORS[0];
  return {
    bg: isDark ? preset.dark : preset.light,
    fg: isDark ? preset.darkFg : preset.lightFg,
  };
}

export function resolveCornerRadiusTokens(radiusPx: number): {
  card: string;
  ctrl: string;
} {
  const clamped = Number.isFinite(radiusPx)
    ? Math.max(0, Math.min(20, Math.round(radiusPx)))
    : 8;
  return {
    card: `${clamped}px`,
    ctrl: `${Math.max(0, Math.round(clamped * 0.72))}px`,
  };
}

export const FONT_SIZE_ROOT_PERCENT: Record<FontSizePreset, string> = {
  sm: '93.75%', // 15px base
  md: '100%', // 16px base
  lg: '106.25%', // 17px base
};
