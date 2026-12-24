import { useEffect, useRef, useState } from 'react';
import { resolveFontFamily } from '../constants/fonts';
import type { ClockConfig, Locale } from '../types';
import { AnalogClock } from './AnalogClock';
import { CalendarPopover } from './CalendarPopover';
import { MatrixClock } from './MatrixClock';

interface ClockDisplayProps {
  clock: ClockConfig;
  locale: Locale;
  hasWallpaper: boolean;
  size?: 'sm' | 'lg';
  enableCalendar?: boolean;
}

const DEFAULT_NUMERAL_FONT =
  '"SF Pro Display", "Inter", -apple-system, BlinkMacSystemFont, "Helvetica Neue", system-ui, sans-serif';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatReadableDate(now: Date, locale: Locale): string {
  if (locale === 'zh-CN') {
    const md = `${now.getMonth() + 1}月${now.getDate()}日`;
    const weekday = now.toLocaleDateString('zh-CN', { weekday: 'long' });
    return `${md} · ${weekday}`;
  }
  return now.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

function RollingDigits({
  value,
  className = '',
}: {
  value: string;
  className?: string;
}) {
  return (
    <span className={`inline-flex items-baseline tabular-nums ${className}`}>
      {value.split('').map((ch, idx) => (
        <span
          key={idx}
          className="inline-block overflow-hidden align-baseline"
        >
          <span
            key={`${idx}-${ch}`}
            className="cove-digit-roll inline-block"
          >
            {ch}
          </span>
        </span>
      ))}
    </span>
  );
}

function FlipCard({
  value,
  size,
  hasWallpaper,
}: {
  value: string;
  size: 'sm' | 'lg';
  hasWallpaper: boolean;
}) {
  const dimClass =
    size === 'sm'
      ? 'min-w-[36px] px-2 py-1 text-xl'
      : 'min-w-[58px] px-3 py-2 text-4xl sm:min-w-[66px] sm:text-[44px]';

  const cardSurface = hasWallpaper
    ? 'border-white/20 bg-gradient-to-b from-black/45 via-black/40 to-black/55 text-white shadow-[0_4px_16px_rgba(0,0,0,0.28)] backdrop-blur-xl'
    : 'border-zinc-200/90 bg-gradient-to-b from-white via-white to-zinc-100/90 text-zinc-900 shadow-[0_2px_6px_rgba(0,0,0,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] dark:border-zinc-800 dark:from-[#1c1c20] dark:via-[#17171a] dark:to-[#111113] dark:text-zinc-50 dark:shadow-[0_3px_10px_rgba(0,0,0,0.35),inset_0_1px_0_rgba(255,255,255,0.04)]';

  return (
    <span
      key={value}
      className={`cove-flip-tick relative inline-flex items-center justify-center overflow-hidden rounded-lg border font-semibold leading-none tracking-tight tabular-nums ${dimClass} ${cardSurface}`}
    >
      {/* Subtle top-half specular highlight */}
      <span
        className={`pointer-events-none absolute inset-x-0 top-0 h-1/2 ${
          hasWallpaper
            ? 'bg-white/[0.04]'
            : 'bg-white/40 dark:bg-white/[0.02]'
        }`}
      />

      {/* Mechanical horizontal hinge split */}
      <span
        className={`pointer-events-none absolute inset-x-0 top-1/2 z-10 h-px ${
          hasWallpaper
            ? 'bg-black/35'
            : 'bg-zinc-200/90 dark:bg-black/60'
        }`}
      />

      {/* Subtle left & right hinge notches */}
      <span
        className={`pointer-events-none absolute left-0 top-1/2 z-10 h-1.5 w-[2px] -translate-y-1/2 rounded-r-full ${
          hasWallpaper ? 'bg-white/25' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      />
      <span
        className={`pointer-events-none absolute right-0 top-1/2 z-10 h-1.5 w-[2px] -translate-y-1/2 rounded-l-full ${
          hasWallpaper ? 'bg-white/25' : 'bg-zinc-300 dark:bg-zinc-700'
        }`}
      />

      <span className="relative">{value}</span>
    </span>
  );
}

export function ClockDisplay({
  clock,
  locale,
  hasWallpaper,
  size = 'lg',
  enableCalendar = false,
}: ClockDisplayProps) {
  const [now, setNow] = useState(() => new Date());
  const [calendarOpen, setCalendarOpen] = useState(false);
  const calendarContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!clock.show) return;
    const intervalMs = clock.showSeconds ? 1000 : 5000;
    const timer = window.setInterval(() => setNow(new Date()), intervalMs);
    return () => window.clearInterval(timer);
  }, [clock.show, clock.showSeconds]);

  useEffect(() => {
    if (!calendarOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        calendarContainerRef.current &&
        !calendarContainerRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', onPointerDown);
    return () => document.removeEventListener('mousedown', onPointerDown);
  }, [calendarOpen]);

  const rawHours = now.getHours();
  const displayHours = clock.use24Hour
    ? pad2(rawHours)
    : pad2(rawHours % 12 || 12);
  const displayMinutes = pad2(now.getMinutes());
  const displaySeconds = pad2(now.getSeconds());
  const meridiem = !clock.use24Hour ? (rawHours >= 12 ? 'PM' : 'AM') : '';

  const coreTimeString = clock.showSeconds
    ? `${displayHours}:${displayMinutes}:${displaySeconds}`
    : `${displayHours}:${displayMinutes}`;
  const fullTimeString = meridiem
    ? `${coreTimeString} ${meridiem}`
    : coreTimeString;

  const dateString = formatReadableDate(now, locale);

  const numeralFontFamily = clock.useCustomFont
    ? resolveFontFamily(clock.fontPreset, clock.customFont)
    : DEFAULT_NUMERAL_FONT;

  const dateFontStyle = clock.useCustomFont
    ? { fontFamily: resolveFontFamily(clock.fontPreset, clock.customFont) }
    : undefined;

  const renderTime = () => {
    if (clock.style === 'analog') {
      return (
        <AnalogClock
          now={now}
          showSeconds={clock.showSeconds}
          size={size}
          hasWallpaper={hasWallpaper}
        />
      );
    }

    if (clock.style === 'dot-matrix' || clock.style === 'pixel') {
      return (
        <MatrixClock
          value={fullTimeString}
          variant={clock.style === 'pixel' ? 'pixel' : 'dot'}
          color={clock.matrixColor}
          size={size}
          hasWallpaper={hasWallpaper}
        />
      );
    }

    if (clock.style === 'flip') {
      const colonClass = `${
        size === 'sm' ? 'text-base' : 'text-2xl'
      } font-medium leading-none -translate-y-[1px] ${
        hasWallpaper
          ? 'text-white/60'
          : 'text-zinc-400 dark:text-zinc-600'
      }`;

      return (
        <div
          className="inline-flex items-end gap-1.5"
          style={{ fontFamily: numeralFontFamily }}
        >
          <div className="inline-flex items-center gap-1.5">
            <FlipCard
              value={displayHours}
              size={size}
              hasWallpaper={hasWallpaper}
            />
            <span className={colonClass}>:</span>
            <FlipCard
              value={displayMinutes}
              size={size}
              hasWallpaper={hasWallpaper}
            />
            {clock.showSeconds && (
              <>
                <span className={colonClass}>:</span>
                <FlipCard
                  value={displaySeconds}
                  size={size}
                  hasWallpaper={hasWallpaper}
                />
              </>
            )}
          </div>

          {meridiem && (
            <span
              className={`ml-1 pb-1 font-medium uppercase tracking-wider ${
                size === 'sm' ? 'text-[10px]' : 'text-xs'
              } ${
                hasWallpaper
                  ? 'text-white/75'
                  : 'text-zinc-400 dark:text-zinc-500'
              }`}
            >
              {meridiem}
            </span>
          )}
        </div>
      );
    }

    // Minimal Modern (Apple / Bonjourr inspired optical typography + rolling digits)
    const minimalWeight = clock.fontWeight ?? 'light';
    const minimalDigitWeightClass =
      minimalWeight === 'bold'
        ? 'font-bold tracking-[-0.02em]'
        : minimalWeight === 'normal'
          ? 'font-normal tracking-[-0.025em]'
          : 'font-light tracking-[-0.03em]';
    const minimalColonWeightClass =
      minimalWeight === 'bold'
        ? 'font-semibold'
        : minimalWeight === 'normal'
          ? 'font-light'
          : 'font-extralight';

    const minimalColonClass = `mx-[0.06em] -translate-y-[0.07em] ${minimalColonWeightClass} ${
      hasWallpaper
        ? 'text-white/60'
        : 'text-zinc-400/85 dark:text-zinc-600'
    }`;

    return (
      <time
        dateTime={coreTimeString}
        style={{ fontFamily: numeralFontFamily }}
        className={`inline-flex items-baseline leading-none ${
          hasWallpaper
            ? 'text-white drop-shadow-[0_2px_12px_rgba(0,0,0,0.32)]'
            : 'text-zinc-900 dark:text-zinc-50'
        }`}
      >
        <span
          className={`inline-flex items-center ${minimalDigitWeightClass} ${
            size === 'sm'
              ? 'text-[34px]'
              : 'text-[56px] sm:text-[64px]'
          }`}
        >
          <RollingDigits value={displayHours} />
          <span className={minimalColonClass}>:</span>
          <RollingDigits value={displayMinutes} />
          {clock.showSeconds && (
            <>
              <span className={minimalColonClass}>:</span>
              <RollingDigits value={displaySeconds} />
            </>
          )}
        </span>

        {meridiem && (
          <span
            className={`ml-2 font-medium uppercase tracking-wider ${
              size === 'sm' ? 'text-[10px]' : 'text-xs'
            } ${
              hasWallpaper
                ? 'text-white/65'
                : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {meridiem}
          </span>
        )}
      </time>
    );
  };

  return (
    <div className="flex flex-col items-center select-none">
      {renderTime()}
      {clock.showDate &&
        (enableCalendar ? (
          <div ref={calendarContainerRef} className="relative mt-2">
            <button
              type="button"
              onClick={() => setCalendarOpen((v) => !v)}
              aria-expanded={calendarOpen}
              aria-haspopup="dialog"
              style={dateFontStyle}
              className={`rounded-[var(--cove-radius-ctrl)] px-2.5 py-0.5 text-[13px] font-normal tracking-[0.02em] transition-colors ${
                hasWallpaper
                  ? calendarOpen
                    ? 'bg-white/15 text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]'
                    : 'text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)] hover:bg-white/12 hover:text-white'
                  : calendarOpen
                    ? 'bg-zinc-900/[0.06] text-zinc-900 dark:bg-white/10 dark:text-zinc-100'
                    : 'text-zinc-500 hover:bg-zinc-900/[0.05] hover:text-zinc-800 dark:text-zinc-400 dark:hover:bg-white/[0.07] dark:hover:text-zinc-200'
              }`}
            >
              {dateString}
            </button>

            {calendarOpen && (
              <CalendarPopover
                today={now}
                locale={locale}
                onClose={() => setCalendarOpen(false)}
              />
            )}
          </div>
        ) : (
          <p
            style={dateFontStyle}
            className={`${
              size === 'sm' ? 'mt-2 text-[11px]' : 'mt-2.5 text-[13px]'
            } font-normal tracking-[0.02em] ${
              hasWallpaper
                ? 'text-white/80 drop-shadow-[0_1px_4px_rgba(0,0,0,0.35)]'
                : 'text-zinc-500 dark:text-zinc-400'
            }`}
          >
            {dateString}
          </p>
        ))}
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
    <header data-zen-ignore="true" className="flex flex-col items-center">
      <ClockDisplay
        clock={clock}
        locale={locale}
        hasWallpaper={hasWallpaper}
        size="lg"
        enableCalendar
      />
    </header>
  );
}
