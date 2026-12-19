import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import type { Locale } from '../types';

interface CalendarPopoverProps {
  today: Date;
  locale: Locale;
  onClose: () => void;
}

interface LunarInfo {
  shortLabel: string;
  fullLabel: string;
  isMonthStart: boolean;
}

const LUNAR_DAYS = [
  '',
  '初一',
  '初二',
  '初三',
  '初四',
  '初五',
  '初六',
  '初七',
  '初八',
  '初九',
  '初十',
  '十一',
  '十二',
  '十三',
  '十四',
  '十五',
  '十六',
  '十七',
  '十八',
  '十九',
  '二十',
  '廿一',
  '廿二',
  '廿三',
  '廿四',
  '廿五',
  '廿六',
  '廿七',
  '廿八',
  '廿九',
  '三十',
];

const lunarFormatter =
  typeof Intl !== 'undefined'
    ? new Intl.DateTimeFormat('zh-CN-u-ca-chinese', {
        month: 'long',
        day: 'numeric',
      })
    : null;

const lunarCache = new Map<string, LunarInfo>();

function getLunarInfo(date: Date): LunarInfo | null {
  if (!lunarFormatter) return null;
  const key = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const cached = lunarCache.get(key);
  if (cached) return cached;

  try {
    const parts = lunarFormatter.formatToParts(date);
    const monthPart = parts.find((p) => p.type === 'month')?.value ?? '';
    const dayRaw = parts.find((p) => p.type === 'day')?.value ?? '';
    const dayNum = parseInt(dayRaw, 10);
    const dayText =
      Number.isFinite(dayNum) && dayNum >= 1 && dayNum <= 30
        ? LUNAR_DAYS[dayNum]
        : dayRaw;
    const monthText = monthPart
      .replace(/^十一月$/, '冬月')
      .replace(/^十二月$/, '腊月');
    const isMonthStart = dayNum === 1;
    const info: LunarInfo = {
      shortLabel: isMonthStart ? monthText : dayText,
      fullLabel: `${monthText}${dayText}`,
      isMonthStart,
    };
    if (lunarCache.size > 400) lunarCache.clear();
    lunarCache.set(key, info);
    return info;
  } catch {
    return null;
  }
}

function getIsoWeekNumber(date: Date): number {
  const d = new Date(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
  );
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7);
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export function CalendarPopover({
  today,
  locale,
  onClose,
}: CalendarPopoverProps) {
  const isZh = locale === 'zh-CN';
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDate, setSelectedDate] = useState<Date>(today);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  const isCurrentMonth =
    viewYear === today.getFullYear() && viewMonth === today.getMonth();

  const shiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const jumpToToday = () => {
    setViewYear(today.getFullYear());
    setViewMonth(today.getMonth());
    setSelectedDate(today);
  };

  const cells = useMemo(() => {
    const firstOfMonth = new Date(viewYear, viewMonth, 1);
    // Monday-first offset: Mon=0 ... Sun=6
    const startOffset = (firstOfMonth.getDay() + 6) % 7;
    const gridStart = new Date(viewYear, viewMonth, 1 - startOffset);

    return Array.from({ length: 42 }, (_, idx) => {
      const date = new Date(
        gridStart.getFullYear(),
        gridStart.getMonth(),
        gridStart.getDate() + idx
      );
      return {
        date,
        inMonth: date.getMonth() === viewMonth,
        isToday: isSameDay(date, today),
        isWeekend: date.getDay() === 0 || date.getDay() === 6,
        lunar: isZh ? getLunarInfo(date) : null,
      };
    });
  }, [viewYear, viewMonth, today, isZh]);

  const weekdays = isZh
    ? ['一', '二', '三', '四', '五', '六', '日']
    : ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

  const monthHeading = isZh
    ? `${viewYear}年 ${viewMonth + 1}月`
    : new Date(viewYear, viewMonth, 1).toLocaleDateString('en-US', {
        month: 'long',
        year: 'numeric',
      });

  const selectedLunar = isZh ? getLunarInfo(selectedDate) : null;
  const selectedWeek = getIsoWeekNumber(selectedDate);
  const footerDateText = isZh
    ? `${selectedDate.getMonth() + 1}月${selectedDate.getDate()}日${
        selectedLunar ? ` · 农历${selectedLunar.fullLabel}` : ''
      }`
    : selectedDate.toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });

  return (
    <div
      role="dialog"
      aria-label={isZh ? '月历' : 'Calendar'}
      className="cove-animate-fade-in absolute left-1/2 top-full z-30 mt-2.5 w-[304px] -translate-x-1/2 overflow-hidden rounded-[var(--cove-radius-card)] border border-zinc-200/90 bg-white/95 p-3 text-left shadow-xl backdrop-blur-xl dark:border-zinc-800 dark:bg-[#111113]/95"
    >
      {/* Header: Month + Navigation */}
      <div className="mb-2.5 flex items-center justify-between gap-2 px-1">
        <span className="text-xs font-semibold tracking-tight text-zinc-900 dark:text-zinc-100">
          {monthHeading}
        </span>

        <div className="flex items-center gap-1">
          {!isCurrentMonth && (
            <button
              type="button"
              onClick={jumpToToday}
              className="rounded-[var(--cove-radius-ctrl)] border border-zinc-200 bg-zinc-50 px-2 py-0.5 text-[11px] font-medium text-zinc-600 transition-colors hover:border-zinc-400 hover:text-zinc-950 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-500 dark:hover:text-white"
            >
              {isZh ? '今天' : 'Today'}
            </button>
          )}
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            aria-label={isZh ? '上个月' : 'Previous month'}
            className="flex h-6 w-6 items-center justify-center rounded-[var(--cove-radius-ctrl)] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => shiftMonth(1)}
            aria-label={isZh ? '下个月' : 'Next month'}
            className="flex h-6 w-6 items-center justify-center rounded-[var(--cove-radius-ctrl)] text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Weekday Labels */}
      <div className="mb-1 grid grid-cols-7 text-center">
        {weekdays.map((wd, idx) => (
          <span
            key={wd}
            className={`py-1 text-[10px] font-medium ${
              idx >= 5
                ? 'text-zinc-400/80 dark:text-zinc-500'
                : 'text-zinc-400 dark:text-zinc-500'
            }`}
          >
            {wd}
          </span>
        ))}
      </div>

      {/* 6x7 Day Grid */}
      <div className="grid grid-cols-7 gap-0.5">
        {cells.map((cell) => {
          const isSelected = isSameDay(cell.date, selectedDate);
          return (
            <button
              key={cell.date.toISOString()}
              type="button"
              onClick={() => {
                setSelectedDate(cell.date);
                if (!cell.inMonth) {
                  setViewYear(cell.date.getFullYear());
                  setViewMonth(cell.date.getMonth());
                }
              }}
              className={`flex flex-col items-center justify-center rounded-[var(--cove-radius-ctrl)] transition-colors ${
                isZh ? 'h-10' : 'h-8'
              } ${
                cell.isToday
                  ? 'cove-accent-solid font-semibold shadow-2xs'
                  : isSelected
                    ? 'border border-zinc-300 bg-zinc-100/90 text-zinc-950 dark:border-zinc-600 dark:bg-zinc-800 dark:text-zinc-50'
                    : cell.inMonth
                      ? cell.isWeekend
                        ? 'text-zinc-500 hover:bg-zinc-100/80 dark:text-zinc-400 dark:hover:bg-zinc-800/70'
                        : 'text-zinc-800 hover:bg-zinc-100/80 dark:text-zinc-200 dark:hover:bg-zinc-800/70'
                      : 'text-zinc-400/45 hover:bg-zinc-100/50 dark:text-zinc-600/60 dark:hover:bg-zinc-800/40'
              }`}
            >
              <span className="font-mono text-[12px] leading-none tabular-nums">
                {cell.date.getDate()}
              </span>
              {isZh && cell.lunar && (
                <span
                  className={`mt-0.5 text-[9px] leading-none ${
                    cell.isToday
                      ? 'opacity-85'
                      : cell.lunar.isMonthStart && cell.inMonth
                        ? 'font-medium text-zinc-700 dark:text-zinc-300'
                        : 'opacity-55'
                  }`}
                >
                  {cell.lunar.shortLabel}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Subtle Footer */}
      <div className="mt-2.5 flex items-center justify-between border-t border-zinc-100 px-1 pt-2 text-[11px] text-zinc-400 dark:border-zinc-800/80 dark:text-zinc-500">
        <span className="truncate">{footerDateText}</span>
        <span className="shrink-0 font-mono text-[10px] tabular-nums">
          {isZh ? `第${selectedWeek}周` : `W${selectedWeek}`}
        </span>
      </div>
    </div>
  );
}
