import Dexie, { type Table } from 'dexie';
import { getTodayLocal } from '../domain/date';
import type { RutinBackupPayload } from '../domain/export';
import type {
  Habit,
  HabitLog,
  HabitTemplate,
  RestReason,
  RoutinePack,
  UserSettings,
} from '../domain/types';

export class RutinDatabase extends Dexie {
  habits!: Table<Habit, string>;
  logs!: Table<HabitLog, string>;
  settings!: Table<UserSettings, string>;

  constructor() {
    super('rutin_db_v1');
    this.version(1).stores({
      habits: 'id, archived, timeOfDay, scheduledTime, createdAt',
      logs: 'id, habitId, date, status, [habitId+date]',
      settings: 'id',
    });
  }
}

export const db = new RutinDatabase();

export const DEFAULT_SETTINGS: UserSettings = {
  id: 'default',
  userName: 'Teman Rutin',
  onboardingCompleted: false,
  pauseModeActive: false,
  pausedDates: [],
  dailyReminderTime: '07:00, 21:00',
  preferredIconVariant: 'coral',
};

export async function ensureSettings(): Promise<UserSettings> {
  const existing = await db.settings.get('default');
  if (existing) return existing;
  await db.settings.put(DEFAULT_SETTINGS);
  return DEFAULT_SETTINGS;
}

export async function updateSettings(partial: Partial<Omit<UserSettings, 'id'>>): Promise<void> {
  const current = await ensureSettings();
  await db.settings.put({ ...current, ...partial, id: 'default' });
}

export async function createHabit(
  template: HabitTemplate,
  createdAt = getTodayLocal(),
): Promise<Habit> {
  const habit: Habit = {
    ...template,
    id: crypto.randomUUID(),
    archived: false,
    createdAt,
  };
  await db.habits.put(habit);
  return habit;
}

export async function updateHabit(habit: Habit): Promise<void> {
  await db.habits.put(habit);
}

export async function setHabitArchived(habitId: string, archived: boolean): Promise<void> {
  await db.habits.update(habitId, { archived });
}

export async function deleteHabit(habitId: string): Promise<void> {
  await db.transaction('rw', db.habits, db.logs, async () => {
    await db.habits.delete(habitId);
    await db.logs.where('habitId').equals(habitId).delete();
  });
}

export async function toggleHabitCompletion(
  habitId: string,
  date: string,
  focusSeconds?: number,
): Promise<'completed' | 'removed'> {
  const id = `${habitId}_${date}`;
  const existing = await db.logs.get(id);

  if (existing?.status === 'completed' && focusSeconds === undefined) {
    await db.logs.delete(id);
    return 'removed';
  }

  await db.logs.put({
    id,
    habitId,
    date,
    status: 'completed',
    focusSeconds: focusSeconds ?? existing?.focusSeconds,
    updatedAt: Date.now(),
  });
  return 'completed';
}

export async function saveRestReflection(
  habitId: string,
  date: string,
  restReason: RestReason,
  restNote?: string,
): Promise<void> {
  const id = `${habitId}_${date}`;
  await db.logs.put({
    id,
    habitId,
    date,
    status: 'rested',
    restReason,
    restNote: restNote?.trim() || undefined,
    updatedAt: Date.now(),
  });
}

export async function applyRoutinePack(
  pack: RoutinePack,
  createdAt = getTodayLocal(),
): Promise<Habit[]> {
  const existingHabits = await db.habits.toArray();
  const existingNames = new Set(existingHabits.map((h) => h.name.toLowerCase()));

  const toCreate: Habit[] = pack.habits
    .filter((tpl) => !existingNames.has(tpl.name.toLowerCase()))
    .map((tpl) => ({
      ...tpl,
      id: crypto.randomUUID(),
      archived: false,
      createdAt,
    }));

  if (toCreate.length > 0) {
    await db.habits.bulkPut(toCreate);
  }
  return toCreate;
}

export async function togglePauseMode(active: boolean, todayYmd = getTodayLocal()): Promise<void> {
  const settings = await ensureSettings();
  const nextPaused = new Set(settings.pausedDates);
  if (active) {
    nextPaused.add(todayYmd);
  }
  await db.settings.put({
    ...settings,
    pauseModeActive: active,
    pausedDates: Array.from(nextPaused).sort(),
  });
}

export async function restoreBackup(payload: RutinBackupPayload): Promise<void> {
  await db.transaction('rw', db.habits, db.logs, db.settings, async () => {
    await db.habits.clear();
    await db.logs.clear();
    await db.habits.bulkPut(payload.habits);
    await db.logs.bulkPut(payload.logs);
    await db.settings.put({ ...payload.settings, id: 'default' });
  });
}
