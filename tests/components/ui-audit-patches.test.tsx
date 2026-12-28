import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { FocusSessionScreen } from '../../src/screens/FocusSessionScreen';
import { HabitDetailScreen } from '../../src/screens/HabitDetailScreen';
import { MilestoneRecapScreen } from '../../src/screens/MilestoneRecapScreen';
import { NewHabitSheet } from '../../src/screens/NewHabitSheet';
import { OnboardingScreen } from '../../src/screens/OnboardingScreen';
import { buildTimelineSlots, TimelineScreen } from '../../src/screens/TimelineScreen';
import { TodayScreen } from '../../src/screens/TodayScreen';
import { MonthlyHeatmap } from '../../src/components/charts/MonthlyHeatmap';
import { ProfileScreen } from '../../src/screens/ProfileScreen';
import { addDays } from '../../src/domain/date';
import type { Habit, HabitLog, UserSettings } from '../../src/domain/types';

const BASE_SETTINGS: UserSettings = {
  id: 'default',
  userName: 'Pengguna rutin.',
  onboardingCompleted: true,
  dailyReminderTime: '07:00',
  pauseModeActive: false,
  pausedDates: [],
  preferredIconVariant: 'coral',
};

function makeHabit(overrides: Partial<Habit> = {}): Habit {
  return {
    id: 'h-1',
    name: 'Minum Air 2L',
    icon: 'droplet',
    color: 'blue',
    frequency: 'daily',
    timeOfDay: 'pagi',
    scheduledTime: '07:00',
    durationMinutes: 15,
    reminderEnabled: true,
    archived: false,
    createdAt: '2026-12-01',
    ...overrides,
  };
}

function makeLogs(habitId: string, count: number): HabitLog[] {
  return Array.from({ length: count }, (_, idx) => {
    const date = addDays('2026-12-23', -idx);
    return {
      id: `${habitId}_${date}`,
      habitId,
      date,
      status: 'completed',
      updatedAt: 1766386800000,
    };
  });
}

describe('UI/UX Audit v1.0 Patch Regression Suite', () => {
  it('F1: MilestoneRecapScreen shows dynamic progress 2/60 before reaching 60 reps', () => {
    const habit = makeHabit({ id: 'h-1' });
    render(
      <MilestoneRecapScreen
        habits={[habit]}
        logs={makeLogs('h-1', 2)}
        settings={BASE_SETTINGS}
        todayDate="2026-12-23"
        onClose={vi.fn()}
      />,
    );

    expect(screen.getByText('2/60')).toBeInTheDocument();
    expect(screen.getByText('Menuju Target 60')).toBeInTheDocument();
    expect(screen.queryByText('Repetisi Tuntas!')).not.toBeInTheDocument();
  });

  it('F1: MilestoneRecapScreen unlocks 60 + Repetisi Tuntas! when maxReps >= 60', () => {
    const habit = makeHabit({ id: 'h-1' });
    render(
      <MilestoneRecapScreen
        habits={[habit]}
        logs={makeLogs('h-1', 60)}
        settings={BASE_SETTINGS}
        todayDate="2026-12-23"
        onClose={vi.fn()}
      />,
    );

    expect(screen.getAllByText('60').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Repetisi Tuntas!')).toBeInTheDocument();
  });

  it('F2: NewHabitSheet renders 24-hour time (07:00), inline menit unit, and sticky Simpan Habit footer', () => {
    render(<NewHabitSheet open onClose={vi.fn()} onSave={vi.fn()} />);

    expect(screen.getByDisplayValue('07:00')).toBeInTheDocument();
    expect(screen.queryByText(/\b(AM|PM)\b/i)).not.toBeInTheDocument();
    expect(screen.getByText('menit')).toBeInTheDocument();

    const saveBtn = screen.getByRole('button', { name: 'Simpan Habit' });
    expect(saveBtn).toBeInTheDocument();
    expect(saveBtn.getAttribute('form')).toBe('new-habit-form');
    expect(saveBtn.closest('div')).toHaveClass('sticky', 'bottom-0');
  });

  it('F3: TimelineScreen collapses 08:00-19:59 empty gap into a single Waktu luang divider', () => {
    const morning = makeHabit({ id: 'h-1', name: 'Minum Air 2L', scheduledTime: '07:00' });
    const evening = makeHabit({ id: 'h-2', name: 'Baca 15 Menit', scheduledTime: '20:30' });

    const slots = buildTimelineSlots([morning, evening]);
    const gaps = slots.filter((s) => s.type === 'gap');
    expect(gaps.some((g) => g.from === '08:00' && g.to === '19:59')).toBe(true);

    render(
      <TimelineScreen
        habits={[morning, evening]}
        logs={[]}
        selectedDate="2026-12-23"
        onSelectDate={vi.fn()}
        onToggleComplete={vi.fn()}
        onOpenDetail={vi.fn()}
      />,
    );

    expect(screen.getByText('08:00–19:59')).toBeInTheDocument();
    expect(screen.getAllByText('Waktu luang').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Baca 15 Menit')).toBeInTheDocument();
  });

  it('F5: FocusSessionScreen starts in idle (Mulai), transitions to Jeda then Lanjut, with #E8E8ED track', () => {
    const habit = makeHabit({ id: 'h-1', name: 'Baca 15 Menit', durationMinutes: 15 });
    const { container } = render(
      <FocusSessionScreen habit={habit} onClose={vi.fn()} onComplete={vi.fn()} />,
    );

    const circles = container.querySelectorAll('circle');
    expect(circles[0]?.getAttribute('stroke')).toBe('#E8E8ED');
    expect(circles[0]?.getAttribute('stroke-width')).toBe('12');

    const startBtn = screen.getByRole('button', { name: /Mulai/i });
    expect(startBtn).toBeInTheDocument();

    fireEvent.click(startBtn);
    const pauseBtn = screen.getByRole('button', { name: /Jeda/i });
    expect(pauseBtn).toBeInTheDocument();

    fireEvent.click(pauseBtn);
    expect(screen.getByRole('button', { name: /Lanjut/i })).toBeInTheDocument();
  });

  it('F6: OnboardingScreen removes fake carousel dots and renders all 4 starter cards without truncate', () => {
    const { container } = render(<OnboardingScreen onComplete={vi.fn()} />);

    expect(container.querySelector('[aria-hidden="true"] .w-5')).toBeNull();
    expect(screen.getByText('Baca 15 Menit')).not.toHaveClass('truncate');
    expect(screen.getByText('Minum Air 2L')).toBeInTheDocument();
    expect(screen.getByText('Jalan Pagi')).toBeInTheDocument();
    expect(screen.getByText('Tidur 23.00')).toBeInTheDocument();
  });

  it('P2: TodayScreen hides retired pause controls when pauseModeActive is true', () => {
    render(
      <TodayScreen
        habits={[makeHabit()]}
        logs={[]}
        settings={{ ...BASE_SETTINGS, pauseModeActive: true }}
        selectedDate="2026-12-23"
        todayDate="2026-12-23"
        onSelectDate={vi.fn()}
        onToggleComplete={vi.fn()}
        onOpenDetail={vi.fn()}
        onStartFocus={vi.fn()}
        onOpenNewHabit={vi.fn()}
        onOpenPacks={vi.fn()}
        onOpenRecap={vi.fn()}
      />,
    );

    expect(screen.queryByText(/Mode Jeda aktif/)).not.toBeInTheDocument();
  });

  it('Round 2 Patch 3: HabitDetailScreen renders sticky dual-action footer with Istirahat and Tandai Selesai', () => {
    const onOpenRest = vi.fn();
    render(
      <HabitDetailScreen
        habit={makeHabit()}
        logs={[]}
        settings={BASE_SETTINGS}
        selectedDate="2026-12-23"
        onBack={vi.fn()}
        onEdit={vi.fn()}
        onToggleComplete={vi.fn()}
        onOpenRest={onOpenRest}
        onDelete={vi.fn()}
      />,
    );

    const restBtn = screen.getByRole('button', { name: /^Istirahat$/i });
    const completeBtn = screen.getByRole('button', { name: /Tandai Selesai/i });
    expect(restBtn).toBeInTheDocument();
    expect(completeBtn).toBeInTheDocument();
    expect(restBtn.closest('.fixed')).not.toBeNull();

    fireEvent.click(restBtn);
    expect(onOpenRest).toHaveBeenCalledTimes(1);
  });

  it('P2: MonthlyHeatmap splits month title and Heatmap Bulanan subtitle on 1 row', () => {
    render(
      <MonthlyHeatmap
        year={2026}
        monthIndex={11}
        habits={[makeHabit()]}
        logs={[]}
        todayDate="2026-12-23"
      />,
    );

    expect(screen.getByRole('heading', { name: 'Desember 2026' })).toBeInTheDocument();
    expect(screen.getByText('Heatmap Bulanan')).toBeInTheDocument();
  });

  it('P2: ProfileScreen renders compact coral streak widget with Hari grouped near count', () => {
    render(
      <ProfileScreen
        habits={[makeHabit()]}
        logs={[]}
        settings={BASE_SETTINGS}
        todayDate="2026-12-23"
        onOpenPacks={vi.fn()}
        onOpenRecap={vi.fn()}
      />,
    );

    expect(screen.getByText('Hari')).toBeInTheDocument();
    expect(screen.getByText('rutin.')).toBeInTheDocument();
  });
});
