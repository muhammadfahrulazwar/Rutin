import type { Habit, HabitLog, UserSettings } from './types';

export interface RutinBackupPayload {
  version: 1;
  exportedAt: string;
  habits: Habit[];
  logs: HabitLog[];
  settings: UserSettings;
}

export type ParseBackupResult =
  | { ok: true; data: RutinBackupPayload }
  | { ok: false; error: string };

export function serializeBackupJson(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
  settings: UserSettings,
): string {
  const payload: RutinBackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    habits: [...habits],
    logs: [...logs],
    settings,
  };
  return JSON.stringify(payload, null, 2);
}

function isObjectRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isValidHabit(value: unknown): value is Habit {
  if (!isObjectRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.icon === 'string' &&
    typeof value.color === 'string' &&
    typeof value.frequency === 'string' &&
    typeof value.timeOfDay === 'string' &&
    typeof value.scheduledTime === 'string' &&
    typeof value.reminderEnabled === 'boolean' &&
    typeof value.archived === 'boolean' &&
    typeof value.createdAt === 'string'
  );
}

function isValidHabitLog(value: unknown): value is HabitLog {
  if (!isObjectRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.habitId === 'string' &&
    typeof value.date === 'string' &&
    (value.status === 'completed' || value.status === 'rested') &&
    typeof value.updatedAt === 'number'
  );
}

function isValidSettings(value: unknown): value is UserSettings {
  if (!isObjectRecord(value)) return false;
  return (
    value.id === 'default' &&
    typeof value.userName === 'string' &&
    typeof value.onboardingCompleted === 'boolean' &&
    typeof value.pauseModeActive === 'boolean' &&
    Array.isArray(value.pausedDates) &&
    typeof value.dailyReminderTime === 'string'
  );
}

export function parseBackupJson(raw: string): ParseBackupResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return { ok: false, error: 'File bukan format JSON yang valid.' };
  }

  if (!isObjectRecord(parsed) || parsed.version !== 1) {
    return { ok: false, error: 'Versi backup rutin. tidak dikenali.' };
  }

  if (!Array.isArray(parsed.habits) || !parsed.habits.every(isValidHabit)) {
    return { ok: false, error: 'Data daftar kebiasaan di file backup tidak valid.' };
  }

  if (!Array.isArray(parsed.logs) || !parsed.logs.every(isValidHabitLog)) {
    return { ok: false, error: 'Data riwayat kebiasaan di file backup tidak valid.' };
  }

  if (!isValidSettings(parsed.settings)) {
    return { ok: false, error: 'Data pengaturan di file backup tidak valid.' };
  }

  return {
    ok: true,
    data: {
      version: 1,
      exportedAt: typeof parsed.exportedAt === 'string' ? parsed.exportedAt : '',
      habits: parsed.habits,
      logs: parsed.logs,
      settings: parsed.settings,
    },
  };
}

function escapeCsvCell(value: string): string {
  if (/[",\n\r]/.test(value)) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export function serializeLogsToCsv(
  habits: readonly Habit[],
  logs: readonly HabitLog[],
): string {
  const habitNameById = new Map(habits.map((h) => [h.id, h.name]));
  const header = 'tanggal,kebiasaan,status,alasan_istirahat,catatan,detik_fokus';
  const sortedLogs = [...logs].sort((a, b) => a.date.localeCompare(b.date));

  const rows = sortedLogs.map((log) => {
    const habitName = habitNameById.get(log.habitId) ?? log.habitId;
    return [
      escapeCsvCell(log.date),
      escapeCsvCell(habitName),
      escapeCsvCell(log.status),
      escapeCsvCell(log.restReason ?? ''),
      escapeCsvCell(log.restNote ?? ''),
      String(log.focusSeconds ?? 0),
    ].join(',');
  });

  return [header, ...rows].join('\n');
}
