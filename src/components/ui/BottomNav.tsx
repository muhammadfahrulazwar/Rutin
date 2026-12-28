import React from 'react';
import { BarChart3, CalendarClock, CheckCircle2, UserRound, type LucideIcon } from 'lucide-react';
import type { TabId } from '../../domain/types';

export interface BottomNavProps {
  activeTab: TabId;
  onChange: (tab: TabId) => void;
}

const NAV_ITEMS: readonly { id: TabId; label: string; Icon: LucideIcon }[] = [
  { id: 'today', label: 'Hari Ini', Icon: CheckCircle2 },
  { id: 'timeline', label: 'Timeline', Icon: CalendarClock },
  { id: 'stats', label: 'Statistik', Icon: BarChart3 },
  { id: 'profile', label: 'Profil', Icon: UserRound },
];

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, onChange }) => {
  return (
    <nav
      aria-label="Navigasi utama"
      className="fixed bottom-0 left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 border-t border-rutin-hairline bg-rutin-surface/95 backdrop-blur-md pb-safe"
    >
      <div className="grid grid-cols-4 px-2 pt-1.5">
        {NAV_ITEMS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={isActive ? 'page' : undefined}
              className={`flex min-h-[52px] min-w-[44px] flex-col items-center justify-center gap-1 rounded-[14px] px-1 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF5A36]/40 ${
                isActive ? 'text-[#FF5A36]' : 'text-rutin-muted hover:text-rutin-body'
              }`}
            >
              <Icon size={21} strokeWidth={isActive ? 2.1 : 1.75} aria-hidden="true" />
              <span
                className={`text-[11px] leading-none ${
                  isActive ? 'font-semibold text-[#FF5A36]' : 'font-medium text-rutin-muted'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
