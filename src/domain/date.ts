const YMD_REGEX = /^(\d{4})-(\d{2})-(\d{2})$/;

export const INDONESIAN_SHORT_DAYS: readonly string[] = [
  'Sen',
  'Sel',
  'Rab',
  'Kam',
  'Jum',
  'Sab',
  'Min',
] as const;

const INDONESIAN_FULL_DAYS: readonly string[] = [
  'Minggu',
  'Senin',
  'Selasa',
  'Rabu',
  'Kamis',
  'Jumat',
  'Sabtu',
] as const;

export const INDONESIAN_MONTHS: readonly string[] = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
] as const;

export interface WeekStripDay {
  date: string;
  dayName: string; // Sen..Min
  dayNumber: number;
  dayOfWeek: number; // 0=Min..6=Sab
}

export interface MonthGridCell {
  date: string;
  dayNumber: number;
  inCurrentMonth: boolean;
}

function padTwo(value: number): string {
  return String(value).padStart(2, '0');
}

export function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = padTwo(d.getMonth() + 1);
  const day = padTwo(d.getDate());
  return `${year}-${month}-${day}`;
}

export function getTodayLocal(): string {
  return formatLocalDate(new Date());
}

export function parseLocalDate(ymd: string): Date {
  const match = YMD_REGEX.exec(ymd);
  if (!match) {
    throw new Error(`Invalid YYYY-MM-DD date string: "${ymd}"`);
  }

  const year = Number(match[1]);
  const monthIndex = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, monthIndex, day, 0, 0, 0, 0);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== monthIndex ||
    parsed.getDate() !== day
  ) {
    throw new Error(`Non-existent calendar date: "${ymd}"`);
  }

  return parsed;
}

export function addDays(ymd: string, delta: number): string {
  const d = parseLocalDate(ymd);
  d.setDate(d.getDate() + delta);
  return formatLocalDate(d);
}

export function getWeekStrip(anchorYmd: string): WeekStripDay[] {
  const anchor = parseLocalDate(anchorYmd);
  const mondayOffset = (anchor.getDay() + 6) % 7;
  const monday = new Date(
    anchor.getFullYear(),
    anchor.getMonth(),
    anchor.getDate() - mondayOffset,
    0,
    0,
    0,
    0,
  );

  const days: WeekStripDay[] = [];
  for (let i = 0; i < 7; i += 1) {
    const current = new Date(
      monday.getFullYear(),
      monday.getMonth(),
      monday.getDate() + i,
      0,
      0,
      0,
      0,
    );
    days.push({
      date: formatLocalDate(current),
      dayName: INDONESIAN_SHORT_DAYS[i] ?? 'Sen',
      dayNumber: current.getDate(),
      dayOfWeek: current.getDay(),
    });
  }

  return days;
}

export function getMonthGrid(year: number, monthIndex: number): MonthGridCell[] {
  const firstDay = new Date(year, monthIndex, 1, 0, 0, 0, 0);
  const lastDay = new Date(year, monthIndex + 1, 0, 0, 0, 0, 0);
  const daysInMonth = lastDay.getDate();

  const leadingDays = (firstDay.getDay() + 6) % 7;
  const totalCells = Math.ceil((leadingDays + daysInMonth) / 7) * 7;

  const grid: MonthGridCell[] = [];
  for (let i = 0; i < totalCells; i += 1) {
    const cellDate = new Date(year, monthIndex, 1 - leadingDays + i, 0, 0, 0, 0);
    grid.push({
      date: formatLocalDate(cellDate),
      dayNumber: cellDate.getDate(),
      inCurrentMonth: cellDate.getMonth() === monthIndex && cellDate.getFullYear() === year,
    });
  }

  return grid;
}

export function formatIndonesianDate(ymd: string): string {
  const d = parseLocalDate(ymd);
  const weekday = INDONESIAN_FULL_DAYS[d.getDay()] ?? '';
  const month = INDONESIAN_MONTHS[d.getMonth()] ?? '';
  return `${weekday}, ${d.getDate()} ${month}`;
}
