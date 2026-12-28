import React, { useEffect, useState } from 'react';
import { Bell } from 'lucide-react';
import { BottomSheet } from '../components/ui/BottomSheet';
import { HABIT_ICON_OPTIONS, HabitIcon } from '../components/ui/HabitIcon';
import {
  CATEGORY_COLORS,
  type CategoryColorId,
  type FrequencyType,
  type Habit,
  type HabitIconId,
  type HabitTemplate,
  type TimeOfDay,
} from '../domain/types';

export interface NewHabitSheetProps {
  open: boolean;
  editingHabit?: Habit | null;
  onClose: () => void;
  onSave: (template: HabitTemplate, editingId?: string) => void;
}

const COLOR_ORDER: readonly CategoryColorId[] = [
  'coral',
  'mint',
  'blue',
  'marigold',
  'purple',
  'rose',
];

const CUSTOM_DAY_LABELS = [
  { day: 1, label: 'S' },
  { day: 2, label: 'S' },
  { day: 3, label: 'R' },
  { day: 4, label: 'K' },
  { day: 5, label: 'J' },
  { day: 6, label: 'S' },
  { day: 0, label: 'M' },
];

const TIME_24H_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

function formatTimeDraft(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}:${digits.slice(2)}`;
}

function normalizeTime24(raw: string, fallback = '07:00'): string {
  const trimmed = raw.trim();
  if (TIME_24H_RE.test(trimmed)) return trimmed;
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length === 0) return fallback;
  let h: number;
  let m: number;
  if (digits.length <= 2) {
    h = Number(digits);
    m = 0;
  } else if (digits.length === 3) {
    h = Number(digits.slice(0, 1));
    m = Number(digits.slice(1));
  } else {
    h = Number(digits.slice(0, 2));
    m = Number(digits.slice(2, 4));
  }
  if (Number.isNaN(h) || Number.isNaN(m) || h > 23 || m > 59) return fallback;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export const NewHabitSheet: React.FC<NewHabitSheetProps> = ({
  open,
  editingHabit,
  onClose,
  onSave,
}) => {
  const [name, setName] = useState('');
  const [habitStackAfter, setHabitStackAfter] = useState('');
  const [icon, setIcon] = useState<HabitIconId>('sun');
  const [color, setColor] = useState<CategoryColorId>('coral');
  const [frequency, setFrequency] = useState<FrequencyType>('daily');
  const [customDays, setCustomDays] = useState<number[]>([1, 3, 5]);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>('pagi');
  const [scheduledTime, setScheduledTime] = useState('07:00');
  const [timeDraft, setTimeDraft] = useState('07:00');
  const [durationMinutes, setDurationMinutes] = useState<string>('15');
  const [reminderEnabled, setReminderEnabled] = useState(true);

  useEffect(() => {
    if (!open) return;
    if (editingHabit) {
      const normalized = normalizeTime24(editingHabit.scheduledTime, '07:00');
      setName(editingHabit.name);
      setHabitStackAfter(editingHabit.habitStackAfter ?? '');
      setIcon(editingHabit.icon);
      setColor(editingHabit.color);
      setFrequency(editingHabit.frequency);
      setCustomDays(editingHabit.customDays ?? [1, 3, 5]);
      setTimeOfDay(editingHabit.timeOfDay);
      setScheduledTime(normalized);
      setTimeDraft(normalized);
      setDurationMinutes(editingHabit.durationMinutes ? String(editingHabit.durationMinutes) : '');
      setReminderEnabled(editingHabit.reminderEnabled);
    } else {
      setName('');
      setHabitStackAfter('');
      setIcon('sun');
      setColor('coral');
      setFrequency('daily');
      setCustomDays([1, 3, 5]);
      setTimeOfDay('pagi');
      setScheduledTime('07:00');
      setTimeDraft('07:00');
      setDurationMinutes('15');
      setReminderEnabled(true);
    }
  }, [open, editingHabit]);

  const handleTimeOfDayChange = (next: TimeOfDay) => {
    setTimeOfDay(next);
    const nextTime = next === 'pagi' ? '07:00' : next === 'siang' ? '13:00' : '21:00';
    setScheduledTime(nextTime);
    setTimeDraft(nextTime);
  };

  const toggleCustomDay = (day: number) => {
    setCustomDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const handleTimeBlur = () => {
    const normalized = normalizeTime24(timeDraft, scheduledTime);
    setScheduledTime(normalized);
    setTimeDraft(normalized);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    const finalTime = normalizeTime24(timeDraft, scheduledTime);
    const parsedDuration = Number(durationMinutes);
    onSave(
      {
        name: trimmed,
        icon,
        color,
        frequency,
        customDays: frequency === 'custom' ? (customDays.length > 0 ? customDays : [1, 3, 5]) : undefined,
        timeOfDay,
        scheduledTime: finalTime,
        durationMinutes: parsedDuration > 0 ? Math.min(180, parsedDuration) : undefined,
        habitStackAfter: habitStackAfter.trim() || undefined,
        reminderEnabled,
      },
      editingHabit?.id,
    );
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={editingHabit ? 'Ubah Kebiasaan' : 'Habit Baru'}
      footer={
        <button
          type="submit"
          form="new-habit-form"
          className="h-12 w-full rounded-full bg-[#111111] font-display text-[15px] font-semibold text-[#FFFFFF] transition-transform active:scale-[0.98]"
        >
          Simpan Habit
        </button>
      }
    >
      <form id="new-habit-form" onSubmit={handleSubmit} className="flex flex-col gap-4 pb-2">
        <div>
          <label htmlFor="habit-name" className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Nama Kebiasaan
          </label>
          <input
            id="habit-name"
            type="text"
            required
            placeholder="Contoh: Meditasi Pagi"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1.5 min-h-[46px] w-full rounded-[14px] border border-rutin-hairline bg-rutin-canvas px-3.5 text-[15px] font-medium text-rutin-ink outline-none focus:border-[#FF5A36] focus:bg-rutin-surface"
          />
        </div>

        <div>
          <label htmlFor="habit-stack" className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Habit Stacking (Opsional)
          </label>
          <input
            id="habit-stack"
            type="text"
            placeholder="Setelah... (misal: Bangun tidur)"
            value={habitStackAfter}
            onChange={(e) => setHabitStackAfter(e.target.value)}
            className="mt-1.5 min-h-[44px] w-full rounded-[14px] border border-rutin-hairline bg-rutin-canvas px-3.5 text-[14px] text-rutin-ink outline-none focus:border-[#FF5A36] focus:bg-rutin-surface"
          />
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Pilih Ikon
          </span>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {HABIT_ICON_OPTIONS.map((opt) => {
              const active = icon === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setIcon(opt.id)}
                  aria-label={opt.label}
                  className={`flex min-h-[48px] items-center justify-center rounded-[14px] border transition-colors ${
                    active
                      ? 'border-[#FF5A36] bg-rutin-peach text-[#FF5A36]'
                      : 'border-rutin-hairline bg-rutin-surface text-rutin-ink'
                  }`}
                >
                  <HabitIcon id={opt.id} size={20} />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Warna Utama
          </span>
          <div className="mt-2 flex items-center justify-between gap-2">
            {COLOR_ORDER.map((cid) => {
              const token = CATEGORY_COLORS[cid];
              const active = color === cid;
              return (
                <button
                  key={cid}
                  type="button"
                  onClick={() => setColor(cid)}
                  aria-label={token.label}
                  aria-pressed={active}
                  className="flex h-[44px] w-[44px] items-center justify-center rounded-full"
                >
                  <span
                    className={`h-[32px] w-[32px] rounded-full transition-transform ${
                      active ? 'scale-110 ring-2 ring-[#111111] ring-offset-2' : ''
                    }`}
                    style={{ backgroundColor: token.hex }}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Frekuensi
          </span>
          <div className="mt-2 grid grid-cols-3 rounded-[14px] bg-rutin-surface-subtle p-1">
            {(
              [
                ['daily', 'Tiap Hari'],
                ['3x_week', '3x/Minggu'],
                ['custom', 'Kustom'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => setFrequency(val)}
                className={`min-h-[38px] rounded-[10px] text-[13px] font-semibold ${
                  frequency === val ? 'bg-rutin-surface text-rutin-ink shadow-card' : 'text-rutin-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {frequency === 'custom' && (
            <div className="mt-2.5 grid grid-cols-7 gap-1.5">
              {CUSTOM_DAY_LABELS.map((item) => {
                const active = customDays.includes(item.day);
                return (
                  <button
                    key={item.day}
                    type="button"
                    onClick={() => toggleCustomDay(item.day)}
                    className={`min-h-[40px] rounded-[10px] text-[13px] font-semibold ${
                      active ? 'bg-[#FF5A36] text-[#FFFFFF]' : 'bg-rutin-surface-subtle text-rutin-body'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Waktu & Durasi
          </span>
          <div className="mt-2 grid grid-cols-3 rounded-[14px] bg-rutin-surface-subtle p-1">
            {(
              [
                ['pagi', 'Pagi'],
                ['siang', 'Siang'],
                ['malam', 'Malam'],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                onClick={() => handleTimeOfDayChange(val)}
                className={`min-h-[38px] rounded-[10px] text-[13px] font-semibold ${
                  timeOfDay === val ? 'bg-rutin-surface text-rutin-ink shadow-card' : 'text-rutin-muted'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <div className="mt-2.5 grid grid-cols-2 gap-2.5">
            <input
              type="text"
              inputMode="numeric"
              autoComplete="off"
              placeholder="07:00"
              pattern="^([01]\d|2[0-3]):[0-5]\d$"
              maxLength={5}
              aria-label="Jam jadwal (24 jam)"
              value={timeDraft}
              onChange={(e) => setTimeDraft(formatTimeDraft(e.target.value))}
              onBlur={handleTimeBlur}
              className="h-12 w-full rounded-2xl border border-rutin-hairline bg-rutin-canvas px-4 text-sm font-medium text-rutin-ink tabular-nums outline-none focus:border-[#FF5A36] focus:bg-rutin-surface"
            />
            <div className="relative flex items-center">
              <input
                type="number"
                inputMode="numeric"
                min={1}
                max={180}
                placeholder="15"
                aria-label="Durasi dalam menit"
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="h-12 w-full rounded-2xl border border-rutin-hairline bg-rutin-canvas px-4 pr-16 text-sm font-medium text-rutin-ink tabular-nums outline-none focus:border-[#FF5A36] focus:bg-rutin-surface"
              />
              <span className="pointer-events-none absolute right-4 text-sm text-rutin-muted">
                menit
              </span>
            </div>
          </div>
        </div>

        <label className="flex min-h-[52px] cursor-pointer items-center justify-between rounded-[16px] border border-rutin-hairline bg-rutin-surface px-3.5">
          <span className="flex items-center gap-2.5 text-[14px] font-medium text-rutin-ink">
            <Bell size={18} className="text-rutin-muted" />
            Pengingat Harian ({scheduledTime})
          </span>
          <input
            type="checkbox"
            checked={reminderEnabled}
            onChange={(e) => setReminderEnabled(e.target.checked)}
            className="h-5 w-5 accent-[#FF5A36]"
          />
        </label>
      </form>
    </BottomSheet>
  );
};
