import { useEffect, useState } from 'react';
import {
  FONT_SIZE_ROOT_PERCENT,
  resolveAccentTokens,
  resolveCornerRadiusTokens,
} from '../constants/appearance';
import { resolveFontFamily } from '../constants/fonts';
import { getThemePreset } from '../constants/themes';
import type {
  AccentColorId,
  FontPresetId,
  FontSizePreset,
  ThemeMode,
} from '../types';

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function useTheme(
  mode: ThemeMode,
  presetId: string,
  fontPreset: FontPresetId = 'system',
  customFont = '',
  accentColor: AccentColorId = 'mono',
  cornerRadius = 8,
  fontSize: FontSizePreset = 'md'
) {
  const [systemDark, setSystemDark] = useState(getSystemPrefersDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const isDark = mode === 'dark' || (mode === 'system' && systemDark);
  const preset = getThemePreset(presetId);
  const fontFamily = resolveFontFamily(fontPreset, customFont);
  const accent = resolveAccentTokens(accentColor, isDark);
  const radius = resolveCornerRadiusTokens(cornerRadius);
  const rootFontSize =
    FONT_SIZE_ROOT_PERCENT[fontSize] ?? FONT_SIZE_ROOT_PERCENT.md;

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    const fallback = isDark ? preset.darkFallback : preset.lightFallback;
    root.style.background = fallback;
    root.style.fontSize = rootFontSize;
    root.style.setProperty('--cove-font', fontFamily);
    root.style.setProperty('--cove-accent', accent.bg);
    root.style.setProperty('--cove-accent-fg', accent.fg);
    root.style.setProperty('--cove-radius-card', radius.card);
    root.style.setProperty('--cove-radius-ctrl', radius.ctrl);

    try {
      localStorage.setItem(
        'cove_boot_theme',
        JSON.stringify({ mode, bg: fallback, font: fontFamily })
      );
    } catch {
      // ignore
    }
  }, [isDark, mode, preset, fontFamily, accent, radius, rootFontSize]);

  return { isDark, preset };
}
