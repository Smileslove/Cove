import {
  buildCustomGradientCss,
  getGradientPreset,
  resolveActiveGradient,
  resolveGradientTone,
} from '../constants/gradients';
import type { ThemePreset } from '../constants/themes';
import type { WallpaperConfig } from '../types';

interface BackgroundLayerProps {
  isDark: boolean;
  preset: ThemePreset;
  wallpaperUrl: string | null;
  wallpaper: WallpaperConfig;
}

const GRAIN_SVG_DATA_URI =
  "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")";

export function BackgroundLayer({
  isDark,
  preset,
  wallpaperUrl,
  wallpaper,
}: BackgroundLayerProps) {
  const showImage = wallpaper.mode === 'image' && Boolean(wallpaperUrl);
  const showGradient = wallpaper.mode === 'gradient';

  if (showImage && wallpaperUrl) {
    return (
      <div className="pointer-events-none fixed inset-0 -z-10 isolate overflow-hidden transform-gpu">
        <img
          src={wallpaperUrl}
          alt=""
          className="h-full w-full scale-105 object-cover transition-[filter] duration-300"
          style={{
            filter: wallpaper.blur > 0 ? `blur(${wallpaper.blur}px)` : undefined,
          }}
        />
        <div
          className="absolute inset-0 transition-colors duration-300"
          style={{
            backgroundColor: isDark
              ? `rgba(9, 9, 11, ${wallpaper.scrim / 100})`
              : `rgba(9, 9, 11, ${Math.max(0.08, (wallpaper.scrim * 0.72) / 100)})`,
          }}
        />
      </div>
    );
  }

  if (showGradient) {
    const activeGrad = resolveActiveGradient(wallpaper, isDark);
    const isCustom = activeGrad.gradientId === 'custom';
    const gradientPreset = isCustom
      ? null
      : getGradientPreset(activeGrad.gradientId);
    const tone = resolveGradientTone(
      activeGrad.gradientId,
      activeGrad.customGradient
    );
    const backgroundImage = isCustom
      ? buildCustomGradientCss(activeGrad.customGradient)
      : gradientPreset!.backgroundImage;
    const baseColor = isCustom
      ? activeGrad.customGradient.from
      : gradientPreset!.baseColor;
    const blobs = !isCustom ? gradientPreset?.blobs : undefined;

    return (
      <div
        className="pointer-events-none fixed inset-0 -z-10 isolate overflow-hidden transform-gpu transition-colors duration-300"
        style={{ backgroundColor: baseColor }}
      >
        {/* Base gradient layer (compositor-only transform drift when animated) */}
        <div
          className={`absolute transition-[background-image] duration-300 ${
            wallpaper.animate && !blobs
              ? '-inset-[14%] will-change-transform cove-gradient-flow'
              : 'inset-0'
          }`}
          style={{ backgroundImage }}
        />

        {/* Ambient floating aurora blobs (soft multi-stop radial, zero realtime blur filter) */}
        {wallpaper.animate &&
          blobs &&
          blobs.map((blob, idx) => (
            <div
              key={idx}
              className={`absolute rounded-full will-change-transform cove-aurora-blob-${idx % 3}`}
              style={{
                width: blob.size,
                height: blob.size,
                top: blob.top,
                left: blob.left,
                background: `radial-gradient(circle at center, ${blob.color} 0%, color-mix(in srgb, ${blob.color} 42%, transparent) 38%, transparent 72%)`,
              }}
            />
          ))}

        {/* Fine film grain overlay to prevent color banding & add tactile texture */}
        {wallpaper.grain && (
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: GRAIN_SVG_DATA_URI,
              backgroundRepeat: 'repeat',
              backgroundSize: '180px 180px',
              opacity: tone === 'dark' ? 0.048 : 0.032,
              mixBlendMode: tone === 'dark' ? 'overlay' : 'multiply',
            }}
          />
        )}
      </div>
    );
  }

  return (
    <div className="pointer-events-none fixed inset-0 -z-10 isolate overflow-hidden transform-gpu">
      <div
        className="h-full w-full transition-colors duration-200"
        style={{
          background: isDark ? preset.darkBg : preset.lightBg,
        }}
      />
    </div>
  );
}
