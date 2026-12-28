import React, { useMemo, useState } from 'react';
import { Check } from 'lucide-react';
import { HabitIcon } from '../components/ui/HabitIcon';
import { formatIndonesianDate, getWeekStrip } from '../domain/date';
import { isHabitScheduledOnDate } from '../domain/metrics';
import { CATEGORY_COLORS, type Habit, type HabitLog } from '../domain/types';

export interface TimelineScreenProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  selectedDate: string;
  onSelectDate: (ymd: string) => void;
  onToggleComplete: (habit: Habit) => void;
  onOpenDetail: (habit: Habit) => void;
}

const HOURS = Array.from({ length: 18 }, (_, i) => i + 6); // 06:00 .. 23:00

export type TimelineSlot =
  | { type: 'hour'; hour: number; label: string; habits: Habit[] }
  | { type: 'gap'; from: string; to: string; hourCount: number };

function parseHour(timeStr: string): number {
  const [hStr] = timeStr.split(':');
  const h = Number(hStr);
  if (Number.isNaN(h)) return 7;
  return Math.max(6, Math.min(23, h));
}

function padHourStart(hour: number): string {
  return `${String(hour).padStart(2, '0')}:00`;
}

function padHourEnd(hour: number): string {
  return `${String(hour).padStart(2, '0')}:59`;
}

export function buildTimelineSlots(dayHabits: readonly Habit[]): TimelineSlot[] {
  const byHour = new Map<number, Habit[]>();
  for (const habit of dayHabits) {
    const hour = parseHour(habit.scheduledTime);
    const list = byHour.get(hour);
    if (list) list.push(habit);
    else byHour.set(hour, [habit]);
  }

  const slots: TimelineSlot[] = [];
  let emptyRun: number[] = [];

  const flushEmpty = () => {
    if (emptyRun.length === 0) return;
    if (emptyRun.length >= 2) {
      slots.push({
        type: 'gap',
        from: padHourStart(emptyRun[0]!),
        to: padHourEnd(emptyRun[emptyRun.length - 1]!),
        hourCount: emptyRun.length,
      });
    } else {
      const hour = emptyRun[0]!;
      slots.push({ type: 'hour', hour, label: padHourStart(hour), habits: [] });
    }
    emptyRun = [];
  };

  for (const hour of HOURS) {
    const slotHabits = byHour.get(hour);
    if (slotHabits && slotHabits.length > 0) {
      flushEmpty();
      slots.push({ type: 'hour', hour, label: padHourStart(hour), habits: slotHabits });
    } else {
      emptyRun.push(hour);
    }
  }
  flushEmpty();

  return slots;
}

export const TimelineScreen: React.FC<TimelineScreenProps> = ({
  habits,
  logs,
  selectedDate,
  onSelectDate,
  onToggleComplete,
  onOpenDetail,
}) => {
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  const dayHabits = useMemo(
    () =>
      habits
        .filter((h) => !h.archived && isHabitScheduledOnDate(h, selectedDate))
        .sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime)),
    [habits, selectedDate],
  );

  const timelineSlots = useMemo(() => buildTimelineSlots(dayHabits), [dayHabits]);

  const logsByHabitAndDate = useMemo(() => {
    const map = new Map<string, HabitLog>();
    for (const log of logs) map.set(`${log.habitId}_${log.date}`, log);
    return map;
  }, [logs]);

  const weekStrip = useMemo(() => getWeekStrip(selectedDate), [selectedDate]);

  return (
    <div className="px-4 pt-safe pb-28">
      <header className="flex items-center justify-between gap-3 pt-2">
        <div>
          <h1 className="font-display text-[28px] font-bold leading-[1.2] tracking-[-0.03em] text-rutin-ink">
            Timeline
          </h1>
          <p className="mt-0.5 text-[13px] font-medium text-rutin-muted">
            {formatIndonesianDate(selectedDate)}
          </p>
        </div>

        <div className="inline-flex rounded-full bg-rutin-surface-subtle p-1" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'day'}
            onClick={() => setViewMode('day')}
            className={`min-h-[36px] rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
              viewMode === 'day' ? 'bg-rutin-surface text-rutin-ink shadow-card' : 'text-rutin-muted'
            }`}
          >
            Hari
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === 'week'}
            onClick={() => setViewMode('week')}
            className={`min-h-[36px] rounded-full px-3.5 text-[13px] font-semibold transition-colors ${
              viewMode === 'week' ? 'bg-rutin-surface text-rutin-ink shadow-card' : 'text-rutin-muted'
            }`}
          >
            Minggu
          </button>
        </div>
      </header>

      {viewMode === 'day' ? (
        dayHabits.length === 0 ? (
          <div className="mt-5 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-6 text-center shadow-card">
            <p className="font-display text-[15px] font-semibold text-rutin-ink">
              Belum ada jadwal hari ini
            </p>
            <p className="mt-1 text-[12px] text-rutin-muted tabular-nums">06:00–23:59 • Waktu luang</p>
          </div>
        ) : (
          <div className="mt-5 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
            <div className="flex flex-col gap-3">
              {timelineSlots.map((slot) =>
                slot.type === 'gap' ? (
                  <div
                    key={`gap-${slot.from}-${slot.to}`}
                    className="my-1 flex items-center gap-3 px-1 py-1.5 text-xs text-rutin-muted"
                  >
                    <span className="tabular-nums">
                      {slot.from}–{slot.to}
                    </span>
                    <div className="flex-1 border-t border-dashed border-rutin-hairline" />
                    <span>Waktu luang</span>
                  </div>
                ) : (
                  <div key={`hour-${slot.hour}`} className="flex items-start gap-3">
                    <span className="w-[46px] shrink-0 pt-1 text-[12px] font-medium text-rutin-muted tabular-nums">
                      {slot.label}
                    </span>
                    <div className="relative flex-1 border-t border-rutin-surface-subtle pt-1.5 min-h-[26px]">
                      {slot.habits.length > 0 && (
                        <div className="flex flex-col gap-2">
                          {slot.habits.map((habit) => {
                            const palette = CATEGORY_COLORS[habit.color];
                            const isDone =
                              logsByHabitAndDate.get(`${habit.id}_${selectedDate}`)?.status ===
                              'completed';
                            const minHeight = Math.max(
                              52,
                              Math.min(96, (habit.durationMinutes ?? 15) * 1.4),
                            );
                            return (
                              <div
                                key={habit.id}
                                style={{ backgroundColor: palette.hex, minHeight: `${minHeight}px` }}
                                className="flex items-center justify-between gap-2 rounded-[16px] px-3.5 py-2.5 text-[#FFFFFF] shadow-card"
                              >
                                <button
                                  type="button"
                                  onClick={() => onOpenDetail(habit)}
                                  className="flex min-w-0 flex-1 items-center gap-2.5 text-left"
                                >
                                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/20">
                                    <HabitIcon id={habit.icon} size={17} />
                                  </span>
                                  <span className="min-w-0">
                                    <span className="block truncate font-display text-[14px] font-semibold">
                                      {habit.name}
                                    </span>
                                    <span className="block text-[12px] text-white/85 tabular-nums">
                                      {habit.scheduledTime}
                                      {habit.durationMinutes ? ` · ${habit.durationMinutes}m` : ''}
                                    </span>
                                  </span>
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onToggleComplete(habit)}
                                  aria-label={`Tandai selesai ${habit.name}`}
                                  className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full bg-white/20"
                                >
                                  {isDone && <Check size={16} strokeWidth={3} />}
                                </button>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        )
      ) : (
        <div className="mt-5 flex flex-col gap-3">
          {weekStrip.map((day) => {
            const scheduled = habits.filter((h) => !h.archived && isHabitScheduledOnDate(h, day.date));
            return (
              <button
                key={day.date}
                type="button"
                onClick={() => {
                  onSelectDate(day.date);
                  setViewMode('day');
                }}
                className="rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 text-left shadow-card"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display text-[15px] font-semibold text-rutin-ink">
                    {day.dayName}, {day.dayNumber}
                  </span>
                  <span className="text-[12px] font-medium text-rutin-muted tabular-nums">
                    {scheduled.length} jadwal
                  </span>
                </div>
                <div className="mt-2.5 flex flex-wrap gap-1.5">
                  {scheduled.map((habit) => {
                    const palette = CATEGORY_COLORS[habit.color];
                    const isDone =
                      logsByHabitAndDate.get(`${habit.id}_${day.date}`)?.status === 'completed';
                    return (
                      <span
                        key={habit.id}
                        style={{
                          backgroundColor: isDone ? palette.hex : 'color-mix(in srgb, ' + palette.hex + ' 12%, var(--rutin-surface))',
                          color: isDone ? '#FFFFFF' : palette.hex,
                        }}
                        className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[12px] font-semibold"
                      >
                        <HabitIcon id={habit.icon} size={12} />
                        {habit.name}
                      </span>
                    );
                  })}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
