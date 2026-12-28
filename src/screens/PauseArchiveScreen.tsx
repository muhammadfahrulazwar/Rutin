import React, { useMemo } from 'react';
import { ChevronLeft, RotateCcw } from 'lucide-react';
import { HabitIcon } from '../components/ui/HabitIcon';
import { calculateSixtyRepProgress } from '../domain/metrics';
import { CATEGORY_COLORS, type Habit, type HabitLog, type UserSettings } from '../domain/types';

export interface PauseArchiveScreenProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  settings: UserSettings;
  onBack: () => void;
  onTogglePauseMode: (active: boolean) => void;
  onReactivateHabit: (habitId: string) => void;
}

export const PauseArchiveScreen: React.FC<PauseArchiveScreenProps> = ({
  habits,
  logs,
  settings,
  onBack,
  onTogglePauseMode,
  onReactivateHabit,
}) => {
  const archivedOrCompleted = useMemo(
    () =>
      habits.filter((h) => h.archived || calculateSixtyRepProgress(h.id, logs).isComplete),
    [habits, logs],
  );

  return (
    <div className="app-shell min-h-[100dvh] px-4 pt-safe pb-10">
      <header className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
        >
          <ChevronLeft size={22} />
        </button>
        <h1 className="font-display text-[17px] font-semibold text-rutin-ink">Jeda & Arsip</h1>
        <span className="w-[44px]" aria-hidden="true" />
      </header>

      <section className="mt-5 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="font-display text-[16px] font-bold text-rutin-ink">
              Mode Jeda (Liburan / Sakit)
            </h2>
            <p className="mt-1 text-[13px] leading-relaxed text-rutin-body">
              Melindungi streak-mu agar tidak terputus selama kamu beristirahat.
            </p>
            {settings.pauseModeActive && (
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-rutin-aqua px-2.5 py-1 text-[11px] font-semibold text-rutin-teal">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2EC4B6]" />
                Aktif
              </span>
            )}
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={settings.pauseModeActive}
            aria-label="Aktifkan Mode Jeda"
            onClick={() => onTogglePauseMode(!settings.pauseModeActive)}
            className={`relative mt-1 h-[30px] w-[52px] shrink-0 rounded-full transition-colors ${
              settings.pauseModeActive ? 'bg-[#FF5A36]' : 'bg-rutin-hairline'
            }`}
          >
            <span
              className={`block h-[24px] w-[24px] rounded-full bg-rutin-surface shadow transition-transform ${
                settings.pauseModeActive ? 'translate-x-[25px]' : 'translate-x-[3px]'
              }`}
            />
          </button>
        </div>
      </section>

      <section className="mt-6">
        <h2 className="font-display text-[15px] font-semibold text-rutin-ink">
          Kebiasaan Tuntas & Arsip ({archivedOrCompleted.length})
        </h2>

        {archivedOrCompleted.length === 0 ? (
          <div className="mt-3 rounded-[20px] border border-dashed border-rutin-hairline bg-rutin-surface p-5 text-center text-[13px] text-rutin-muted">
            Belum ada kebiasaan yang diarsipkan atau mencapai 60 repetisi.
          </div>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {archivedOrCompleted.map((habit) => {
              const palette = CATEGORY_COLORS[habit.color];
              const prog = calculateSixtyRepProgress(habit.id, logs);
              return (
                <div
                  key={habit.id}
                  className="flex items-center justify-between gap-3 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full"
                      style={{ backgroundColor: 'color-mix(in srgb, ' + palette.hex + ' 12%, var(--rutin-surface))', color: palette.hex }}
                    >
                      <HabitIcon id={habit.icon} size={20} />
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-display text-[15px] font-semibold text-rutin-ink">
                        {habit.name}
                      </p>
                      <p className="text-[12px] text-[#2EC4B6] tabular-nums">
                        {prog.completed} Repetisi · {prog.isComplete ? 'Target Tercapai' : 'Diarsipkan'}
                      </p>
                    </div>
                  </div>
                  {habit.archived && (
                    <button
                      type="button"
                      onClick={() => onReactivateHabit(habit.id)}
                      className="inline-flex min-h-[38px] shrink-0 items-center gap-1 rounded-full bg-rutin-surface-subtle px-3.5 text-[12px] font-semibold text-rutin-ink"
                    >
                      <RotateCcw size={13} />
                      Aktifkan
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
