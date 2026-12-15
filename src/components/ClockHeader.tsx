import { useEffect, useState } from 'react';
import type { ClockConfig, Locale } from '../types';

interface ClockHeaderProps {
  clock: ClockConfig;
  locale: Locale;
  hasWallpaper: boolean;
}

export function ClockHeader({ clock, locale, hasWallpaper }: ClockHeaderProps) {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!clock.show) return;
    const intervalMs = clock.showSeconds ? 1000 : 10000;
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [clock.show, clock.showSeconds]);

  if (!clock.show) return null;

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

  return (
    <header className="flex flex-col items-center select-none">
      <time
        className={`text-5xl font-light tracking-[-0.03em] tabular-nums sm:text-6xl ${
          hasWallpaper
            ? 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.32)]'
            : 'text-slate-900 dark:text-slate-100'
        }`}
      >
        {timeString}
      </time>
      {clock.showDate && (
        <p
          className={`mt-1.5 text-sm font-normal tracking-wide ${
            hasWallpaper
              ? 'text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          {dateString}
        </p>
      )}
    </header>
  );
}
