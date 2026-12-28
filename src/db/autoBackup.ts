import { liveQuery } from 'dexie';
import { db, restoreBackup } from './database';
import { parseBackupJson, serializeBackupJson } from '../domain/export';

type Bridge = Pick<NonNullable<Window['Rutin']>, 'readProgress' | 'saveProgress'>;

export async function startBackup(bridge: Bridge) {
  const existing = await db.settings.get('default');
  if (!existing?.onboardingCompleted && !(await db.habits.count()) && !(await db.logs.count())) {
    const raw = bridge.readProgress();
    if (raw !== '') {
      const parsed = raw && parseBackupJson(raw);
      if (!parsed || !parsed.ok || !parsed.data.settings.onboardingCompleted) {
        throw new Error('Tidak dapat membaca cadangan');
      }
      await restoreBackup(parsed.data);
    }
  }

  // Take one consistent snapshot after committed changes, never during onboarding.
  return liveQuery(() => db.transaction('r', db.settings, db.habits, db.logs, async () => {
    const settings = await db.settings.get('default');
    if (!settings?.onboardingCompleted) return;
    return serializeBackupJson(await db.habits.toArray(), await db.logs.toArray(), settings);
  })).subscribe({
    next: raw => {
      if (raw && !bridge.saveProgress(raw)) console.warn('Gagal menyiapkan cadangan rutin.');
    },
    error: () => console.warn('Tidak dapat membaca progres rutin.'),
  });
}
