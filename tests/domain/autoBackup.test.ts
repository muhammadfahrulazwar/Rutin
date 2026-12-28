import { beforeEach, expect, it, vi } from 'vitest';
import { startBackup } from '../../src/db/autoBackup';
import { db, createHabit, updateSettings } from '../../src/db/database';
import { ONBOARDING_STARTERS } from '../../src/domain/templates';

async function clearTestData() {
  await db.habits.clear();
  await db.logs.clear();
  await db.settings.clear();
}
beforeEach(clearTestData);

it('backs up committed changes and restores a clean install without overwriting local progress', async () => {
  const habit = await createHabit(ONBOARDING_STARTERS[0]!);
  await updateSettings({ onboardingCompleted: true });
  let snapshot = '';
  const bridge = {
    readProgress: vi.fn(() => snapshot),
    saveProgress: (value: string) => { snapshot = value; return true; },
  };
  const first = await startBackup(bridge);
  expect(bridge.readProgress).not.toHaveBeenCalled();
  await vi.waitFor(() => expect(snapshot).toContain(habit.id));
  await db.logs.put({id: 'test', habitId: habit.id, date: '2026-12-23', status: 'completed', updatedAt: 1});
  await vi.waitFor(() => expect(snapshot).toContain('"completed"'));
  first.unsubscribe();
  await clearTestData();
  const second = await startBackup(bridge);
  expect(await db.habits.get(habit.id)).toEqual(habit);
  expect((await db.logs.get('test'))?.status).toBe('completed');
  expect((await db.settings.get('default'))?.onboardingCompleted).toBe(true);
  second.unsubscribe();
});

it('preserves an unreadable backup', async () => {
  const saveProgress = vi.fn();
  await expect(startBackup({readProgress: () => '{', saveProgress})).rejects.toThrow();
  expect(saveProgress).not.toHaveBeenCalled();
});
