import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { BottomSheet } from '../components/ui/BottomSheet';
import type { Habit, RestReason } from '../domain/types';

export interface RestReflectionSheetProps {
  open: boolean;
  habit: Habit | null;
  onClose: () => void;
  onConfirmRest: (reason: RestReason, note?: string) => void;
}

const REASONS: readonly RestReason[] = ['Sibuk', 'Lelah', 'Sakit', 'Lupa'];

export const RestReflectionSheet: React.FC<RestReflectionSheetProps> = ({
  open,
  habit,
  onClose,
  onConfirmRest,
}) => {
  const [reason, setReason] = useState<RestReason>('Sibuk');
  const [note, setNote] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConfirmRest(reason, note);
    setNote('');
    onClose();
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title="Istirahat Hari Ini"
      subtitle="Tidak apa-apa, skormu tetap aman."
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4 pb-2">
        {habit && (
          <p className="text-[13px] font-medium text-rutin-body">
            Kebiasaan: <span className="font-semibold text-rutin-ink">{habit.name}</span>
          </p>
        )}

        <div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Alasan Istirahat
          </span>
          <div className="mt-2 flex flex-wrap gap-2">
            {REASONS.map((item) => {
              const active = reason === item;
              return (
                <button
                  key={item}
                  type="button"
                  onClick={() => setReason(item)}
                  aria-pressed={active}
                  className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                    active
                      ? 'border-[#FF5A36] bg-[#FF5A36] text-[#FFFFFF]'
                      : 'border-rutin-hairline bg-rutin-surface text-rutin-body'
                  }`}
                >
                  {active && <Check size={14} strokeWidth={2.5} />}
                  {item}
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <label htmlFor="rest-note" className="text-[11px] font-semibold uppercase tracking-wide text-rutin-muted">
            Catatan (Opsional)
          </label>
          <input
            id="rest-note"
            type="text"
            placeholder="Tulis alasan singkat di sini..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            className="mt-1.5 min-h-[46px] w-full rounded-[14px] border border-rutin-hairline bg-rutin-canvas px-3.5 text-[14px] text-rutin-ink outline-none focus:border-[#FF5A36] focus:bg-rutin-surface"
          />
        </div>

        <button
          type="submit"
          className="min-h-[52px] w-full rounded-full bg-[#111111] font-display text-[15px] font-semibold text-[#FFFFFF] transition-transform active:scale-[0.98]"
        >
          Simpan & Istirahat
        </button>
      </form>
    </BottomSheet>
  );
};
