# rutin. (V1) Implementation Plan

> **Goal:** Build `rutin.` — an offline-first, light-first Indonesian habit tracker PWA with all 12 screens, 4 signature UI moves, guilt-free rest/pause mechanics, offline Web Audio ambient focus timer, 9:16 PNG recap export, JSON/CSV backup, and full Vitest + Playwright verification.

**Architecture:** Clean layered SPA/PWA: pure TypeScript domain engine (`src/domain/`) with zero React/DOM dependencies, reactive Dexie IndexedDB persistence (`src/db/`), offline Web Audio synthesizer (`src/audio/`), modular UI primitives & charts (`src/components/`), and 12 screens (`src/screens/`) orchestrated by `src/App.tsx`.

**Tech Stack:** React 19, TypeScript (strict), Vite 6, Tailwind CSS 4, `lucide-react`, `@fontsource/plus-jakarta-sans`, `@fontsource/inter`, `dexie`, `dexie-react-hooks`, `vite-plugin-pwa`, `vitest`, `@testing-library/react`, `fake-indexeddb`, `@playwright/test`.

**Spec & Design:** `SPEC.md`, `DESIGN.md`.

## Global Constraints
- Light-first palette: canvas `#F7F7F9`, surface `#FFFFFF`, hairline `#E5E5EA`, ink `#111111`, primary `#FF5A36`, mint `#2EC4B6`, blue `#3B82F6`, marigold `#FFB703`, purple `#8B5CF6`, rose `#EC4899`.
- Self-hosted fonts (`Plus Jakarta Sans` + `Inter`) with `tabular-nums` on all metrics, timers, streaks, and dates.
- Bottom Nav locked to 4 tabs: `Hari Ini` · `Timeline` · `Statistik` · `Profil`.
- Local-timezone `YYYY-MM-DD` dates only (never `toISOString().slice(0, 10)`).
- Guilt-free scoring: `rested` days and `Pause Mode` preserve streaks and do not penalize consistency score.
- Minimum touch target `44x44px` (`48x48px` primary actions), flat Lucide icons only (zero system emojis on habit cards/nav).

## Shared Domain Interfaces (`src/domain/types.ts`)
```ts
export type CategoryColorId = 'coral' | 'mint' | 'blue' | 'marigold' | 'purple' | 'rose';
export type HabitIconId = 'droplet' | 'book' | 'footprints' | 'sun' | 'moon' | 'pencil' | 'heart' | 'sprout' | 'flame' | 'clock' | 'utensils' | 'sparkles';
export type FrequencyType = 'daily' | '3x_week' | 'custom';
export type TimeOfDay = 'pagi' | 'siang' | 'malam';
export type LogStatus = 'completed' | 'rested';
export type RestReason = 'Sibuk' | 'Lelah' | 'Sakit' | 'Lupa';
export type AmbientSoundId = 'rain' | 'cafe' | 'whitenoise' | 'silent';
export type TabId = 'today' | 'timeline' | 'stats' | 'profile';

export interface Habit {
  id: string;
  name: string;
  icon: HabitIconId;
  color: CategoryColorId;
  frequency: FrequencyType;
  customDays?: number[]; // 0=Min..6=Sab
  timeOfDay: TimeOfDay;
  scheduledTime: string; // "HH:mm", e.g. "07:00"
  durationMinutes?: number; // e.g. 15, 30
  targetLabel?: string; // e.g. "1.2 / 2.0 L" or "15m"
  habitStackAfter?: string; // e.g. "Setelah bangun tidur"
  reminderEnabled: boolean;
  archived: boolean;
  createdAt: string; // YYYY-MM-DD local
}

export interface HabitLog {
  id: string; // `${habitId}_${date}`
  habitId: string;
  date: string; // YYYY-MM-DD local
  status: LogStatus;
  restReason?: RestReason;
  restNote?: string;
  focusSeconds?: number;
  updatedAt: number;
}

export interface UserSettings {
  id: 'default';
  userName: string;
  onboardingCompleted: boolean;
  pauseModeActive: boolean;
  pausedDates: string[]; // YYYY-MM-DD local
  dailyReminderTime: string; // "07:00, 21:00"
  preferredIconVariant: 'coral' | 'light' | 'dark';
}
```

## Review Focus (Edge Cases Pinned by Tests)
1. Midnight local-time boundary (WIB `UTC+7`): `formatLocalDate` never shifts day due to UTC offset.
2. Guilt-free Rest Day: resting today keeps current streak intact and does not reduce consistency percentage.
3. Mode Jeda (Pause Mode): paused dates neither break streaks nor count as missed days.
4. 60-Repetition Climb: hitting 60 total completed logs marks habit as milestone-reached (`60/60`) without resetting on missed days.
5. Corrupted JSON import: `parseBackupJson` rejects malformed/invalid payloads cleanly without wiping existing IndexedDB data.

## Execution Phases
1. **Phase A — Scaffold & Tooling:** Vite + React 19 + TS + Tailwind CSS 4 + Fontsource + Dexie + Vitest + PWA config + SVG adaptive icons.
2. **Phase B — Domain & Storage (TDD):** `src/domain/*`, `src/db/database.ts`, `src/audio/ambient.ts` + full Vitest unit tests (RED → GREEN).
3. **Phase C — Core Daily UI (Screens 1, 2, 3, 4, 7, 11):** Onboarding, Hari Ini (Momentum Path + 7-day dots + inline timer), Timeline, Sesi Fokus, Habit Baru sheet, Refleksi Istirahat sheet.
4. **Phase D — Analytics, Detail & Growth UI (Screens 5, 6, 8, 9, 10, 12):** Statistik & Heatmap, Detail Kebiasaan (60 Repetisi), Profil & Widget, Rekap & Milestone (PNG 9:16 export), Paket Rutinitas, Jeda & Arsip.
5. **Phase E — Integration, Code Review & Full Verification:** Wire `App.tsx`, run `npm run test`, `npm run lint`, `npm run build`, and Playwright mobile E2E verification.
