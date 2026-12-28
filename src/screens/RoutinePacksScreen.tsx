import React, { useState } from 'react';
import { Check, ChevronLeft, PlusCircle } from 'lucide-react';
import { ROUTINE_PACKS } from '../domain/templates';
import { CATEGORY_COLORS, type RoutinePack } from '../domain/types';

export interface RoutinePacksScreenProps {
  onBack: () => void;
  onApplyPack: (pack: RoutinePack) => Promise<number>;
  onCreateCustom: () => void;
}

export const RoutinePacksScreen: React.FC<RoutinePacksScreenProps> = ({
  onBack,
  onApplyPack,
  onCreateCustom,
}) => {
  const [appliedIds, setAppliedIds] = useState<string[]>([]);

  const handleApply = async (pack: RoutinePack) => {
    await onApplyPack(pack);
    setAppliedIds((prev) => (prev.includes(pack.id) ? prev : [...prev, pack.id]));
  };

  return (
    <div className="app-shell min-h-[100dvh] px-4 pt-safe pb-10">
      <header className="flex items-center justify-between pt-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Kembali"
          className="flex h-[44px] w-[44px] items-center justify-center rounded-full bg-rutin-surface text-rutin-ink shadow-card"
        >
          <ChevronLeft size={22} />
        </button>
        <h1 className="font-display text-[17px] font-semibold text-rutin-ink">Paket Rutinitas</h1>
        <span className="w-[44px]" aria-hidden="true" />
      </header>

      <p className="mt-4 text-[13px] text-rutin-body">
        Pilih paket kebiasaan siap pakai untuk memulai dalam 1 ketukan:
      </p>

      <div className="mt-4 flex flex-col gap-4">
        {ROUTINE_PACKS.map((pack) => {
          const palette = CATEGORY_COLORS[pack.color];
          const isApplied = appliedIds.includes(pack.id);
          return (
            <article
              key={pack.id}
              className="overflow-hidden rounded-[20px] border border-rutin-hairline bg-rutin-surface shadow-card"
            >
              <div
                style={{ backgroundColor: palette.hex }}
                className="px-4 py-3 text-[#FFFFFF]"
              >
                <h2 className="font-display text-[16px] font-bold">
                  {pack.title} · {pack.habits.length} Kebiasaan
                </h2>
                <p className="mt-0.5 text-[12px] text-white/90">{pack.subtitle}</p>
              </div>
              <div className="flex items-end justify-between gap-3 p-4">
                <ul className="flex flex-col gap-1.5 text-[13px] text-rutin-body">
                  {pack.habits.map((h) => (
                    <li key={h.name} className="flex items-center gap-2">
                      <span
                        className="h-2 w-2 rounded-full"
                        style={{ backgroundColor: palette.hex }}
                      />
                      <span>
                        {h.name}{' '}
                        <span className="text-rutin-muted tabular-nums">
                          ({h.durationMinutes ? `${h.durationMinutes}m` : h.scheduledTime})
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handleApply(pack)}
                  style={{ backgroundColor: isApplied ? '#111111' : palette.hex }}
                  className="inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full px-4 text-[13px] font-semibold text-[#FFFFFF]"
                >
                  {isApplied && <Check size={14} />}
                  {isApplied ? 'Terpasang' : 'Pakai'}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onCreateCustom}
        className="mt-6 flex min-h-[48px] w-full items-center justify-center gap-2 text-[14px] font-semibold text-rutin-ink"
      >
        <PlusCircle size={18} className="text-[#FF5A36]" />
        Ingin buat dari awal? <span className="text-[#FF5A36]">Buat Sendiri</span>
      </button>
    </div>
  );
};
