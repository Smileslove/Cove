import { useEffect, useState } from 'react';
import { resolveFontFamily } from '../constants/fonts';
import type { ClockConfig, Locale } from '../types';
import { MatrixClock } from './MatrixClock';

interface ClockDisplayProps {
  clock: ClockConfig;
  locale: Locale;
  hasWallpaper: boolean;
  size?: 'sm' | 'lg';
}

export function ClockDisplay({
  clock,
  locale,
  hasWallpaper,
  size = 'lg',
}: ClockDisplayProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!clock.show) return;
    const intervalMs = clock.showSeconds ? 1000 : 10000;
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [clock.show, clock.showSeconds]);

  const timeString = now.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit',
    second: clock.showSeconds ? '2-digit' : undefined,
    hour12: !clock.use24Hour,
  });

  const dateString = now.toLocaleDateString(locale, {
    month: 'long',
    day: 'numeric',
    weekday: 'long',
  });

  const customFontFamily = clock.useCustomFont
    ? resolveFontFamily(clock.fontPreset, clock.customFont)
    : undefined;

  const fontStyle = customFontFamily
    ? { fontFamily: customFontFamily }
    : undefined;

  const renderTime = () => {
    if (clock.style === 'dot-matrix') {
      return (
        <MatrixClock
          value={timeString}
          variant="dot"
          size={size}
          hasWallpaper={hasWallpaper}
        />
      );
    }

    if (clock.style === 'pixel') {
      return (
        <MatrixClock
          value={timeString}
          variant="pixel"
          size={size}
          hasWallpaper={hasWallpaper}
        />
      );
    }

    if (clock.style === 'segment') {
      const match = timeString.match(/(\d{1,2}:\d{2}(?::\d{2})?)/);
      const core = match ? match[1] : timeString;
      const suffix = timeString.replace(core, '').trim();
      const parts = core.split(':');

      const tileClass =
        size === 'sm'
          ? 'min-w-[34px] px-2 py-1 text-xl'
          : 'min-w-[54px] px-3 py-2 text-4xl sm:min-w-[62px] sm:text-[42px]';

      return (
        <div
          className="inline-flex items-center gap-1.5"
          style={fontStyle}
        >
          {parts.map((part, idx) => (
            <div key={idx} className="inline-flex items-center gap-1.5">
              {idx > 0 && (
                <span
                  className={`font-mono font-medium ${
                    size === 'sm' ? 'text-base' : 'text-2xl'
                  } ${
                    hasWallpaper
                      ? 'text-white/60'
                      : 'text-zinc-300 dark:text-zinc-700'
                  }`}
                >
                  :
                </span>
              )}
              <span
                className={`relative inline-flex items-center justify-center overflow-hidden rounded-md border font-semibold leading-none tracking-tight tabular-nums ${tileClass} ${
                  hasWallpaper
                    ? 'border-white/20 bg-black/35 text-white backdrop-blur-xl'
                    : 'border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-[#111113] dark:text-zinc-50'
                }`}
              >
                {/* Subtle Braun/mechanical horizontal split hairline */}
                <span
                  className={`pointer-events-none absolute inset-x-0 top-1/2 h-px ${
                    hasWallpaper
                      ? 'bg-white/12'
                      : 'bg-zinc-200/70 dark:bg-zinc-800/90'
                  }`}
                />
                <span className="relative">{part}</span>
              </span>
            </div>
          ))}
          {suffix && (
            <span
              className={`ml-1 self-end pb-1 font-mono font-medium uppercase ${
                size === 'sm' ? 'text-[10px]' : 'text-xs'
              } ${
                hasWallpaper
                  ? 'text-white/80'
                  : 'text-zinc-400 dark:text-zinc-500'
              }`}
            >
              {suffix}
            </span>
          )}
        </div>
      );
    }

    // Default: Minimal architectural numerals
    return (
      <time
        style={fontStyle}
        className={`font-medium leading-none tracking-[-0.04em] tabular-nums ${
          size === 'sm'
            ? 'text-3xl'
            : 'text-[48px] sm:text-[54px]'
        } ${
          hasWallpaper
            ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
            : 'text-zinc-900 dark:text-zinc-50'
        }`}
      >
        {timeString}
      </time>
    );
  };

  return (
    <div className="flex flex-col items-center select-none">
      {renderTime()}
      {clock.showDate && (
        <p
          style={fontStyle}
          className={`${
            size === 'sm' ? 'mt-2 text-[11px]' : 'mt-2.5 text-xs'
          } tracking-wide ${
            clock.useCustomFont ? '' : 'font-mono'
          } ${
            hasWallpaper
              ? 'text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          {dateString}
        </p>
      )}
    </div>
  );
}

interface ClockHeaderProps {
  clock: ClockConfig;
  locale: Locale;
  hasWallpaper: boolean;
}

export function ClockHeader({ clock, locale, hasWallpaper }: ClockHeaderProps) {
  if (!clock.show) return null;
  return (
    <header className="flex flex-col items-center">
      <ClockDisplay
        clock={clock}
        locale={locale}
        hasWallpaper={hasWallpaper}
        size="lg"
      />
    </header>
  );
}
