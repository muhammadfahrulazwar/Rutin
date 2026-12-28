import React, { useEffect, useRef, useState } from 'react';
import { Headphones, Pause, Play, X } from 'lucide-react';
import { AmbientPlayer } from '../audio/ambient';
import { HabitIcon } from '../components/ui/HabitIcon';
import { CATEGORY_COLORS, type AmbientSoundId, type Habit } from '../domain/types';

export interface FocusSessionScreenProps {
  habit: Habit;
  onClose: () => void;
  onComplete: (elapsedSeconds: number) => void;
}

const SOUND_OPTIONS: readonly { id: AmbientSoundId; label: string }[] = [
  { id: 'rain', label: 'Hujan Pelan' },
  { id: 'cafe', label: 'Kafe Tenang' },
  { id: 'whitenoise', label: 'White Noise' },
  { id: 'silent', label: 'Hening' },
];

function formatCountdown(totalSeconds: number): string {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const FocusSessionScreen: React.FC<FocusSessionScreenProps> = ({
  habit,
  onClose,
  onComplete,
}) => {
  const targetSeconds = (habit.durationMinutes ?? 15) * 60;
  const [remainingSeconds, setRemainingSeconds] = useState<number>(targetSeconds);
  const [timerState, setTimerState] = useState<'idle' | 'running' | 'paused'>('idle');
  const [audioError, setAudioError] = useState(false);
  const [sound, setSound] = useState<AmbientSoundId>('silent');
  const playerRef = useRef<AmbientPlayer | null>(null);
  const isRunning = timerState === 'running';

  useEffect(() => {
    const player = new AmbientPlayer();
    playerRef.current = player;
    return () => {
      player.dispose();
    };
  }, []);

  useEffect(() => {
    if (!isRunning) {
      playerRef.current?.stop();
      return;
    }
    let active = true;
    setAudioError(false);
    playerRef.current?.play(sound).catch(() => { if (active) setAudioError(true); });
    return () => { active = false; };
  }, [isRunning, sound]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          setTimerState('idle');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isRunning]);

  const progress = Math.max(0, Math.min(1, 1 - remainingSeconds / Math.max(1, targetSeconds)));
  const radius = 108;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference * (1 - progress);
  const palette = CATEGORY_COLORS[habit.color];

  const handleFinish = () => {
    playerRef.current?.stop();
    onComplete(Math.max(1, targetSeconds - remainingSeconds));
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-center bg-rutin-canvas">
      <div className="app-shell flex flex-col justify-between px-6 pt-safe pb-8">
        <header className="flex items-center justify-between pt-2">
          <button
            type="button"
            onClick={() => {
              playerRef.current?.stop();
              onClose();
            }}
            aria-label="Tutup sesi fokus"
            className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
          >
            <X size={20} />
          </button>

          <div className="text-center">
            <h1 className="font-display text-[17px] font-semibold text-rutin-ink">Sesi Fokus</h1>
            <p className="mt-0.5 inline-flex items-center gap-1.5 text-[13px] font-medium" style={{ color: palette.hex }}>
              <HabitIcon id={habit.icon} size={14} />
              {habit.name}
            </p>
          </div>

          <span className="w-[44px]" aria-hidden="true" />
        </header>

        <div className="flex flex-col items-center">
          <div className="relative flex h-[252px] w-[252px] items-center justify-center">
            <svg viewBox="0 0 248 248" className="h-full w-full -rotate-90">
              <circle
                cx="124"
                cy="124"
                r={radius}
                fill="none"
                stroke="#E8E8ED"
                strokeWidth="12"
              />
              <circle
                cx="124"
                cy="124"
                r={radius}
                fill="none"
                stroke="#FF5A36"
                strokeWidth="12"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                className="transition-[stroke-dashoffset] duration-500 ease-linear"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="font-display text-[44px] font-bold leading-[1.05] tracking-[-0.03em] text-rutin-ink tabular-nums">
                {formatCountdown(remainingSeconds)}
              </span>
              <span className="mt-2 text-[13px] text-rutin-muted tabular-nums">
                Target {habit.durationMinutes ?? 15}m
              </span>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {audioError && <p role="alert">Audio gagal diputar. Pilih suara lain.</p>}
            {SOUND_OPTIONS.map((opt) => {
              const active = sound === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSound(opt.id)}
                  className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-full border px-3.5 text-[13px] font-medium transition-colors ${
                    active
                      ? 'border-[#111111] bg-[#111111] text-[#FFFFFF]'
                      : 'border-rutin-hairline bg-rutin-surface text-rutin-body'
                  }`}
                >
                  <Headphones size={14} />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() =>
                setTimerState((prev) => (prev === 'running' ? 'paused' : 'running'))
              }
              className="flex min-h-[52px] items-center justify-center gap-2 rounded-full border border-rutin-hairline bg-rutin-surface font-display text-[15px] font-semibold text-rutin-ink"
            >
              {isRunning ? <Pause size={18} /> : <Play size={18} />}
              {timerState === 'idle' ? 'Mulai' : timerState === 'running' ? 'Jeda' : 'Lanjut'}
            </button>
            <button
              type="button"
              onClick={handleFinish}
              className="flex min-h-[52px] items-center justify-center rounded-full bg-[#FF5A36] font-display text-[15px] font-semibold text-[#FFFFFF] shadow-fab hover:bg-[#E04422]"
            >
              Selesai
            </button>
          </div>
          <p className="mt-4 text-center text-[13px] text-rutin-muted">
            Fokus perlahan dengan tenang.
          </p>
        </div>
      </div>
    </div>
  );
};
