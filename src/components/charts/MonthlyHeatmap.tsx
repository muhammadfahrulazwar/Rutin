import React, { useMemo } from 'react';
import { getMonthGrid, INDONESIAN_MONTHS } from '../../domain/date';
import { buildMonthlyHeatmap } from '../../domain/metrics';
import type { Habit, HabitLog } from '../../domain/types';

export interface MonthlyHeatmapProps {
  year: number;
  monthIndex: number;
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  todayDate: string;
}

const WEEKDAY_LABELS = ['S', 'S', 'R', 'K', 'J', 'S', 'M'] as const;

const LEVEL_CLASSES: Record<0 | 1 | 2 | 3 | 4, string> = {
  0: 'bg-rutin-surface-subtle text-rutin-muted',
  1: 'bg-[#2EC4B6]/20 text-rutin-ink',
  2: 'bg-[#2EC4B6]/45 text-rutin-ink',
  3: 'bg-[#2EC4B6]/75 text-[#FFFFFF]',
  4: 'bg-[#2EC4B6] text-[#FFFFFF]',
};

export const MonthlyHeatmap: React.FC<MonthlyHeatmapProps> = ({
  year,
  monthIndex,
  habits,
  logs,
  todayDate,
}) => {
  const cells = useMemo(() => {
    const grid = getMonthGrid(year, monthIndex);
    const data = buildMonthlyHeatmap(habits, logs, year, monthIndex);
    const byDate = new Map(data.map((d) => [d.date, d]));
    return grid.map((cell) => {
      const entry = byDate.get(cell.date);
      return {
        ...cell,
        level: entry?.level ?? (0 as 0 | 1 | 2 | 3 | 4),
        completedCount: entry?.completedCount ?? 0,
      };
    });
  }, [year, monthIndex, habits, logs]);

  return (
    <section className="rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0">
          <h2 className="font-display text-[15px] font-semibold leading-tight text-rutin-ink">
            {INDONESIAN_MONTHS[monthIndex] ?? ''} {year}
          </h2>
          <p className="text-[11px] font-medium text-rutin-muted">Heatmap Bulanan</p>
        </div>
        <div className="flex shrink-0 items-center gap-1" aria-hidden="true">
          {([0, 1, 2, 3, 4] as const).map((lvl) => (
            <span key={lvl} className={`h-2.5 w-2.5 rounded-[4px] ${LEVEL_CLASSES[lvl]}`} />
          ))}
        </div>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAY_LABELS.map((label, idx) => (
          <span key={idx} className="text-[11px] font-medium text-rutin-muted">
            {label}
          </span>
        ))}
        {cells.map((cell) => (
          <div
            key={cell.date}
            title={`${cell.date}: ${cell.completedCount} selesai`}
            className={`flex aspect-square items-center justify-center rounded-[8px] text-[11px] font-semibold tabular-nums ${
              cell.inCurrentMonth ? LEVEL_CLASSES[cell.level] : 'bg-transparent text-transparent'
            } ${cell.date === todayDate && cell.inCurrentMonth ? 'ring-2 ring-[#111111]' : ''}`}
          >
            {cell.inCurrentMonth ? cell.dayNumber : ''}
          </div>
        ))}
      </div>
    </section>
  );
};
