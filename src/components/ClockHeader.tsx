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
        className={`text-[48px] font-medium leading-none tracking-[-0.04em] tabular-nums sm:text-[54px] ${
          hasWallpaper
            ? 'text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.35)]'
            : 'text-zinc-900 dark:text-zinc-50'
        }`}
      >
        {timeString}
      </time>
      {clock.showDate && (
        <p
          className={`mt-2 font-mono text-xs tracking-wide ${
            hasWallpaper
              ? 'text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]'
              : 'text-zinc-500 dark:text-zinc-400'
          }`}
        >
          {dateString}
        </p>
      )}
    </header>
  );
}
