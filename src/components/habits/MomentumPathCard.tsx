import React, { useId, useMemo } from 'react';
import { Flame, TrendingUp } from 'lucide-react';
import { calculateGlobalStreak, calculateMomentumPath } from '../../domain/metrics';
import type { Habit, HabitLog } from '../../domain/types';

export interface MomentumPathCardProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  selectedDate: string;
  pausedDates: ReadonlySet<string>;
  onClick?: () => void;
}

function buildSmoothBezier(scores: readonly number[], width: number, height: number, padY = 10) {
  const safe = scores.length >= 2 ? scores : [20, 35, 30, 50, 45, 65, 80];
  const stepX = width / Math.max(1, safe.length - 1);
  const usable = height - padY * 2;
  const pts = safe.map((v, idx) => ({
    x: idx * stepX,
    y: height - padY - (Math.max(0, Math.min(100, v)) / 100) * usable,
  }));

  const first = pts[0] ?? { x: 0, y: height - padY };
  const last = pts[pts.length - 1] ?? first;
  let line = `M ${first.x.toFixed(1)} ${first.y.toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i]!;
    const p1 = pts[i + 1]!;
    const midX = (p0.x + p1.x) / 2;
    line += ` C ${midX.toFixed(1)} ${p0.y.toFixed(1)}, ${midX.toFixed(1)} ${p1.y.toFixed(1)}, ${p1.x.toFixed(1)} ${p1.y.toFixed(1)}`;
  }

  const area = `${line} L ${last.x.toFixed(1)} ${height} L ${first.x.toFixed(1)} ${height} Z`;
  return { line, area, last };
}

export const MomentumPathCard: React.FC<MomentumPathCardProps> = ({
  habits,
  logs,
  selectedDate,
  pausedDates,
  onClick,
}) => {
  const strokeGrad = useId();
  const fillGrad = useId();

  const momentum = useMemo(
    () => calculateMomentumPath(habits, logs, selectedDate, pausedDates),
    [habits, logs, selectedDate, pausedDates],
  );
  const streak = useMemo(
    () => calculateGlobalStreak(habits, logs, selectedDate, pausedDates),
    [habits, logs, selectedDate, pausedDates],
  );
  const chart = useMemo(
    () => buildSmoothBezier(momentum.points.map((p) => p.score), 280, 66, 10),
    [momentum.points],
  );

  return (
    <section
      onClick={onClick}
      className={`rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card ${
        onClick ? 'cursor-pointer active:scale-[0.99] transition-transform' : ''
      }`}
      aria-label="Momentum Path"
    >
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-[17px] font-semibold tracking-[-0.01em] text-rutin-ink">
          Momentum Path
        </h2>
        <span className="inline-flex items-center rounded-full bg-rutin-aqua px-2.5 py-1 text-[12px] font-semibold text-rutin-teal tabular-nums">
          {momentum.doneToday}/{momentum.totalToday} Selesai
        </span>
      </div>

      <div className="mt-2.5">
        <svg viewBox="0 0 280 66" className="h-[66px] w-full overflow-visible" role="img" aria-label={`Kurva Momentum Path ${momentum.statusLabel}`}>
          <defs>
            <linearGradient id={strokeGrad} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#2EC4B6" />
              <stop offset="100%" stopColor="#FF5A36" />
            </linearGradient>
            <linearGradient id={fillGrad} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FF5A36" stopOpacity="0.14" />
              <stop offset="100%" stopColor="#2EC4B6" stopOpacity="0" />
            </linearGradient>
          </defs>
          <path d={chart.area} fill={`url(#${fillGrad})`} />
          <path d={chart.line} fill="none" stroke={`url(#${strokeGrad})`} strokeWidth="3.2" strokeLinecap="round" />
          <circle cx={chart.last.x} cy={chart.last.y} r="5" fill="#FFFFFF" stroke="#FF5A36" strokeWidth="2.6" />
        </svg>
      </div>

      <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1 rounded-full bg-rutin-gold px-2.5 py-1 text-[12px] font-semibold text-rutin-amber tabular-nums">
          <Flame size={13} strokeWidth={2.1} className="text-[#FF5A36]" aria-hidden="true" />
          {streak.current} Hari Beruntun
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-rutin-surface-subtle px-2.5 py-1 text-[12px] font-medium text-rutin-body">
          <TrendingUp size={13} strokeWidth={2} className="text-[#2EC4B6]" aria-hidden="true" />
          {momentum.statusLabel}
        </span>
      </div>
    </section>
  );
};
