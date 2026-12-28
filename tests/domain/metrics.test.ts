import { describe, expect, it } from 'vitest';
import {
  buildMonthlyHeatmap,
  buildWeeklyActivity,
  calculateConsistencyScore,
  calculateGlobalStreak,
  calculateHabitStreak,
  calculateMomentumPath,
  calculateSixtyRepProgress,
  getSevenDayDots,
  isHabitScheduledOnDate,
} from '../../src/domain/metrics';
import type { Habit, HabitLog } from '../../src/domain/types';

const baseHabit: Habit = {
  id: 'h1',
  name: 'Baca 15 Menit',
  icon: 'book',
  color: 'coral',
  frequency: 'daily',
  timeOfDay: 'malam',
  scheduledTime: '20:30',
  durationMinutes: 15,
  reminderEnabled: true,
  archived: false,
  createdAt: '2026-07-01',
};

function makeLog(habitId: string, date: string, status: 'completed' | 'rested' = 'completed'): HabitLog {
  return {
    id: `${habitId}_${date}`,
    habitId,
    date,
    status,
    updatedAt: 1,
  };
}

describe('metrics domain engine (guilt-free consistency)', () => {
  it('evaluates scheduling rules for daily, 3x_week, custom, and archived habits', () => {
    expect(isHabitScheduledOnDate(baseHabit, '2026-07-14')).toBe(true);
    expect(isHabitScheduledOnDate(baseHabit, '2026-06-30')).toBe(false);
    expect(isHabitScheduledOnDate({ ...baseHabit, archived: true }, '2026-07-14')).toBe(false);

    const triWeekly: Habit = { ...baseHabit, frequency: '3x_week' };
    // 2026-07-13 is Monday (1), 2026-07-14 is Tuesday (2)
    expect(isHabitScheduledOnDate(triWeekly, '2026-07-13')).toBe(true);
    expect(isHabitScheduledOnDate(triWeekly, '2026-07-14')).toBe(false);

    const custom: Habit = { ...baseHabit, frequency: 'custom', customDays: [0, 6] };
    expect(isHabitScheduledOnDate(custom, '2026-07-18')).toBe(true); // Saturday
    expect(isHabitScheduledOnDate(custom, '2026-07-14')).toBe(false);
  });

  it('preserves streak across guilt-free Rest Day and Pause Mode dates', () => {
    const logs: HabitLog[] = [
      makeLog('h1', '2026-07-10', 'completed'),
      makeLog('h1', '2026-07-11', 'rested'),
      makeLog('h1', '2026-07-12', 'completed'),
      // 2026-07-13 is paused
      makeLog('h1', '2026-07-14', 'completed'),
    ];
    const paused = new Set(['2026-07-13']);
    const streak = calculateHabitStreak(baseHabit, logs, '2026-07-14', paused);
    expect(streak.current).toBe(3);
    expect(streak.best).toBe(3);

    const globalStreak = calculateGlobalStreak([baseHabit], logs, '2026-07-14', paused);
    expect(globalStreak.current).toBe(3);
  });

  it('excludes rested and paused days from consistency penalty and never resets to 0% for 1 miss', () => {
    const dates = ['2026-07-10', '2026-07-11', '2026-07-12', '2026-07-13', '2026-07-14'];
    const logsMap = new Map<string, HabitLog>([
      ['2026-07-10', makeLog('h1', '2026-07-10', 'completed')],
      ['2026-07-11', makeLog('h1', '2026-07-11', 'rested')],
      ['2026-07-12', makeLog('h1', '2026-07-12', 'completed')],
      // 2026-07-13 missed
      // 2026-07-14 paused
    ]);
    const paused = new Set(['2026-07-14']);
    // Eligible days: 10, 12, 13 (3 days); completed: 2 -> 67%
    expect(calculateConsistencyScore(dates, logsMap, paused)).toBe(67);
  });

  it('calculates 60-repetition climb progress without resetting on missed days', () => {
    const logs = Array.from({ length: 24 }, (_, idx) =>
      makeLog('h1', `2026-07-${String((idx % 28) + 1).padStart(2, '0')}`, 'completed'),
    );
    const prog24 = calculateSixtyRepProgress('h1', logs);
    expect(prog24.completed).toBe(24);
    expect(prog24.target).toBe(60);
    expect(prog24.percent).toBe(40);
    expect(prog24.remaining).toBe(36);
    expect(prog24.isComplete).toBe(false);

    const logs60 = Array.from({ length: 60 }, (_, idx) =>
      makeLog('h1', `d-${idx}`, 'completed'),
    );
    const prog60 = calculateSixtyRepProgress('h1', logs60);
    expect(prog60.isComplete).toBe(true);
    expect(prog60.percent).toBe(100);
    expect(prog60.remaining).toBe(0);
  });

  it('builds 7-day micro-rhythm dots, momentum path, heatmap, and weekly activity', () => {
    const logs: HabitLog[] = [
      makeLog('h1', '2026-07-12', 'completed'),
      makeLog('h1', '2026-07-13', 'rested'),
      makeLog('h1', '2026-07-14', 'completed'),
    ];
    const dots = getSevenDayDots(baseHabit, logs, '2026-07-14');
    expect(dots).toHaveLength(7);
    expect(dots[4]?.status).toBe('completed');
    expect(dots[5]?.status).toBe('rested');
    expect(dots[6]?.status).toBe('completed');

    const momentum = calculateMomentumPath([baseHabit], logs, '2026-07-14', new Set());
    expect(momentum.points).toHaveLength(7);
    expect(momentum.doneToday).toBe(1);
    expect(momentum.totalToday).toBe(1);

    const heatmap = buildMonthlyHeatmap([baseHabit], logs, 2026, 6);
    expect(heatmap).toHaveLength(31);
    expect(heatmap.find((c) => c.date === '2026-07-14')?.level).toBe(4);

    const weekly = buildWeeklyActivity([baseHabit], logs, '2026-07-14');
    expect(weekly.days).toHaveLength(7);
    expect(weekly.days[1]?.count).toBe(1);
  });

  it('tetap menghitung doneToday yang akurat saat anchorYmd berada di Mode Jeda', () => {
    const habits: Habit[] = [
      { ...baseHabit, id: 'h1', name: 'Minum Air 2L', createdAt: '2026-12-01' },
      { ...baseHabit, id: 'h2', name: 'Baca 15 Menit', createdAt: '2026-12-01' },
      { ...baseHabit, id: 'h3', name: 'Jalan Pagi', createdAt: '2026-12-01' },
      { ...baseHabit, id: 'h4', name: 'Tidur 23.00', createdAt: '2026-12-01' },
    ];
    const logs: HabitLog[] = [
      makeLog('h1', '2026-12-23', 'completed'),
      makeLog('h3', '2026-12-23', 'completed'),
    ];
    const paused = new Set(['2026-12-23']);
    const result = calculateMomentumPath(habits, logs, '2026-12-23', paused);

    expect(result.statusLabel).toBe('Mode Jeda');
    expect(result.totalToday).toBe(4);
    expect(result.doneToday).toBe(2);
    expect(result.points.at(-1)?.score).toBe(100);
  });
});
