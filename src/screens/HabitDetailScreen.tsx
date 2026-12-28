import React, { useMemo } from 'react';
import { Check, ChevronLeft, Moon, Pencil, Trash2 } from 'lucide-react';
import { HabitIcon } from '../components/ui/HabitIcon';
import { addDays, getMonthGrid, INDONESIAN_MONTHS, parseLocalDate } from '../domain/date';
import {
  calculateConsistencyScore,
  calculateHabitStreak,
  calculateSixtyRepProgress,
  isHabitScheduledOnDate,
} from '../domain/metrics';
import { CATEGORY_COLORS, type Habit, type HabitLog, type UserSettings } from '../domain/types';

export interface HabitDetailScreenProps {
  habit: Habit;
  logs: readonly HabitLog[];
  settings: UserSettings;
  selectedDate: string;
  onBack: () => void;
  onEdit: (habit: Habit) => void;
  onToggleComplete: (habit: Habit) => void;
  onOpenRest: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

const WEEKDAYS = ['S', 'S', 'R', 'K', 'J', 'S', 'M'] as const;

export const HabitDetailScreen: React.FC<HabitDetailScreenProps> = ({
  habit,
  logs,
  settings,
  selectedDate,
  onBack,
  onEdit,
  onToggleComplete,
  onOpenRest,
  onDelete,
}) => {
  const palette = CATEGORY_COLORS[habit.color];
  const pausedSet = useMemo(() => new Set(settings.pausedDates), [settings.pausedDates]);
  const selectedObj = useMemo(() => parseLocalDate(selectedDate), [selectedDate]);

  const habitLogs = useMemo(() => logs.filter((l) => l.habitId === habit.id), [logs, habit.id]);
  const logByDate = useMemo(() => new Map(habitLogs.map((l) => [l.date, l])), [habitLogs]);
  const todayLog = logByDate.get(selectedDate);
  const isCompleted = todayLog?.status === 'completed';

  const climb = useMemo(() => calculateSixtyRepProgress(habit.id, logs), [habit.id, logs]);
  const streak = useMemo(
    () => calculateHabitStreak(habit, logs, selectedDate, pausedSet),
    [habit, logs, selectedDate, pausedSet],
  );

  const accuracy = useMemo(() => {
    const dates: string[] = [];
    for (let i = -29; i <= 0; i += 1) {
      const d = addDays(selectedDate, i);
      if (isHabitScheduledOnDate(habit, d)) dates.push(d);
    }
    return calculateConsistencyScore(dates, logByDate, pausedSet);
  }, [habit, selectedDate, logByDate, pausedSet]);

  const monthGrid = useMemo(
    () => getMonthGrid(selectedObj.getFullYear(), selectedObj.getMonth()),
    [selectedObj],
  );

  return (
    <div className="app-shell min-h-[100dvh] px-4 pt-safe pb-28">
      <header className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
        >
          <ChevronLeft size={22} />
        </button>
        <h1 className="font-display text-[17px] font-semibold text-rutin-ink">Detail Kebiasaan</h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onEdit(habit)}
            aria-label="Ubah kebiasaan"
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
          >
            <Pencil size={17} />
          </button>
        </div>
      </header>

      <section className="mt-4 flex items-center justify-between gap-3 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
        <div className="min-w-0">
          <h2 className="font-display text-[22px] font-bold tracking-[-0.02em] text-rutin-ink">
            {habit.name}
          </h2>
          <p className="mt-1 text-[13px] text-rutin-muted tabular-nums">
            {habit.frequency === 'daily'
              ? 'Setiap Hari'
              : habit.frequency === '3x_week'
                ? '3x/Minggu'
                : 'Kustom'}{' '}
            · {habit.scheduledTime}
          </p>
        </div>
        <span
          className="flex h-[48px] w-[48px] shrink-0 items-center justify-center rounded-[16px]"
          style={{ backgroundColor: 'color-mix(in srgb, ' + palette.hex + ' 12%, var(--rutin-surface))', color: palette.hex }}
        >
          <HabitIcon id={habit.icon} size={24} />
        </span>
      </section>

      {/* 60-Repetition Climb Bar */}
      <section className="mt-4 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
        <p className="font-display text-[15px] font-semibold text-rutin-ink">
          Perjalanan 60 Repetisi
        </p>
        <p className="mt-1 font-display text-[24px] font-bold text-rutin-ink tabular-nums">
          {climb.completed}{' '}
          <span className="text-[14px] font-medium text-rutin-muted">/ 60 Repetisi</span>
        </p>

        <div className="mt-3 h-3 w-full overflow-hidden rounded-full bg-rutin-surface-subtle">
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{ width: `${climb.percent}%`, backgroundColor: palette.hex }}
          />
        </div>
        <div className="mt-1.5 flex justify-between text-[11px] font-medium text-rutin-muted tabular-nums">
          <span>0</span>
          <span>20</span>
          <span>30</span>
          <span>40</span>
          <span>50</span>
          <span>60</span>
        </div>
        <p className="mt-2 text-[12px] text-rutin-muted tabular-nums">
          Level {climb.level} ·{' '}
          {climb.isComplete ? 'Target 60 repetisi tuntas!' : `${climb.remaining} repetisi lagi ke target`}
        </p>
      </section>

      {/* Monthly Dot Calendar */}
      <section className="mt-4 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
        <h3 className="font-display text-[15px] font-semibold text-rutin-ink">
          Kalender Konsistensi · {INDONESIAN_MONTHS[selectedObj.getMonth()] ?? ''}
        </h3>
        <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
          {WEEKDAYS.map((w, idx) => (
            <span key={idx} className="text-[11px] font-medium text-rutin-muted">
              {w}
            </span>
          ))}
          {monthGrid.map((cell) => {
            const log = logByDate.get(cell.date);
            const bg =
              !cell.inCurrentMonth
                ? 'transparent'
                : log?.status === 'completed'
                  ? palette.hex
                  : log?.status === 'rested'
                    ? '#FFB703'
                    : 'var(--rutin-surface-subtle)';
            const textColor =
              !cell.inCurrentMonth
                ? 'transparent'
                : log?.status === 'completed' || log?.status === 'rested'
                  ? '#FFFFFF'
                  : '#3A3A3C';
            return (
              <div
                key={cell.date}
                style={{ backgroundColor: bg, color: textColor }}
                className="mx-auto flex h-9 w-9 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums"
              >
                {cell.inCurrentMonth ? cell.dayNumber : ''}
              </div>
            );
          })}
        </div>
      </section>

      {/* 3 Compact Metrics */}
      <div className="mt-4 grid grid-cols-3 gap-2.5">
        <div className="rounded-[16px] border border-rutin-hairline bg-rutin-surface p-3 text-center shadow-card">
          <p className="text-[11px] text-rutin-muted">Akurasi</p>
          <p className="mt-1 font-display text-[18px] font-bold text-rutin-ink tabular-nums">
            {accuracy}%
          </p>
        </div>
        <div className="rounded-[16px] border border-rutin-hairline bg-rutin-surface p-3 text-center shadow-card">
          <p className="text-[11px] text-rutin-muted">Streak</p>
          <p className="mt-1 font-display text-[18px] font-bold text-rutin-ink tabular-nums">
            {streak.current} Hari
          </p>
        </div>
        <div className="rounded-[16px] border border-rutin-hairline bg-rutin-surface p-3 text-center shadow-card">
          <p className="text-[11px] text-rutin-muted">Selesai</p>
          <p className="mt-1 font-display text-[18px] font-bold text-rutin-ink tabular-nums">
            {climb.completed} Kali
          </p>
        </div>
      </div>

      <div className="mt-4 flex justify-center">
        <button
          type="button"
          onClick={() => onDelete(habit)}
          className="inline-flex min-h-[44px] items-center justify-center gap-1.5 text-[13px] font-medium text-[#E5484D]"
        >
          <Trash2 size={15} />
          Hapus Kebiasaan
        </button>
      </div>

      {/* Sticky dual-action footer */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-rutin-hairline bg-rutin-canvas/95 px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] backdrop-blur-md">
        <div className="mx-auto flex max-w-[430px] items-center gap-2.5">
          <button
            type="button"
            onClick={() => onOpenRest(habit)}
            className="flex h-12 shrink-0 items-center justify-center gap-1.5 rounded-full border border-rutin-hairline bg-rutin-surface px-4 text-sm font-semibold text-rutin-body transition active:scale-[0.98]"
          >
            <Moon className="h-4 w-4 text-rutin-muted" />
            Istirahat
          </button>

          <button
            type="button"
            onClick={() => onToggleComplete(habit)}
            className="flex h-12 flex-1 items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-5 text-sm font-semibold text-white shadow-[0_6px_16px_rgba(255,90,54,0.28)] transition active:scale-[0.98] active:bg-[#E04422] hover:bg-[#E04422]"
          >
            <Check className="h-4 w-4 stroke-[2.5]" />
            {isCompleted ? 'Selesai Hari Ini' : 'Tandai Selesai'}
          </button>
        </div>
      </div>
    </div>
  );
};
