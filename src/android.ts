import { addDays } from './domain/date';
import { calculateGlobalStreak, isHabitScheduledOnDate } from './domain/metrics';
import type { Habit, HabitLog } from './domain/types';

declare global {
  interface Window {
    Rutin?: {
      iconMode(): number;
      chooseIcon(index: number): boolean;
      readProgress(): string | null;
      saveProgress(json: string): boolean;
      shareRecap(data: string): boolean;
      widgets(data: string): void;
      pin(streak: boolean): void;
      reminders(times: string): void;
      times(): string;
    };
  }
}

export function widgetHabits(habits: readonly Habit[], date: string) {
  return habits.filter(h => !h.archived && isHabitScheduledOnDate(h, date))
    .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime)).slice(0, 4);
}

export function widgetData(habits: Habit[], logs: HabitLog[], today: string, paused: string[]) {
  const dates = new Set(paused);
  const data: Record<string, { streak: number; rows: string }> = {};
  for (let i = 0; i < 8; i++) {
    const date = addDays(today, i);
    const done = new Set(logs.filter(l => l.date === date && l.status === 'completed').map(l => l.habitId));
    data[date] = {
      streak: calculateGlobalStreak(habits, logs, date, dates).current,
      rows: widgetHabits(habits, date).map(h => (done.has(h.id) ? '✓  ' : '○  ') + h.name.slice(0, 22)).join('\n'),
    };
  }
  return JSON.stringify(data);
}
