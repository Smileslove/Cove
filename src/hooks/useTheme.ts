import { useEffect, useState } from 'react';
import {
  FONT_SIZE_ROOT_PERCENT,
  resolveAccentTokens,
  resolveCornerRadiusTokens,
} from '../constants/appearance';
import { resolveFontFamily } from '../constants/fonts';
import {
  buildCustomGradientCss,
  getGradientPreset,
  resolveActiveGradient,
} from '../constants/gradients';
import { getThemePreset } from '../constants/themes';
import type {
  AccentColorId,
  FontPresetId,
  FontSizePreset,
  ThemeMode,
  WallpaperConfig,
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
  fontSize: FontSizePreset = 'md',
  wallpaper?: WallpaperConfig,
  pageTitle = ''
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

    const resolveBootSurface = (dark: boolean) => {
      let bg = dark ? preset.darkFallback : preset.lightFallback;
      let bgImage = '';
      if (wallpaper?.mode === 'gradient') {
        const active = resolveActiveGradient(wallpaper, dark);
        if (active.gradientId === 'custom') {
          bg = active.customGradient.from || bg;
          bgImage = buildCustomGradientCss(active.customGradient);
        } else {
          const gPreset = getGradientPreset(active.gradientId);
          bg = gPreset.baseColor;
          bgImage = gPreset.backgroundImage;
        }
      }
      return { bg, bgImage };
    };

    const lightBoot = resolveBootSurface(false);
    const darkBoot = resolveBootSurface(true);
    const activeBoot = isDark ? darkBoot : lightBoot;

    root.style.backgroundColor = activeBoot.bg;
    root.style.backgroundImage = activeBoot.bgImage || 'none';
    root.style.fontSize = rootFontSize;
    root.style.setProperty('--cove-font', fontFamily);
    root.style.setProperty('--cove-accent', accent.bg);
    root.style.setProperty('--cove-accent-fg', accent.fg);
    root.style.setProperty('--cove-radius-card', radius.card);
    root.style.setProperty('--cove-radius-ctrl', radius.ctrl);

    try {
      localStorage.setItem(
        'cove_boot_theme',
        JSON.stringify({
          mode,
          bg: activeBoot.bg,
          bgImage: activeBoot.bgImage,
          lightBg: lightBoot.bg,
          lightBgImage: lightBoot.bgImage,
          darkBg: darkBoot.bg,
          darkBgImage: darkBoot.bgImage,
          font: fontFamily,
          fontSize: rootFontSize,
          accent: accent.bg,
          accentFg: accent.fg,
          radiusCard: radius.card,
          radiusCtrl: radius.ctrl,
          title: pageTitle.trim() || 'Cove',
        })
      );
    } catch {
      // ignore
    }
  }, [
    isDark,
    mode,
    preset,
    fontFamily,
    accent,
    radius,
    rootFontSize,
    wallpaper,
    pageTitle,
  ]);

  return { isDark, preset };
}
