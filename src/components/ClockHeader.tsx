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
        className={`text-[54px] font-extralight leading-none tracking-[-0.04em] tabular-nums sm:text-[64px] ${
          hasWallpaper
            ? 'text-white drop-shadow-[0_4px_18px_rgba(0,0,0,0.32)]'
            : 'bg-gradient-to-b from-slate-900 via-slate-800 to-slate-600 bg-clip-text text-transparent dark:from-white dark:via-slate-100 dark:to-slate-400'
        }`}
      >
        {timeString}
      </time>
      {clock.showDate && (
        <p
          className={`mt-2 text-[13px] font-medium tracking-[0.04em] ${
            hasWallpaper
              ? 'text-white/85 drop-shadow-[0_1px_6px_rgba(0,0,0,0.35)]'
              : 'text-slate-500/90 dark:text-slate-400/90'
          }`}
        >
          {dateString}
        </p>
      )}
    </header>
  );
}
