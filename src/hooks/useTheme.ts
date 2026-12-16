import { useEffect, useState } from 'react';
import { resolveFontFamily } from '../constants/fonts';
import { getThemePreset } from '../constants/themes';
import type { FontPresetId, ThemeMode } from '../types';

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function useTheme(
  mode: ThemeMode,
  presetId: string,
  fontPreset: FontPresetId = 'system',
  customFont = ''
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

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', isDark);
    const fallback = isDark ? preset.darkFallback : preset.lightFallback;
    root.style.background = fallback;
    root.style.setProperty('--cove-font', fontFamily);

    try {
      localStorage.setItem(
        'cove_boot_theme',
        JSON.stringify({ mode, bg: fallback, font: fontFamily })
      );
    } catch {
      // ignore
    }
  }, [isDark, mode, preset, fontFamily]);

  return { isDark, preset };
}
