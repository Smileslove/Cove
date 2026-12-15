import type { ThemePreset } from '../constants/themes';
import type { WallpaperConfig } from '../types';

interface BackgroundLayerProps {
  isDark: boolean;
  preset: ThemePreset;
  wallpaperUrl: string | null;
  wallpaper: WallpaperConfig;
}

export function BackgroundLayer({
  isDark,
  preset,
  wallpaperUrl,
  wallpaper,
}: BackgroundLayerProps) {
  const showWallpaper = wallpaper.enabled && Boolean(wallpaperUrl);

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {showWallpaper && wallpaperUrl ? (
        <>
          <img
            src={wallpaperUrl}
            alt=""
            className="h-full w-full scale-105 object-cover transition-[filter] duration-300"
            style={{
              filter: wallpaper.blur > 0 ? `blur(${wallpaper.blur}px)` : undefined,
            }}
          />
          {/* Adaptive scrim for crisp text legibility */}
          <div
            className="absolute inset-0 transition-colors duration-300"
            style={{
              backgroundColor: isDark
                ? `rgba(8, 10, 15, ${wallpaper.scrim / 100})`
                : `rgba(15, 23, 42, ${Math.max(0.08, (wallpaper.scrim * 0.72) / 100)})`,
            }}
          />
        </>
      ) : (
        <>
          <div
            className="h-full w-full transition-colors duration-300"
            style={{
              background: isDark ? preset.darkBg : preset.lightBg,
            }}
          />
          <div className="cove-noise absolute inset-0" />
        </>
      )}
    </div>
  );
}
