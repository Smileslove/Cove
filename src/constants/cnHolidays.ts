export interface StatutoryDayInfo {
  kind: 'off' | 'work';
  /** Holiday period name, e.g. "春节", "国庆节" */
  holidayName: string;
}

export interface FestivalInfo {
  shortLabel: string;
  fullLabel: string;
  major: boolean;
}

interface YearSchedule {
  off: { name: string; start: string; end?: string }[];
  work: { name: string; date: string }[];
}

/**
 * Official State Council (国务院办公厅) statutory holiday & makeup workday schedules.
 * Pure offline table — zero network requests, zero extra permissions.
 * - 2025: 国办发明电〔2024〕12号
 * - 2026: 国办发明电〔2025〕7号
 * - 2027: 国办发明电〔2026〕10号
 */
const YEAR_SCHEDULES: YearSchedule[] = [
  // 2025
  {
    off: [
      { name: '元旦', start: '2025-01-01' },
      { name: '春节', start: '2025-01-28', end: '2025-02-04' },
      { name: '清明节', start: '2025-04-04', end: '2025-04-06' },
      { name: '劳动节', start: '2025-05-01', end: '2025-05-05' },
      { name: '端午节', start: '2025-05-31', end: '2025-06-02' },
      { name: '国庆中秋', start: '2025-10-01', end: '2025-10-08' },
    ],
    work: [
      { name: '春节', date: '2025-01-26' },
      { name: '春节', date: '2025-02-08' },
      { name: '劳动节', date: '2025-04-27' },
      { name: '国庆中秋', date: '2025-09-28' },
      { name: '国庆中秋', date: '2025-10-11' },
    ],
  },
  // 2026
  {
    off: [
      { name: '元旦', start: '2026-01-01', end: '2026-01-03' },
      { name: '春节', start: '2026-02-15', end: '2026-02-23' },
      { name: '清明节', start: '2026-04-04', end: '2026-04-06' },
      { name: '劳动节', start: '2026-05-01', end: '2026-05-05' },
      { name: '端午节', start: '2026-06-19', end: '2026-06-21' },
      { name: '中秋节', start: '2026-09-25', end: '2026-09-27' },
      { name: '国庆节', start: '2026-10-01', end: '2026-10-07' },
    ],
    work: [
      { name: '元旦', date: '2026-01-04' },
      { name: '春节', date: '2026-02-14' },
      { name: '春节', date: '2026-02-28' },
      { name: '劳动节', date: '2026-05-09' },
      { name: '国庆节', date: '2026-09-20' },
      { name: '国庆节', date: '2026-10-10' },
    ],
  },
  // 2027
  {
    off: [
      { name: '元旦', start: '2027-01-01', end: '2027-01-03' },
      { name: '春节', start: '2027-02-05', end: '2027-02-13' },
      { name: '清明节', start: '2027-04-03', end: '2027-04-05' },
      { name: '劳动节', start: '2027-05-01', end: '2027-05-05' },
      { name: '端午节', start: '2027-06-09' },
      { name: '中秋节', start: '2027-09-15' },
      { name: '国庆节', start: '2027-10-01', end: '2027-10-07' },
    ],
    work: [
      { name: '春节', date: '2027-01-31' },
      { name: '春节', date: '2027-02-14' },
      { name: '劳动节', date: '2027-05-08' },
      { name: '国庆节', date: '2027-09-26' },
      { name: '国庆节', date: '2027-10-09' },
    ],
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function formatIsoDate(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function parseIsoDateUtc(iso: string): Date {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

function buildStatutoryMap(): Map<string, StatutoryDayInfo> {
  const map = new Map<string, StatutoryDayInfo>();
  for (const year of YEAR_SCHEDULES) {
    for (const range of year.off) {
      const start = parseIsoDateUtc(range.start);
      const end = range.end ? parseIsoDateUtc(range.end) : start;
      for (
        let cur = new Date(start.getTime());
        cur.getTime() <= end.getTime();
        cur.setUTCDate(cur.getUTCDate() + 1)
      ) {
        const key = `${cur.getUTCFullYear()}-${pad2(cur.getUTCMonth() + 1)}-${pad2(cur.getUTCDate())}`;
        map.set(key, { kind: 'off', holidayName: range.name });
      }
    }
    for (const item of year.work) {
      map.set(item.date, { kind: 'work', holidayName: item.name });
    }
  }
  return map;
}

const STATUTORY_MAP = buildStatutoryMap();

export function getStatutoryDayInfo(date: Date): StatutoryDayInfo | null {
  return STATUTORY_MAP.get(formatIsoDate(date)) ?? null;
}

const SOLAR_FESTIVALS: Record<string, FestivalInfo> = {
  '01-01': { shortLabel: '元旦', fullLabel: '元旦', major: true },
  '02-14': { shortLabel: '情人节', fullLabel: '情人节', major: false },
  '03-08': { shortLabel: '妇女节', fullLabel: '妇女节', major: false },
  '05-01': { shortLabel: '劳动节', fullLabel: '劳动节', major: true },
  '05-04': { shortLabel: '青年节', fullLabel: '青年节', major: false },
  '06-01': { shortLabel: '儿童节', fullLabel: '儿童节', major: false },
  '09-10': { shortLabel: '教师节', fullLabel: '教师节', major: false },
  '10-01': { shortLabel: '国庆节', fullLabel: '国庆节', major: true },
  '12-25': { shortLabel: '圣诞节', fullLabel: '圣诞节', major: false },
};

const LUNAR_FESTIVALS: Record<string, FestivalInfo> = {
  '正月-1': { shortLabel: '春节', fullLabel: '春节', major: true },
  '正月-15': { shortLabel: '元宵', fullLabel: '元宵节', major: false },
  '二月-2': { shortLabel: '龙抬头', fullLabel: '龙抬头', major: false },
  '五月-5': { shortLabel: '端午', fullLabel: '端午节', major: true },
  '七月-7': { shortLabel: '七夕', fullLabel: '七夕节', major: false },
  '八月-15': { shortLabel: '中秋', fullLabel: '中秋节', major: true },
  '九月-9': { shortLabel: '重阳', fullLabel: '重阳节', major: false },
  '腊月-8': { shortLabel: '腊八', fullLabel: '腊八节', major: false },
};

/** Compute Qingming (April) and Dongzhi (December) day-of-month for 1900-2099 */
function getSolarTermFestival(date: Date): FestivalInfo | null {
  const year = date.getFullYear();
  if (year < 1900 || year > 2099) return null;
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const y = year % 100;
  const leap = Math.floor(y / 4);

  if (month === 4) {
    const c = year >= 2000 ? 4.81 : 5.59;
    const qingmingDay = Math.floor(y * 0.2422 + c) - leap;
    if (day === qingmingDay) {
      return { shortLabel: '清明', fullLabel: '清明节', major: true };
    }
  } else if (month === 12) {
    const c = year >= 2000 ? 21.94 : 22.6;
    const dongzhiDay = Math.floor(y * 0.2422 + c) - leap;
    if (day === dongzhiDay) {
      return { shortLabel: '冬至', fullLabel: '冬至', major: false };
    }
  }
  return null;
}

/**
 * Resolve the primary Chinese festival/solar-term label for a given date.
 * Priority: Major lunar/solar/Qingming festival > Secondary festival/Dongzhi.
 */
export function getCnFestivalInfo(
  date: Date,
  lunarMonthText: string | null,
  lunarDayNum: number | null,
  isNewYearsEve: boolean
): FestivalInfo | null {
  const candidates: FestivalInfo[] = [];

  if (isNewYearsEve) {
    candidates.push({ shortLabel: '除夕', fullLabel: '除夕', major: true });
  }

  if (lunarMonthText && lunarDayNum && !lunarMonthText.startsWith('闰')) {
    const lunarHit = LUNAR_FESTIVALS[`${lunarMonthText}-${lunarDayNum}`];
    if (lunarHit) candidates.push(lunarHit);
  }

  const mdKey = `${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  const solarHit = SOLAR_FESTIVALS[mdKey];
  if (solarHit) candidates.push(solarHit);

  const termHit = getSolarTermFestival(date);
  if (termHit) candidates.push(termHit);

  if (candidates.length === 0) return null;
  return candidates.find((c) => c.major) ?? candidates[0];
}
