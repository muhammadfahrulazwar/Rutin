import React, { useMemo, useState } from 'react';
import { Award, ChevronLeft, Flame, Share2, Star } from 'lucide-react';
import { exportRecapPng } from '../components/charts/ShareRecapCanvas';
import {
  calculateGlobalStreak,
  calculateMomentumPath,
  calculateOverallConsistency,
  calculateSixtyRepProgress,
} from '../domain/metrics';
import type { Habit, HabitLog, UserSettings } from '../domain/types';

export interface MilestoneRecapScreenProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  settings: UserSettings;
  todayDate: string;
  onClose: () => void;
}

export const MilestoneRecapScreen: React.FC<MilestoneRecapScreenProps> = ({
  habits,
  logs,
  settings,
  todayDate,
  onClose,
}) => {
  const [failed, setFailed] = useState(false);
  const [exporting, setExporting] = useState(false);
  const pausedSet = useMemo(() => new Set(settings.pausedDates), [settings.pausedDates]);

  const maxReps = useMemo(
    () => Math.max(0, ...habits.map((h) => calculateSixtyRepProgress(h.id, logs).completed)),
    [habits, logs],
  );
  const isReached60 = maxReps >= 60;
  const completedMilestoneHabit = useMemo(
    () => habits.find((h) => calculateSixtyRepProgress(h.id, logs).isComplete) ?? null,
    [habits, logs],
  );
  const weeklyConsistency = useMemo(
    () => calculateOverallConsistency(habits, logs, todayDate, 7, pausedSet),
    [habits, logs, todayDate, pausedSet],
  );
  const streak = useMemo(
    () => calculateGlobalStreak(habits, logs, todayDate, pausedSet),
    [habits, logs, todayDate, pausedSet],
  );
  const momentum = useMemo(
    () => calculateMomentumPath(habits, logs, todayDate, pausedSet),
    [habits, logs, todayDate, pausedSet],
  );

  const weeklyCompleted = useMemo(
    () => logs.filter((l) => l.status === 'completed').length,
    [logs],
  );

  const handleShare = async () => {
    if (exporting) return;
    setFailed(false);
    setExporting(true);
    try {
      await exportRecapPng({
        mode: completedMilestoneHabit ? 'milestone' : 'weekly',
        habitName: completedMilestoneHabit?.name,
        consistencyPercent: weeklyConsistency,
        completedCount: weeklyCompleted,
        totalScheduled: Math.max(weeklyCompleted, habits.length * 7),
        streakDays: streak.current,
        momentumScores: momentum.points.map((p) => p.score),
        periodLabel: 'Rekap Minggu Ini',
      });
    } catch {
      setFailed(true);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="app-shell min-h-[100dvh] px-4 pt-safe pb-10">
      <header className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onClose}
          aria-label="Kembali"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
        >
          <ChevronLeft size={22} />
        </button>
        <h1 className="font-display text-[17px] font-semibold text-rutin-ink">
          Rekap & Milestone
        </h1>
        <button
          type="button"
          onClick={handleShare}
          disabled={exporting}
          aria-label="Bagikan rekap"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
        >
          <Share2 size={18} />
        </button>
      </header>

      <section className="mt-5 rounded-[22px] border border-rutin-hairline bg-rutin-surface p-6 text-center shadow-card">
        <span className="mx-auto flex h-[56px] w-[56px] items-center justify-center rounded-full bg-rutin-aqua text-[#2EC4B6]">
          <Award size={28} />
        </span>
        <p className="mt-3 font-display text-5xl font-bold leading-none text-[#FF5A36] tabular-nums">
          {isReached60 ? '60' : `${maxReps}/60`}
        </p>
        <span
          className={`mt-2 inline-block rounded-full px-4 py-1 font-display text-[14px] font-semibold ${
            isReached60 ? 'bg-[#2EC4B6] text-[#FFFFFF]' : 'bg-rutin-aqua text-rutin-teal'
          }`}
        >
          {isReached60 ? 'Repetisi Tuntas!' : 'Menuju Target 60'}
        </span>
        <p className="mt-3 text-[13px] leading-relaxed text-rutin-body">
          {completedMilestoneHabit
            ? `Selamat! Kebiasaan "${completedMilestoneHabit.name}" sudah menembus 60 repetisi.`
            : 'Terus jaga ritmemu menuju 60 repetisi pertama — setiap langkah kecil dihitung.'}
        </p>
      </section>

      <section className="mt-4 rounded-[22px] border border-rutin-hairline bg-rutin-surface p-5 shadow-card">
        <p className="font-display text-[15px] font-semibold text-rutin-ink">Rekap Minggu Ini</p>
        <p className="mt-1 font-display text-[22px] font-bold text-rutin-ink tabular-nums">
          {weeklyConsistency}% <span className="text-[14px] font-medium text-rutin-muted">Konsistensi</span> ·{' '}
          <span className="text-[#2EC4B6]">{weeklyCompleted}</span>{' '}
          <span className="text-[14px] font-medium text-rutin-muted">Selesai</span>
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rutin-gold px-3 py-1.5 text-[12px] font-semibold text-rutin-amber tabular-nums">
            <Flame size={14} className="text-[#FF5A36]" />
            {streak.current} Hari Beruntun
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rutin-surface-subtle px-3 py-1.5 text-[12px] font-semibold text-rutin-body">
            <Star size={14} className="text-[#FFB703]" />
            {momentum.statusLabel}
          </span>
        </div>
      </section>

      <div className="mt-6 flex flex-col gap-3">
        <button
          type="button"
          disabled={exporting}
          onClick={handleShare}
          className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5A36] font-display text-[15px] font-semibold text-[#FFFFFF] shadow-fab hover:bg-[#E04422]"
        >
          <Share2 size={18} />
          Bagikan Rekap
        </button>
        {failed && <p role="alert" className="mt-2 text-center text-sm">Rekap gagal dibuat. Coba lagi.</p>}

        <button
          type="button"
          onClick={onClose}
          className="min-h-[48px] w-full rounded-full font-display text-[15px] font-semibold text-rutin-ink"
        >
          Selesai
        </button>
      </div>
    </div>
  );
};
