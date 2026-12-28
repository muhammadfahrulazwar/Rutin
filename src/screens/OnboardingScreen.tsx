import React, { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { BrandLogo } from '../components/ui/BrandLogo';
import { HabitIcon } from '../components/ui/HabitIcon';
import { ONBOARDING_STARTERS } from '../domain/templates';
import { CATEGORY_COLORS, type HabitTemplate } from '../domain/types';

export interface OnboardingScreenProps {
  onComplete: (selectedTemplates: HabitTemplate[]) => void;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onComplete }) => {
  const [selectedNames, setSelectedNames] = useState<string[]>([
    ONBOARDING_STARTERS[0]?.name ?? 'Minum Air 2L',
    ONBOARDING_STARTERS[1]?.name ?? 'Baca 15 Menit',
  ]);

  const toggleStarter = (name: string) => {
    setSelectedNames((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name],
    );
  };

  const handleStart = () => {
    const chosen = ONBOARDING_STARTERS.filter((tpl) => selectedNames.includes(tpl.name));
    onComplete(chosen.length > 0 ? chosen : [...ONBOARDING_STARTERS.slice(0, 2)]);
  };

  return (
    <main className="app-shell flex min-h-[100dvh] flex-col justify-between px-6 pt-10 pb-8">
      <div>
        <BrandLogo size="lg" />

        <h1 className="mt-8 font-display text-[32px] font-bold leading-[1.15] tracking-[-0.03em] text-rutin-ink">
          Bangun ritme
          <br />
          harianmu.
        </h1>

        <p className="mt-3 text-[15px] leading-[1.55] text-rutin-body">
          Kebiasaan kecil yang konsisten membentuk harimu. Mulai langkah pertamamu sekarang — tanpa
          perlu akun, sepenuhnya offline.
        </p>

        <div className="mt-8">
          <p className="text-[13px] font-semibold text-rutin-ink">Pilih kebiasaan pertamamu:</p>
          <div className="mt-3 grid grid-cols-2 gap-3">
            {ONBOARDING_STARTERS.map((starter) => {
              const palette = CATEGORY_COLORS[starter.color];
              const active = selectedNames.includes(starter.name);
              return (
                <button
                  key={starter.name}
                  type="button"
                  onClick={() => toggleStarter(starter.name)}
                  aria-pressed={active}
                  className="relative flex min-h-[76px] items-center gap-2.5 rounded-[18px] border-2 px-3 py-3 text-left transition-all active:scale-[0.98]"
                  style={{
                    backgroundColor: active ? 'color-mix(in srgb, ' + palette.hex + ' 12%, var(--rutin-surface))' : 'var(--rutin-surface)',
                    borderColor: active ? palette.hex : 'var(--rutin-hairline)',
                  }}
                >
                  <span
                    className="flex h-[36px] w-[36px] shrink-0 items-center justify-center rounded-full"
                    style={{ backgroundColor: 'var(--rutin-surface)', color: palette.hex }}
                  >
                    <HabitIcon id={starter.icon} size={18} />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-display text-[13.5px] font-semibold leading-tight text-rutin-ink">
                      {starter.name}
                    </span>
                    <span className="mt-0.5 block text-[11px] font-medium text-rutin-muted tabular-nums">
                      {starter.scheduledTime}
                    </span>
                  </span>
                  {active && (
                    <span
                      className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full text-white"
                      style={{ backgroundColor: palette.hex }}
                    >
                      <Check size={12} strokeWidth={3} />
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="pt-8">
        <button
          type="button"
          onClick={handleStart}
          className="flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-[#FF5A36] px-6 font-display text-[16px] font-semibold text-[#FFFFFF] shadow-fab transition-transform active:scale-[0.98] hover:bg-[#E04422]"
        >
          <span>Mulai</span>
          <ArrowRight size={18} strokeWidth={2.2} />
        </button>
      </div>
    </main>
  );
};
