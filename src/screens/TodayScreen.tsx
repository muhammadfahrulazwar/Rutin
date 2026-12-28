import React, { useMemo } from 'react';
import { Award, Plus, Sparkles } from 'lucide-react';
import { DateStrip } from '../components/habits/DateStrip';
import { HabitCard } from '../components/habits/HabitCard';
import { MomentumPathCard } from '../components/habits/MomentumPathCard';
import { formatIndonesianDate } from '../domain/date';
import { isHabitScheduledOnDate } from '../domain/metrics';
import type { Habit, HabitLog, UserSettings } from '../domain/types';

export interface TodayScreenProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  settings: UserSettings;
  selectedDate: string;
  todayDate: string;
  onSelectDate: (ymd: string) => void;
  onToggleComplete: (habit: Habit) => void;
  onOpenDetail: (habit: Habit) => void;
  onStartFocus: (habit: Habit) => void;
  onOpenNewHabit: () => void;
  onOpenPacks: () => void;
  onOpenRecap: () => void;
}

export const TodayScreen: React.FC<TodayScreenProps> = ({
  habits,
  logs,
  settings,
  selectedDate,
  todayDate,
  onSelectDate,
  onToggleComplete,
  onOpenDetail,
  onStartFocus,
  onOpenNewHabit,
  onOpenPacks,
  onOpenRecap,
}) => {
  const pausedSet = useMemo(() => new Set(settings.pausedDates), [settings.pausedDates]);
  const scheduledHabits = useMemo(
    () =>
      habits
        .filter((h) => !h.archived && isHabitScheduledOnDate(h, selectedDate))
        .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime)),
    [habits, selectedDate],
  );

  const logsByHabitId = useMemo(() => {
    const map = new Map<string, HabitLog>();
    for (const log of logs) {
      if (log.date === selectedDate) map.set(log.habitId, log);
    }
    return map;
  }, [logs, selectedDate]);

  return (
    <div className="px-4 pt-safe pb-28">
      <header className="flex items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-[1.2] tracking-[-0.03em] text-rutin-ink">
            Hari Ini
          </h1>
          <p className="mt-0.5 text-[13px] font-medium text-rutin-muted">
            {formatIndonesianDate(selectedDate)}
          </p>
        </div>

        <button
          type="button"
          onClick={onOpenRecap}
          aria-label="Buka Rekap dan Milestone"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full border border-rutin-hairline bg-rutin-surface text-rutin-ink shadow-card transition-transform active:scale-95"
        >
          <Award size={20} strokeWidth={1.9} className="text-[#FF5A36]" />
        </button>
      </header>

      <div className="mt-3.5">
        <DateStrip
          selectedDate={selectedDate}
          todayDate={todayDate}
          onSelectDate={onSelectDate}
          habits={habits}
          logs={logs}
        />
      </div>

      <div className="mt-3.5">
        <MomentumPathCard
          habits={habits}
          logs={logs}
          selectedDate={selectedDate}
          pausedDates={pausedSet}
          onClick={onOpenRecap}
        />
      </div>

      <section className="mt-4 space-y-2.5 pb-28" aria-label="Daftar kebiasaan hari ini">
        {scheduledHabits.length === 0 ? (
          <div className="rounded-[20px] border border-dashed border-rutin-hairline bg-rutin-surface p-6 text-center">
            <Sparkles size={24} className="mx-auto text-[#FF5A36]" />
            <h2 className="mt-2 font-display text-[16px] font-semibold text-rutin-ink">
              Belum ada kebiasaan di hari ini
            </h2>
            <p className="mt-1 text-[13px] text-rutin-muted">
              Mulai dari satu kebiasaan kecil atau pakai paket rutinitas siap pakai.
            </p>
            <div className="mt-4 flex justify-center gap-2">
              <button
                type="button"
                onClick={onOpenPacks}
                className="min-h-[44px] rounded-full bg-rutin-peach px-4 text-[13px] font-semibold text-[#FF5A36]"
              >
                Lihat Paket Rutinitas
              </button>
              <button
                type="button"
                onClick={onOpenNewHabit}
                className="min-h-[44px] rounded-full bg-[#111111] px-4 text-[13px] font-semibold text-[#FFFFFF]"
              >
                Buat Sendiri
              </button>
            </div>
          </div>
        ) : (
          scheduledHabits.map((habit) => (
            <HabitCard
              key={habit.id}
              habit={habit}
              log={logsByHabitId.get(habit.id)}
              allLogs={logs}
              selectedDate={selectedDate}
              onToggleComplete={onToggleComplete}
              onOpenDetail={onOpenDetail}
              onStartFocus={onStartFocus}
            />
          ))
        )}
      </section>

      {/* Primary FAB (+) */}
      <button
        type="button"
        onClick={onOpenNewHabit}
        aria-label="Tambah kebiasaan baru"
        className="fixed right-5 bottom-[84px] z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#FF5A36] text-[#FFFFFF] shadow-[0_8px_20px_rgba(255,90,54,0.32)] transition active:scale-95 active:bg-[#E04422] hover:bg-[#E04422] sm:right-[calc(50%-215px+20px)]"
      >
        <Plus className="h-6 w-6 stroke-[2.5]" />
      </button>
    </div>
  );
};
