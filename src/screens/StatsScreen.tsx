import React, { useMemo, useState } from 'react';
import { Award, ChevronRight, Flame } from 'lucide-react';
import { MonthlyHeatmap } from '../components/charts/MonthlyHeatmap';
import { WeeklyAreaChart } from '../components/charts/WeeklyAreaChart';
import { BrandLogo } from '../components/ui/BrandLogo';
import { HabitIcon } from '../components/ui/HabitIcon';
import { parseLocalDate } from '../domain/date';
import {
  calculateGlobalStreak,
  calculateOverallConsistency,
  calculateSixtyRepProgress,
} from '../domain/metrics';
import { CATEGORY_COLORS, type Habit, type HabitLog, type UserSettings } from '../domain/types';

export interface StatsScreenProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  settings: UserSettings;
  todayDate: string;
  onOpenHabitDetail: (habit: Habit) => void;
  onOpenRecap: () => void;
}

type PeriodId = 'week' | 'month' | 'year';

export const StatsScreen: React.FC<StatsScreenProps> = ({
  habits,
  logs,
  settings,
  todayDate,
  onOpenHabitDetail,
  onOpenRecap,
}) => {
  const [period, setPeriod] = useState<PeriodId>('month');
  const pausedSet = useMemo(() => new Set(settings.pausedDates), [settings.pausedDates]);
  const todayObj = useMemo(() => parseLocalDate(todayDate), [todayDate]);

  const daysWindow = period === 'week' ? 7 : period === 'month' ? 30 : 365;
  const consistency = useMemo(
    () => calculateOverallConsistency(habits, logs, todayDate, daysWindow, pausedSet),
    [habits, logs, todayDate, daysWindow, pausedSet],
  );
  const globalStreak = useMemo(
    () => calculateGlobalStreak(habits, logs, todayDate, pausedSet),
    [habits, logs, todayDate, pausedSet],
  );

  const strongestHabit = useMemo(() => {
    const active = habits.filter((h) => !h.archived);
    if (active.length === 0) return null;
    let best = active[0]!;
    let bestCount = -1;
    for (const h of active) {
      const count = calculateSixtyRepProgress(h.id, logs).completed;
      if (count > bestCount) {
        bestCount = count;
        best = h;
      }
    }
    return { habit: best, completed: Math.max(0, bestCount) };
  }, [habits, logs]);

  const ringRadius = 22;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - consistency / 100);

  return (
    <div className="px-4 pt-safe pb-28">
      <header className="flex items-center justify-between pt-2">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.03em] text-rutin-ink">
          Statistik
        </h1>
        <BrandLogo size="sm" showWordmark />
      </header>

      <div className="mt-4 grid grid-cols-3 rounded-[14px] bg-rutin-surface-subtle p-1" role="tablist">
        {(
          [
            ['week', 'Minggu'],
            ['month', 'Bulan'],
            ['year', 'Tahun'],
          ] as const
        ).map(([val, label]) => (
          <button
            key={val}
            type="button"
            role="tab"
            aria-selected={period === val}
            onClick={() => setPeriod(val)}
            className={`min-h-[38px] rounded-[10px] text-[13px] font-semibold ${
              period === val ? 'bg-rutin-surface text-rutin-ink shadow-card' : 'text-rutin-muted'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* 2 Bento KPI Cards */}
      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
          <p className="text-[12px] font-medium text-rutin-muted">Skor Konsistensi</p>
          <div className="mt-2.5 flex items-center gap-3">
            <svg width="52" height="52" viewBox="0 0 52 52" className="-rotate-90 shrink-0">
              <circle cx="26" cy="26" r={ringRadius} fill="none" stroke="#EAF9F7" strokeWidth="6" />
              <circle
                cx="26"
                cy="26"
                r={ringRadius}
                fill="none"
                stroke="#2EC4B6"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={ringCirc}
                strokeDashoffset={ringOffset}
              />
            </svg>
            <div>
              <p className="font-display text-[22px] font-bold leading-none text-rutin-ink tabular-nums">
                {consistency}%
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#2EC4B6]">Bebas bersalah</p>
            </div>
          </div>
        </div>

        <div className="rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
          <p className="text-[12px] font-medium text-rutin-muted">Streak Berjalan</p>
          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="flex h-[44px] w-[44px] shrink-0 items-center justify-center rounded-full bg-rutin-peach text-[#FF5A36]">
              <Flame size={22} />
            </span>
            <div>
              <p className="font-display text-[22px] font-bold leading-none text-rutin-ink tabular-nums">
                {globalStreak.current} Hari
              </p>
              <p className="mt-1 text-[11px] font-medium text-rutin-muted tabular-nums">
                Rekor: {globalStreak.best} hari
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <MonthlyHeatmap
          year={todayObj.getFullYear()}
          monthIndex={todayObj.getMonth()}
          habits={habits}
          logs={logs}
          todayDate={todayDate}
        />
      </div>

      <div className="mt-4">
        <WeeklyAreaChart habits={habits} logs={logs} anchorDate={todayDate} />
      </div>

      {strongestHabit && (
        <button
          type="button"
          onClick={() => onOpenHabitDetail(strongestHabit.habit)}
          className="mt-4 flex w-full items-center justify-between gap-3 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 text-left shadow-card"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span
              className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full"
              style={{
                backgroundColor: 'var(--rutin-surface-subtle)',
                color: CATEGORY_COLORS[strongestHabit.habit.color].hex,
              }}
            >
              <HabitIcon id={strongestHabit.habit.icon} size={20} />
            </span>
            <div className="min-w-0">
              <p className="text-[12px] font-medium text-rutin-muted">Kebiasaan Terkuat</p>
              <p className="truncate font-display text-[15px] font-semibold text-rutin-ink">
                {strongestHabit.habit.name}
              </p>
              <p className="text-[12px] text-[#2EC4B6] tabular-nums">
                {strongestHabit.completed} repetisi selesai
              </p>
            </div>
          </div>
          <ChevronRight size={18} className="shrink-0 text-rutin-muted" />
        </button>
      )}

      <button
        type="button"
        onClick={onOpenRecap}
        className="mt-4 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-full bg-rutin-peach font-display text-[14px] font-semibold text-[#FF5A36]"
      >
        <Award size={18} />
        Lihat Rekap & Milestone
      </button>
    </div>
  );
};
