import React, { useId, useMemo } from 'react';
import { buildWeeklyActivity } from '../../domain/metrics';
import type { Habit, HabitLog } from '../../domain/types';

export interface WeeklyAreaChartProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  anchorDate: string;
}

export const WeeklyAreaChart: React.FC<WeeklyAreaChartProps> = ({
  habits,
  logs,
  anchorDate,
}) => {
  const gradId = useId();
  const weekly = useMemo(
    () => buildWeeklyActivity(habits, logs, anchorDate),
    [habits, logs, anchorDate],
  );

  const width = 300;
  const height = 104;
  const padX = 12;
  const padY = 14;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;
  const maxVal = Math.max(1, ...weekly.days.map((d) => d.count));

  const pts = weekly.days.map((day, idx) => ({
    x: padX + (idx / Math.max(1, weekly.days.length - 1)) * innerW,
    y: padY + innerH - (day.count / maxVal) * innerH,
  }));

  const first = pts[0] ?? { x: padX, y: padY + innerH };
  const last = pts[pts.length - 1] ?? first;
  let line = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i]!;
    const p1 = pts[i + 1]!;
    const midX = (p0.x + p1.x) / 2;
    line += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }
  const area = `${line} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`;

  return (
    <section className="rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
      <div className="flex items-center justify-between">
        <h2 className="font-display text-[15px] font-semibold text-rutin-ink">
          Aktivitas Mingguan
        </h2>
        <span className="text-[12px] font-medium text-rutin-muted tabular-nums">
          Rata-rata {weekly.average} kebiasaan/hari
        </span>
      </div>

      <svg viewBox={`0 0 ${width} ${height}`} className="mt-3 h-[104px] w-full overflow-visible" role="img" aria-label="Grafik aktivitas mingguan">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FF5A36" stopOpacity="0.26" />
            <stop offset="100%" stopColor="#FF5A36" stopOpacity="0.02" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${gradId})`} />
        <path d={line} fill="none" stroke="#FF5A36" strokeWidth="2.8" strokeLinecap="round" />
        {pts.map((pt, idx) => (
          <circle key={idx} cx={pt.x} cy={pt.y} r="3.5" fill="#FFFFFF" stroke="#FF5A36" strokeWidth="2.2" />
        ))}
      </svg>

      <div className="mt-2 grid grid-cols-7 text-center">
        {weekly.days.map((day) => (
          <span key={day.date} className="text-[11px] font-medium text-rutin-muted">
            {day.label}
          </span>
        ))}
      </div>
    </section>
  );
};
