import { Appearance } from '../components/ui/Appearance';
import { widgetHabits } from '../android';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  Cloud,
  Check,
  ChevronRight,
  Flame,
  Layers,
  Moon,
} from 'lucide-react';
import { calculateGlobalStreak } from '../domain/metrics';
import type { Habit, HabitLog, UserSettings } from '../domain/types';

export interface ProfileScreenProps {
  habits: readonly Habit[];
  logs: readonly HabitLog[];
  settings: UserSettings;
  todayDate: string;
  onOpenPacks: () => void;
  onOpenRecap: () => void;
}

export const ProfileScreen: React.FC<ProfileScreenProps> = ({
  habits,
  logs,
  settings,
  todayDate,
  onOpenPacks,
  onOpenRecap,
}) => {
  const [dark, setDark] = useState(() => document.documentElement.dataset.theme === 'dark');

  function toggleTheme() {
    const theme = dark ? 'light' : 'dark';
    document.documentElement.dataset.theme = theme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', getComputedStyle(document.body).backgroundColor);
    setDark(!dark);
    try {
      localStorage.setItem('rutin-theme', theme);
    } catch {
      // Keep the selected theme for this session.
    }
  }

  const [times, setTimes] = useState(() => window.Rutin?.times() || '');
  const [editing, setEditing] = useState(false);
  const reminderPanel = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (editing) reminderPanel.current?.scrollIntoView?.({ block: 'nearest' });
  }, [editing]);
  const [draft, setDraft] = useState<string[]>([]);
  useEffect(() => {
    const sync = () => setTimes(window.Rutin?.times() || '');
    window.addEventListener('reminder-change', sync);
    return () => window.removeEventListener('reminder-change', sync);
  }, []);

  const pausedSet = useMemo(() => new Set(settings.pausedDates), [settings.pausedDates]);
  const globalStreak = useMemo(
    () => calculateGlobalStreak(habits, logs, todayDate, pausedSet),
    [habits, logs, todayDate, pausedSet],
  );
  const activeHabits = useMemo(() => widgetHabits(habits, todayDate), [habits, todayDate]);
  const completedTodayIds = useMemo(
    () => new Set(logs.filter((l) => l.date === todayDate && l.status === 'completed').map((l) => l.habitId)),
    [logs, todayDate],
  );

  return (
    <div className="px-4 pt-safe pb-28">
      <header className="pt-2">
        <h1 className="font-display text-[28px] font-bold tracking-[-0.03em] text-rutin-ink">
          Profil & Widget
        </h1>
      </header>

      {/* Live Preview 2 Home Screen Widgets */}
      <section className="mt-4 rounded-[20px] border border-rutin-hairline bg-rutin-surface p-4 shadow-card">
        <p className="text-[13px] font-semibold text-rutin-ink">{window.Rutin ? 'Widget layar utama' : 'Pratinjau widget Android'}</p>
        <div className="mt-3 grid grid-cols-12 gap-3 rounded-[18px] bg-rutin-surface-subtle p-3">
          <div className="col-span-5 flex flex-col justify-between rounded-[18px] bg-[#FF5A36] p-3.5 text-[#FFFFFF] shadow-card">
            <div>
              <div className="flex items-start justify-between">
                <span className="font-display text-[28px] font-bold leading-none tabular-nums">
                  {globalStreak.current}
                </span>
                <Flame size={18} />
              </div>
              <p className="mt-1 text-[12px] font-medium text-white/90">Hari</p>
            </div>
            <p className="mt-3 font-display text-[13px] font-bold">rutin.</p>
          </div>

          <div className="col-span-7 rounded-[18px] bg-rutin-surface p-3 shadow-card">
            <p className="font-display text-[12px] font-bold text-rutin-ink">
              rutin<span className="text-[#FF5A36]">.</span> · Hari Ini
            </p>
            <div className="mt-2 flex flex-col gap-1.5">
              {activeHabits.length === 0 ? (
                <p className="text-[11px] text-rutin-muted">Belum ada habit aktif</p>
              ) : (
                activeHabits.map((h) => {
                  const done = completedTodayIds.has(h.id);
                  return (
                    <div key={h.id} className="flex items-center gap-1.5 text-[11px] text-rutin-body">
                      <span
                        className={`flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full ${
                          done ? 'bg-[#FF5A36] text-white' : 'border border-rutin-outline'
                        }`}
                      >
                        {done && <Check size={9} strokeWidth={3} />}
                      </span>
                      <span className="truncate">{h.name}</span>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
        {window.Rutin && <div className="mt-3 flex justify-around text-sm font-semibold text-[#FF5A36]">
          <button className="min-h-11" onClick={() => window.Rutin?.pin(true)}>+ Streak</button>
          <button className="min-h-11" onClick={() => window.Rutin?.pin(false)}>+ Hari Ini</button>
        </div>}
      </section>

      {/* Quick Navigation to Packs and Recap */}
      <section className="mt-4 overflow-hidden rounded-[20px] border border-rutin-hairline bg-rutin-surface shadow-card divide-y divide-rutin-surface-subtle">
        <button
          type="button"
          onClick={onOpenPacks}
          className="flex min-h-[54px] w-full items-center justify-between px-4 text-left"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-rutin-ink">
            <Layers size={18} className="text-[#2EC4B6]" />
            Paket Rutinitas (Template)
          </span>
          <ChevronRight size={18} className="text-rutin-muted" />
        </button>

        <button
          type="button"
          onClick={onOpenRecap}
          className="flex min-h-[54px] w-full items-center justify-between px-4 text-left"
        >
          <span className="flex items-center gap-3 text-[14px] font-semibold text-rutin-ink">
            <Award size={18} className="text-[#FFB703]" />
            Rekap & Milestone
          </span>
          <ChevronRight size={18} className="text-rutin-muted" />
        </button>
      </section>

      {/* Pengaturan */}
      <p className="mt-5 mb-2 px-1 text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
        Pengaturan
      </p>
      <section className="overflow-hidden rounded-[20px] border border-rutin-hairline bg-rutin-surface shadow-card divide-y divide-rutin-surface-subtle">
        <button type="button" role="switch" aria-checked={dark} onClick={toggleTheme}
          className="flex min-h-[52px] w-full items-center justify-between px-4 text-[14px] font-medium text-rutin-ink">
          <span className="flex items-center gap-3"><Moon size={18} />Tema gelap</span>
          <span className={`flex w-11 rounded-full p-1 ${dark ? 'justify-end bg-[#FF5A36]' : 'bg-rutin-muted'}`}>
            <span className="size-5 rounded-full bg-white" />
          </span>
        </button>
        <Appearance />
        <button disabled={!window.Rutin} aria-expanded={editing} onClick={() => {
          setDraft((times || '07:00,21:00').split(','));
          setEditing(!editing);
        }} className="flex w-full min-h-[52px] items-center justify-between px-4">
          <span className="flex items-center gap-3 text-[14px] font-medium text-rutin-ink">
            <Bell size={18} className="text-rutin-muted" />
            Pengingat Harian
          </span>
          <span className="text-[13px] text-rutin-muted tabular-nums">{window.Rutin ? times.replace(',', ', ') || 'Nonaktif ›' : 'Khusus Android'}</span>
        </button>
        {editing && <div ref={reminderPanel} className="scroll-mb-28 p-4 text-sm text-rutin-ink">
          <p>Pilih satu atau dua jam setiap hari.</p>
          {draft.map((time, i) => <div key={i} className="flex items-center justify-between py-2">
            <input type="time" aria-label={'Jam ' + (i + 1)} className="rounded-xl bg-rutin-surface-subtle p-3"
              value={time} onChange={e => setDraft(draft.map((v, j) => i === j ? e.target.value : v))} />
            {draft.length > 1 && <button onClick={() => setDraft(draft.filter((_, j) => j !== i))}>Hapus</button>}
          </div>)}
          {draft.length === 1 && <button onClick={() => setDraft([...draft, '21:00'])}>+ Tambah jam</button>}
          <div className="mt-3 flex items-center justify-between">
            <button onClick={() => { window.Rutin?.reminders(''); setEditing(false); }}>Nonaktifkan</button>
            <button className="rounded-full bg-[#FF5A36] px-5 py-3 text-white" disabled={draft.includes('')}
              onClick={() => { window.Rutin?.reminders([...new Set(draft)].sort().join(',')); setEditing(false); }}>Simpan</button>
          </div>
        </div>}
        {window.Rutin?.readProgress && (
          <div className="flex items-start gap-3 px-4 py-4">
            <Cloud size={18} className="mt-0.5 shrink-0 text-rutin-muted" />
            <div>
              <p className="text-[14px] font-medium text-rutin-ink">Pencadangan otomatis</p>
              <p className="mt-1 text-[13px] text-rutin-muted">Dikelola oleh Android. Aktifkan pencadangan di pengaturan HP. Perubahan terbaru mungkin belum dicadangkan.</p>
            </div>
          </div>
        )}
      </section>
    </div>
  );
};
