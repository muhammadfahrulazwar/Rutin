import { describe, expect, it } from 'vitest';
import {
  parseBackupJson,
  serializeBackupJson,
  serializeLogsToCsv,
} from '../../src/domain/export';
import type { Habit, HabitLog, UserSettings } from '../../src/domain/types';

const sampleHabit: Habit = {
  id: 'h1',
  name: 'Minum Air 2L',
  icon: 'droplet',
  color: 'blue',
  frequency: 'daily',
  timeOfDay: 'pagi',
  scheduledTime: '07:00',
  reminderEnabled: true,
  archived: false,
  createdAt: '2026-07-01',
};

const sampleLog: HabitLog = {
  id: 'h1_2026-07-14',
  habitId: 'h1',
  date: '2026-07-14',
  status: 'rested',
  restReason: 'Sibuk',
  restNote: 'Meeting seharian, lanjut besok',
  updatedAt: 1700000000000,
};

const sampleSettings: UserSettings = {
  id: 'default',
  userName: 'Rian',
  onboardingCompleted: true,
  pauseModeActive: false,
  pausedDates: [],
  dailyReminderTime: '07:00, 21:00',
  preferredIconVariant: 'coral',
};

describe('export and backup serialization', () => {
  it('round-trips valid backup JSON cleanly', () => {
    const json = serializeBackupJson([sampleHabit], [sampleLog], sampleSettings);
    const parsed = parseBackupJson(json);
    expect(parsed.ok).toBe(true);
    if (parsed.ok) {
      expect(parsed.data.habits).toHaveLength(1);
      expect(parsed.data.logs).toHaveLength(1);
      expect(parsed.data.settings.userName).toBe('Rian');
    }
  });

  it('rejects malformed or invalid backup JSON without throwing', () => {
    expect(parseBackupJson('{bad json').ok).toBe(false);
    expect(parseBackupJson(JSON.stringify({ version: 99 })).ok).toBe(false);
    expect(
      parseBackupJson(JSON.stringify({ version: 1, habits: 'not-array', logs: [] })).ok,
    ).toBe(false);
  });

  it('serializes logs to RFC-4180 safe CSV with Indonesian headers', () => {
    const csv = serializeLogsToCsv([sampleHabit], [sampleLog]);
    const lines = csv.trim().split('\n');
    expect(lines[0]).toBe('tanggal,kebiasaan,status,alasan_istirahat,catatan,detik_fokus');
    expect(lines[1]).toContain('2026-07-14,Minum Air 2L,rested,Sibuk,"Meeting seharian, lanjut besok",0');
  });
});
