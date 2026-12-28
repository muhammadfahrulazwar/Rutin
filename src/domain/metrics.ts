import { addDays, getWeekStrip, parseLocalDate } from './date';
import type { Habit, HabitLog } from './types';

const THREE_TIMES_WEEK_DAYS: ReadonlySet<number> = new Set([1, 3, 5]);
const SIXTY_REP_TARGET = 60;

export interface StreakResult {
  current: number;
  best: number;
}

export interface SixtyRepProgress {
  completed: number;
  target: number;
  percent: number;
  level: number;
  remaining: number;
  isComplete: boolean;
}

export type SevenDayDotStatus = 'completed' | 'rested' | 'missed' | 'future';

export interface SevenDayDot {
  date: string;
  status: SevenDayDotStatus;
}

export interface MomentumPoint {
  date: string;
  score: number;
}

export interface MomentumPathResult {
  points: MomentumPoint[];
  statusLabel: string;
  doneToday: number;
  totalToday: number;
}

export interface HeatmapCell {
  date: string;
  level: 0 | 1 | 2 | 3 | 4;
  completedCount: number;
  scheduledCount: number;
}

export interface WeeklyActivityDay {
  label: string;
  date: string;
  count: number;
  scheduledCount: number;
  percent: number;
}

export interface WeeklyActivityResult {
  days: WeeklyActivityDay[];
  average: number;
}

function indexLogsByHabitAndDate(logs: readonly HabitLog[]): Map<string, Map<string, HabitLog>> {
  const map = new Map<string, Map<string, HabitLog>>();
  for (const log of logs) {
    let byDate = map.get(log.habitId);
    if (!byDate) {
      byDate = new Map<string, HabitLog>();
      map.set(log.habitId, byDate);
    }
    byDate.set(log.date, log);
  }
  return map;
}

function indexLogsForHabit(habitId: string, logs: readonly HabitLog[]): Map<string, HabitLog> {
  const byDate = new Map<string, HabitLog>();
  for (const log of logs) {
    if (log.habitId === habitId) {
      byDate.set(log.date, log);
    }
  }
  return byDate;
}

function resolveEarliestStartDate(
  initialStart: string,
  logs: readonly HabitLog[],
  todayYmd: string,
): string {
  let start = initialStart;
  for (const log of logs) {
    if (log.date < start) {
      start = log.date;
    }
  }
  return start <= todayYmd ? start : todayYmd;
}

export function isHabitScheduledOnDate(habit: Habit, ymd: string): boolean {
  if (habit.archived) return false;
  if (ymd < habit.createdAt) return false;

  const dayOfWeek = parseLocalDate(ymd).getDay();
  switch (habit.frequency) {
    case 'daily':
      return true;
    case '3x_week':
      return THREE_TIMES_WEEK_DAYS.has(dayOfWeek);
    case 'custom':
      return Array.isArray(habit.customDays) && habit.customDays.includes(dayOfWeek);
  }
}

export function calculateHabitStreak(
  habit: Habit,
  logs: readonly HabitLog[],
  todayYmd: string,
  pausedDates: ReadonlySet<string>,
): StreakResult {
  const logsByDate = indexLogsForHabit(habit.id, logs);
  const startYmd = resolveEarliestStartDate(habit.createdAt, logs, todayYmd);

  let running = 0;
  let best = 0;
  let cursor = startYmd;

  while (cursor <= todayYmd) {
    const isPaused = pausedDates.has(cursor);
    const isScheduled = isHabitScheduledOnDate(habit, cursor);
    const log = logsByDate.get(cursor);

    if (isPaused || !isScheduled) {
      // preserve
    } else if (log?.status === 'completed') {
      running += 1;
      if (running > best) best = running;
    } else if (log?.status === 'rested') {
      // guilt-free rest preserves streak
    } else if (cursor !== todayYmd) {
      running = 0;
    }

    cursor = addDays(cursor, 1);
  }

  let current = 0;
  let backCursor = todayYmd;
  while (backCursor >= startYmd) {
    const isPaused = pausedDates.has(backCursor);
    const isScheduled = isHabitScheduledOnDate(habit, backCursor);
    const log = logsByDate.get(backCursor);

    if (isPaused || !isScheduled) {
      // preserve
    } else if (log?.status === 'completed') {
      current += 1;
    } else if (log?.status === 'rested') {
      // guilt-free rest preserves streak
    } else if (backCursor === todayYmd) {
      // today grace period
    } else {
      break;
    }

    backCursor = addDays(backCursor, -1);
  }

  if (current > best) best = current;
  return { current, best };
}

type DayOutcome = 'completed' | 'rested' | 'missed' | 'neutral';

function evaluateGlobalDay(
  activeHabits: readonly Habit[],
  logsIndex: Map<string, Map<string, HabitLog>>,
  ymd: string,
  pausedDates: ReadonlySet<string>,
): DayOutcome {
  if (pausedDates.has(ymd)) return 'neutral';

  const scheduled = activeHabits.filter((habit) => isHabitScheduledOnDate(habit, ymd));
  if (scheduled.length === 0) return 'neutral';

  let completedCount = 0;
  let restedCount = 0;
  let missedCount = 0;

  for (const habit of scheduled) {
    const status = logsIndex.get(habit.id)?.get(ymd)?.status;
    if (status === 'completed') completedCount += 1;
    else if (status === 'rested') restedCount += 1;
    else missedCount += 1;
  }

  if (missedCount > 0) return 'missed';
  if (completedCount > 0) return 'completed';
  if (restedCount > 0) return 'rested';
  return 'neutral';
}

export function calculateGlobalStreak(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  todayYmd: string,
  pausedDates: ReadonlySet<string>,
): StreakResult {
  const activeHabits = habits.filter((h) => !h.archived);
  const firstHabit = activeHabits[0];
  if (!firstHabit) return { current: 0, best: 0 };

  const logsIndex = indexLogsByHabitAndDate(logs);
  let startYmd = firstHabit.createdAt;
  for (const habit of activeHabits) {
    if (habit.createdAt < startYmd) startYmd = habit.createdAt;
  }
  startYmd = resolveEarliestStartDate(startYmd, logs, todayYmd);

  let running = 0;
  let best = 0;
  let cursor = startYmd;

  while (cursor <= todayYmd) {
    const outcome = evaluateGlobalDay(activeHabits, logsIndex, cursor, pausedDates);
    if (outcome === 'completed') {
      running += 1;
      if (running > best) best = running;
    } else if (outcome === 'missed' && cursor !== todayYmd) {
      running = 0;
    }
    cursor = addDays(cursor, 1);
  }

  let current = 0;
  let backCursor = todayYmd;
  while (backCursor >= startYmd) {
    const outcome = evaluateGlobalDay(activeHabits, logsIndex, backCursor, pausedDates);
    if (outcome === 'completed') {
      current += 1;
    } else if (outcome === 'missed') {
      if (backCursor !== todayYmd) break;
    }
    backCursor = addDays(backCursor, -1);
  }

  if (current > best) best = current;
  return { current, best };
}

export function calculateConsistencyScore(
  scheduledDates: readonly string[],
  logsByDate: ReadonlyMap<string, HabitLog>,
  pausedDates: ReadonlySet<string>,
): number {
  if (scheduledDates.length === 0) return 0;

  let completed = 0;
  let eligible = 0;

  for (const date of scheduledDates) {
    if (pausedDates.has(date)) continue;
    const log = logsByDate.get(date);
    if (log?.status === 'rested') continue;
    eligible += 1;
    if (log?.status === 'completed') completed += 1;
  }

  if (eligible === 0) return 100;
  return Math.round((completed / eligible) * 100);
}

export function calculateOverallConsistency(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  anchorYmd: string,
  daysCount: number,
  pausedDates: ReadonlySet<string>,
): number {
  const activeHabits = habits.filter((h) => !h.archived);
  if (activeHabits.length === 0) return 0;

  const logsIndex = indexLogsByHabitAndDate(logs);
  let eligible = 0;
  let completed = 0;

  for (let offset = -(daysCount - 1); offset <= 0; offset += 1) {
    const date = addDays(anchorYmd, offset);
    if (pausedDates.has(date)) continue;
    for (const habit of activeHabits) {
      if (!isHabitScheduledOnDate(habit, date)) continue;
      const status = logsIndex.get(habit.id)?.get(date)?.status;
      if (status === 'rested') continue;
      eligible += 1;
      if (status === 'completed') completed += 1;
    }
  }

  if (eligible === 0) return 100;
  return Math.round((completed / eligible) * 100);
}

export function calculateSixtyRepProgress(
  habitId: string,
  logs: readonly HabitLog[],
): SixtyRepProgress {
  let completed = 0;
  for (const log of logs) {
    if (log.habitId === habitId && log.status === 'completed') {
      completed += 1;
    }
  }

  const target = SIXTY_REP_TARGET;
  const percent = Math.min(100, Math.round((completed / target) * 100));
  const level = Math.min(5, Math.floor(completed / 12) + 1);
  const remaining = Math.max(0, target - completed);
  const isComplete = completed >= target;

  return { completed, target, percent, level, remaining, isComplete };
}

export function getSevenDayDots(
  habit: Habit,
  logs: readonly HabitLog[],
  anchorYmd: string,
): SevenDayDot[] {
  const logsByDate = indexLogsForHabit(habit.id, logs);
  const dots: SevenDayDot[] = [];

  for (let offset = -6; offset <= 0; offset += 1) {
    const date = addDays(anchorYmd, offset);
    if (date > anchorYmd) {
      dots.push({ date, status: 'future' });
      continue;
    }

    const log = logsByDate.get(date);
    if (log?.status === 'completed') {
      dots.push({ date, status: 'completed' });
    } else if (log?.status === 'rested') {
      dots.push({ date, status: 'rested' });
    } else {
      dots.push({ date, status: 'missed' });
    }
  }

  return dots;
}

export function calculateMomentumPath(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  anchorYmd: string,
  pausedDates: ReadonlySet<string>,
): MomentumPathResult {
  const activeHabits = habits.filter((h) => !h.archived);
  const logsIndex = indexLogsByHabitAndDate(logs);
  const points: MomentumPoint[] = [];

  let doneToday = 0;
  let totalToday = 0;

  for (let offset = -6; offset <= 0; offset += 1) {
    const date = addDays(anchorYmd, offset);
    const scheduled = activeHabits.filter((h) => isHabitScheduledOnDate(h, date));

    if (offset === 0) totalToday = scheduled.length;

    let completedCount = 0;
    let restedCount = 0;
    for (const habit of scheduled) {
      const status = logsIndex.get(habit.id)?.get(date)?.status;
      if (status === 'completed') completedCount += 1;
      else if (status === 'rested') restedCount += 1;
    }

    if (offset === 0) doneToday = completedCount;

    if (pausedDates.has(date)) {
      points.push({ date, score: 100 });
      continue;
    }

    if (scheduled.length === 0) {
      points.push({ date, score: 0 });
      continue;
    }

    const eligible = scheduled.length - restedCount;
    const score = eligible === 0 ? 100 : Math.round((completedCount / eligible) * 100);
    points.push({ date, score });
  }

  const avgScore =
    points.length > 0
      ? Math.round(points.reduce((sum, p) => sum + p.score, 0) / points.length)
      : 0;

  let statusLabel: string;
  if (pausedDates.has(anchorYmd)) statusLabel = 'Mode Jeda';
  else if (avgScore >= 80) statusLabel = 'Ritme kuat';
  else if (avgScore >= 55) statusLabel = 'Ritme stabil';
  else if (avgScore >= 25) statusLabel = 'Membangun ritme';
  else statusLabel = 'Mulai pelan';

  return { points, statusLabel, doneToday, totalToday };
}

function toHeatmapLevel(completedCount: number, scheduledCount: number): 0 | 1 | 2 | 3 | 4 {
  if (completedCount <= 0) return 0;
  if (scheduledCount <= 0) return Math.min(4, completedCount) as 0 | 1 | 2 | 3 | 4;
  const ratio = completedCount / scheduledCount;
  if (ratio >= 1) return 4;
  if (ratio >= 0.75) return 3;
  if (ratio >= 0.4) return 2;
  return 1;
}

export function buildMonthlyHeatmap(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  year: number,
  monthIndex: number,
): HeatmapCell[] {
  const activeHabits = habits.filter((h) => !h.archived);
  const validHabitIds = new Set(habits.map((h) => h.id));
  const completedByDate = new Map<string, number>();

  for (const log of logs) {
    if (log.status === 'completed' && validHabitIds.has(log.habitId)) {
      completedByDate.set(log.date, (completedByDate.get(log.date) ?? 0) + 1);
    }
  }

  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const cells: HeatmapCell[] = [];
  const monthStr = String(monthIndex + 1).padStart(2, '0');

  for (let day = 1; day <= daysInMonth; day += 1) {
    const dayStr = String(day).padStart(2, '0');
    const date = `${year}-${monthStr}-${dayStr}`;
    const completedCount = completedByDate.get(date) ?? 0;
    const scheduledCount = activeHabits.filter((h) => isHabitScheduledOnDate(h, date)).length;
    cells.push({
      date,
      level: toHeatmapLevel(completedCount, scheduledCount),
      completedCount,
      scheduledCount,
    });
  }

  return cells;
}

export function buildWeeklyActivity(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  anchorYmd: string,
): WeeklyActivityResult {
  const activeHabits = habits.filter((h) => !h.archived);
  const validHabitIds = new Set(habits.map((h) => h.id));
  const completedByDate = new Map<string, number>();

  for (const log of logs) {
    if (log.status === 'completed' && validHabitIds.has(log.habitId)) {
      completedByDate.set(log.date, (completedByDate.get(log.date) ?? 0) + 1);
    }
  }

  const strip = getWeekStrip(anchorYmd);
  let total = 0;

  const days: WeeklyActivityDay[] = strip.map((day) => {
    const count = completedByDate.get(day.date) ?? 0;
    const scheduledCount = activeHabits.filter((h) => isHabitScheduledOnDate(h, day.date)).length;
    const percent = scheduledCount > 0 ? Math.min(100, Math.round((count / scheduledCount) * 100)) : 0;
    total += count;
    return {
      label: day.dayName,
      date: day.date,
      count,
      scheduledCount,
      percent,
    };
  });

  const average = Math.round((total / 7) * 10) / 10;
  return { days, average };
}
