import React, { useMemo } from 'react';
import { Check, Coffee, Play } from 'lucide-react';
import { getSevenDayDots } from '../../domain/metrics';
import { CATEGORY_COLORS, type Habit, type HabitLog } from '../../domain/types';
import { HabitIcon } from '../ui/HabitIcon';

export interface HabitCardProps {
  habit: Habit;
  log?: HabitLog;
  allLogs: readonly HabitLog[];
  selectedDate: string;
  onToggleComplete: (habit: Habit) => void;
  onOpenDetail: (habit: Habit) => void;
  onStartFocus?: (habit: Habit) => void;
}

export const HabitCard: React.FC<HabitCardProps> = ({
  habit,
  log,
  allLogs,
  selectedDate,
  onToggleComplete,
  onOpenDetail,
  onStartFocus,
}) => {
  const palette = CATEGORY_COLORS[habit.color];
  const isCompleted = log?.status === 'completed';
  const isRested = log?.status === 'rested';

  const dots = useMemo(
    () => getSevenDayDots(habit, allLogs, selectedDate),
    [habit, allLogs, selectedDate],
  );

  return (
    <article
      className={`flex items-center gap-3 rounded-[20px] border bg-rutin-surface px-4 py-3.5 shadow-card transition-colors ${
        isRested ? 'border-[#FFB703]/45 bg-rutin-rest' : 'border-rutin-hairline'
      }`}
    >
      <button
        type="button"
        onClick={() => onOpenDetail(habit)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]/40 rounded-[14px]"
      >
        <span
          className="flex h-[40px] w-[40px] shrink-0 items-center justify-center rounded-full"
          style={{ backgroundColor: 'color-mix(in srgb, ' + palette.hex + ' 12%, var(--rutin-surface))', color: palette.hex }}
        >
          <HabitIcon id={habit.icon} size={20} />
        </span>

        <span className="min-w-0 flex-1">
          <span className="block truncate font-display text-[15px] font-semibold leading-[1.35] text-rutin-ink">
            {habit.name}
          </span>

          <span className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[12px] text-rutin-muted tabular-nums">
            {habit.targetLabel ? (
              <span>{habit.targetLabel}</span>
            ) : (
              <span>{habit.scheduledTime}</span>
            )}
            {habit.habitStackAfter && (
              <span className="truncate text-rutin-muted">· Setelah {habit.habitStackAfter}</span>
            )}
            {isRested && (
              <span className="inline-flex items-center gap-1 rounded-full bg-rutin-gold px-2 py-0.5 text-[11px] font-medium text-rutin-amber">
                <Coffee size={11} /> Istirahat
              </span>
            )}
          </span>

          {/* 7-Day Micro-Rhythm Dots */}
          <span className="mt-1.5 flex items-center gap-[5px]" aria-label="Ritme 7 hari terakhir">
            {dots.map((dot) => {
              const bg =
                dot.status === 'completed'
                  ? palette.hex
                  : dot.status === 'rested'
                    ? '#FFB703'
                    : 'var(--rutin-hairline)';
              return (
                <span
                  key={dot.date}
                  className="h-[6px] w-[6px] rounded-full"
                  style={{ backgroundColor: bg }}
                />
              );
            })}
          </span>
        </span>
      </button>

      {/* Inline Quick-Timer Pill */}
      {habit.durationMinutes && habit.durationMinutes > 0 && onStartFocus && (
        <button
          type="button"
          onClick={() => onStartFocus(habit)}
          aria-label={`Mulai sesi fokus ${habit.name} ${habit.durationMinutes} menit`}
          className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold tabular-nums transition-transform active:scale-95"
          style={{ backgroundColor: 'color-mix(in srgb, ' + palette.hex + ' 12%, var(--rutin-surface))', color: palette.hex }}
        >
          <Play size={11} fill="currentColor" aria-hidden="true" />
          {habit.durationMinutes}m
        </button>
      )}

      {/* 48x48px touch target check button */}
      <button
        type="button"
        onClick={() => onToggleComplete(habit)}
        aria-pressed={isCompleted}
        aria-label={isCompleted ? `Batalkan selesai ${habit.name}` : `Tandai selesai ${habit.name}`}
        className="flex h-[48px] w-[48px] -mr-2 shrink-0 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]/40"
      >
        <span
          className={`flex h-[32px] w-[32px] items-center justify-center rounded-full border-2 transition-all ${
            isCompleted
              ? 'border-[#111111] bg-[#111111] text-[#FFFFFF] scale-100'
              : 'border-rutin-outline bg-rutin-surface text-transparent hover:border-rutin-muted'
          }`}
        >
          <Check size={17} strokeWidth={2.8} aria-hidden="true" />
        </span>
      </button>
    </article>
  );
};
