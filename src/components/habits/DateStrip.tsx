import React, { useMemo } from 'react';
import { getWeekStrip } from '../../domain/date';
import { isHabitScheduledOnDate } from '../../domain/metrics';
import type { Habit, HabitLog } from '../../domain/types';

export interface DateStripProps {
  selectedDate: string;
  todayDate: string;
  onSelectDate: (dateYmd: string) => void;
  habits: readonly Habit[];
  logs: readonly HabitLog[];
}

export const DateStrip: React.FC<DateStripProps> = ({
  selectedDate,
  todayDate,
  onSelectDate,
  habits,
  logs,
}) => {
  const days = useMemo(() => getWeekStrip(selectedDate), [selectedDate]);

  return (
    <div className="grid grid-cols-7 gap-1" role="tablist" aria-label="Pilih tanggal minggu ini">
      {days.map((day) => {
        const isSelected = day.date === selectedDate;
        const isToday = day.date === todayDate;
        const scheduled = habits.filter((h) => isHabitScheduledOnDate(h, day.date));
        const dayLogs = logs.filter((l) => l.date === day.date);
        const completedCount = dayLogs.filter((l) => l.status === 'completed').length;
        const restedCount = dayLogs.filter((l) => l.status === 'rested').length;
        const dotCount = Math.min(3, Math.max(1, scheduled.length));

        return (
          <button
            key={day.date}
            type="button"
            role="tab"
            aria-selected={isSelected}
            aria-label={`${day.dayName} ${day.dayNumber}`}
            onClick={() => onSelectDate(day.date)}
            className={`flex min-h-[64px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-[16px] px-1 py-2 transition-all ${
              isSelected
                ? 'bg-[#FF5A36] text-[#FFFFFF] shadow-[0_4px_12px_rgba(255,90,54,0.28)]'
                : isToday
                  ? 'bg-rutin-surface text-rutin-ink ring-1 ring-rutin-hairline'
                  : 'bg-transparent text-rutin-body hover:bg-rutin-surface-subtle'
            }`}
          >
            <span
              className={`text-[11px] font-medium leading-none ${
                isSelected ? 'text-[#FFFFFF]/85' : 'text-rutin-muted'
              }`}
            >
              {day.dayName}
            </span>
            <span
              className={`font-display tabular-nums text-[16px] font-bold leading-none ${
                isSelected ? 'text-[#FFFFFF]' : 'text-rutin-ink'
              }`}
            >
              {day.dayNumber}
            </span>
            <span className="mt-0.5 flex items-center justify-center gap-[3px]" aria-hidden="true">
              {Array.from({ length: dotCount }).map((_, idx) => {
                const filled = idx < completedCount;
                const rested = !filled && idx < completedCount + restedCount;
                const bg = isSelected
                  ? filled
                    ? '#FFFFFF'
                    : rested
                      ? '#FFF8E6'
                      : 'rgba(255,255,255,0.32)'
                  : filled
                    ? '#FF5A36'
                    : rested
                      ? '#FFB703'
                      : 'var(--rutin-hairline)';
                return (
                  <span
                    key={idx}
                    className="h-[4px] w-[4px] rounded-full"
                    style={{ backgroundColor: bg }}
                  />
                );
              })}
            </span>
          </button>
        );
      })}
    </div>
  );
};
