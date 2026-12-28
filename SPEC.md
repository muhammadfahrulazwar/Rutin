# Spec: rutin. (Habit Tracker PWA) — V1

## Objective
Membangun **`rutin.`** (*"Bangun ritme harianmu."*), aplikasi habit tracker mobile-first, *light-first*, dan *offline-first* berbahasa Indonesia yang menekankan konsistensi bebas rasa bersalah (*guilt-free consistency*).

Pengguna dapat mulai memakai aplikasi tanpa akun/login dalam < 15 detik, mencatat kebiasaan dengan 1 ketukan, melihat ritme melalui kurva **Momentum Path** dan **Timeline** harian, menjalankan **Sesi Fokus** dengan suara ambient offline, mengambil **Istirahat Hari Ini** tanpa menghancurkan skor, menuntaskan perjalanan **60 Repetisi**, serta mengekspor backup JSON/CSV dan kartu rekap PNG 9:16.

### Key Architectural Assumptions
1. **Platform & Stack:** Mobile-first Offline-first **PWA** (React + TypeScript + Vite + Tailwind CSS + IndexedDB via Dexie) — dipilih karena environment lokal saat ini memiliki Node v26 + npm 11 (tanpa Android SDK/Flutter), bisa langsung dibangun, diuji otomatis (Vitest + Playwright), dan langsung dipasang di HP Android via *Add to Home Screen* (serta siap dibungkus Capacitor di V2).
2. **Tanggal & Zona Waktu:** Semua kunci tanggal (`YYYY-MM-DD`) dihitung berdasarkan **waktu lokal perangkat** (WIB / timezone pengguna), bukan `toISOString()` UTC, agar pergantian hari pukul 00:00 akurat di Indonesia.
3. **Offline-First Fonts & Audio:** Font `Plus Jakarta Sans` dan `Inter` dibundel lokal (`@fontsource/*`), ikon menggunakan `lucide-react`, dan suara ambient *Sesi Fokus* (*Hujan Pelan*, *Kafe Tenang*, *White Noise*) disintesis secara offline menggunakan Web Audio API (tanpa file MP3 eksternal).
4. **Guilt-Free Scoring Rules:**
   - **Completion (`completed`):** Menambah repetisi (+1), menjaga streak, berkontribusi positif pada Skor Konsistensi & Momentum Path.
   - **Rest Day (`rested`):** Menjaga streak tetap utuh (tidak mereset), tidak dihitung sebagai kegagalan di denominator Skor Konsistensi, dan menyimpan alasan (`Sibuk` / `Lelah` / `Sakit` / `Lupa`) + catatan opsional.
   - **Mode Jeda (Global Pause):** Membekukan seluruh streak dan mengecualikan tanggal selama periode jeda dari penalti konsistensi.
   - **60-Repetition Climb:** Setiap habit melacak total repetisi kumulatif (`0..60+`), memicu status *Tuntas* dan layar **Rekap & Milestone** ketika menyentuh `60` repetisi.

## Tech Stack
- **UI & Build:** React 19, TypeScript (strict), Vite 6, Tailwind CSS 4
- **Icons & Fonts:** `lucide-react`, `@fontsource/plus-jakarta-sans`, `@fontsource/inter`
- **Local Storage:** `dexie` (IndexedDB) + `dexie-react-hooks` (reaktif, offline-first, dengan skema versi eksplisit)
- **PWA:** `vite-plugin-pwa` (manifest, service worker precache, 3 varian ikon adaptif SVG/PNG)
- **Testing:** `vitest`, `@testing-library/react`, `@testing-library/user-event`, `fake-indexeddb`, `@playwright/test` (mobile viewport `390x844`)

## Commands
```bash
# Development server
npm run dev

# Type-check & production build
npm run build

# Unit & domain logic tests
npm run test

# Unit tests with coverage
npm run test -- --coverage

# Lint
npm run lint

# End-to-end mobile tests (Playwright)
npm run test:e2e
```

## Project Structure
```text
C:\Users\HP\Workspace\Rutin\
├── DESIGN.md                 # Design system & 12-screen visual spec
├── SPEC.md                   # This product & engineering specification
├── tasks/
│   ├── plan.md               # Technical implementation plan (Phase 2)
│   └── todo.md               # Granular task checklist (Phase 3)
├── public/
│   └── icons/                # Adaptive PWA icons (Coral default, Light, Dark)
├── src/
│   ├── domain/               # Pure TypeScript business logic (zero React/DOM deps)
│   │   ├── types.ts          # Habit, HabitLog, RestReason, UserSettings, RoutinePack
│   │   ├── date.ts           # Local-timezone YYYY-MM-DD helpers (anti-UTC bug)
│   │   ├── metrics.ts        # Momentum Path, 60-Rep Climb, Streak, Consistency Score, Heatmap
│   │   ├── templates.ts      # 4 Onboarding starters & 3 Paket Rutinitas
│   │   └── export.ts         # JSON backup/restore validation & CSV serialization
│   ├── db/
│   │   └── database.ts       # Dexie IndexedDB schema & repository functions
│   ├── audio/
│   │   └── ambient.ts        # Offline Web Audio API ambient sound synthesizer
│   ├── components/
│   │   ├── ui/               # BottomNav, BottomSheet, BrandLogo, HabitIcon
│   │   ├── habits/           # HabitCard, MomentumPathCard, DateStrip, FocusRing
│   │   └── charts/           # MonthlyHeatmap, WeeklyAreaChart, ShareRecapCanvas
│   ├── screens/              # 12 screens matching DESIGN.md blueprint
│   │   ├── OnboardingScreen.tsx
│   │   ├── TodayScreen.tsx
│   │   ├── TimelineScreen.tsx
│   │   ├── FocusSessionScreen.tsx
│   │   ├── StatsScreen.tsx
│   │   ├── HabitDetailScreen.tsx
│   │   ├── NewHabitSheet.tsx
│   │   ├── ProfileScreen.tsx
│   │   ├── MilestoneRecapScreen.tsx
│   │   ├── RoutinePacksScreen.tsx
│   │   ├── RestReflectionSheet.tsx
│   │   └── PauseArchiveScreen.tsx
│   ├── App.tsx
│   ├── main.tsx
│   └── index.css             # Tailwind + DESIGN.md CSS custom properties & tabular-nums
├── tests/
│   ├── domain/               # Unit tests for date, metrics, guilt-free streak, export
│   └── components/           # Component & IndexedDB integration tests
└── e2e/
    └── rutin-flow.spec.ts    # Playwright E2E covering onboarding → check-in → rest → focus → export
```

## Code Style
- Strict TypeScript (`strict: true`, `noUncheckedIndexedAccess: true`), tanpa `any`.
- Pisahkan logika bisnis murni di `src/domain/` agar 100% dapat diuji dengan Vitest tanpa DOM.
- Semua string UI dalam Bahasa Indonesia yang hangat, ringkas, dan suportif.
- Semua angka metrik/timer wajib memakai kelas `tabular-nums`.

```ts
// Contoh gaya penulisan domain murni (src/domain/metrics.ts)
export function calculateConsistencyScore(
  scheduledDates: readonly string[],
  logsByDate: ReadonlyMap<string, HabitLog>,
  pausedDates: ReadonlySet<string>,
): number {
  let activeScheduled = 0;
  let completed = 0;

  for (const date of scheduledDates) {
    if (pausedDates.has(date)) continue;
    const log = logsByDate.get(date);
    if (log?.status === 'rested') continue; // Guilt-free: tidak menghukum skor
    activeScheduled += 1;
    if (log?.status === 'completed') completed += 1;
  }

  return activeScheduled === 0 ? 100 : Math.round((completed / activeScheduled) * 100);
}
```

## Testing Strategy
1. **Domain Unit Tests (`tests/domain/`, TDD wajib):**
   - `date.ts`: formatting tanggal lokal, strip 7 hari, rentang bulan/tahun tanpa pergeseran UTC.
   - `metrics.ts`: perhitungan streak dengan *Rest Day* dan *Mode Jeda*, perjalanan 60 repetisi, skor konsistensi (tidak reset ke 0% karena 1 hari terlewat), 7-day micro-rhythm dots, titik kurva Momentum Path, dan agregasi heatmap 4 tingkat.
   - `export.ts`: round-trip ekspor/impor JSON (termasuk validasi input rusak) dan format CSV.
2. **Storage & Component Integration Tests (`tests/components/`):**
   - Persistensi Dexie (`fake-indexeddb`) untuk CRUD habit, 1-tap toggle, simpan refleksi istirahat, pakai Paket Rutinitas, dan toggle Mode Jeda.
3. **E2E Mobile Flow (`e2e/`):**
   - Playwright pada viewport `390x844`: Onboarding pilih starter → Dashboard Hari Ini ceklis habit → Buka Timeline → Jalankan Sesi Fokus → Detail Kebiasaan → Istirahat Hari Ini → Statistik → Profil (backup/widget preview).

## Boundaries
- **Always:**
  - Ikuti token warna, tipografi, radius, spacing, dan copy di `DESIGN.md`.
  - Tulis unit test dulu (TDD) untuk semua logika domain di `src/domain/`.
  - Jalankan `npm run test`, `npm run lint`, dan `npm run build` sebelum mengklaim selesai.
  - Jaga touch target minimal `44x44px` (`48x48px` untuk tombol utama).
- **Ask First:**
  - Menambah dependensi besar di luar daftar Tech Stack.
  - Mengubah skema IndexedDB setelah V1 berjalan tanpa migrasi.
  - Menambahkan backend/cloud sync atau autentikasi akun.
- **Never:**
  - Menggunakan `new Date().toISOString().slice(0, 10)` untuk tanggal lokal pengguna.
  - Mereset skor konsistensi total ke `0%` saat pengguna melewatkan 1 hari.
  - Menggunakan emoji sistem sebagai pengganti ikon Lucide pada kartu habit/navigasi.
  - Menghapus atau melewati tes yang gagal untuk membuat build hijau.

## Success Criteria
1. Seluruh **12 layar** sesuai blueprint `DESIGN.md` berfungsi penuh secara interaktif dan tersimpan persisten di IndexedDB (tahan *refresh* dan offline).
2. Keempat **Signature UI Moves** (Momentum Path bezier, 7-day micro-rhythm dots, inline quick-timer `▶ Xm`, dan 60-Repetition Climb + Istirahat Hari Ini) bekerja berdasarkan data nyata pengguna.
3. **Sesi Fokus** memiliki countdown `tabular-nums` akurat dengan sintesis suara ambient offline yang bisa di-toggle.
4. **Rekap & Milestone** dapat menghasilkan dan mengunduh gambar **PNG 9:16** siap bagikan ke Story/WA.
5. **Profil** menyediakan ekspor JSON, impor/restore JSON, ekspor CSV, serta pratinjau langsung 2 Home Screen Widget yang mencerminkan data habit saat ini.
6. `npm run test`, `npm run lint`, dan `npm run build` seluruhnya lulus dengan **0 error**.

## Out of Scope (Deferred to V2)
- **Native Android Home Screen Widget (Jetpack Glance):** Memerlukan Android SDK / wrapper native (Capacitor/Kotlin); di V1 ditampilkan sebagai live preview di layar Profil.
- **Integrasi Android Health Connect nyata:** Memerlukan Android native permissions & SDK; di V1 ditampilkan sebagai kartu status *"Segera hadir di versi Android Native"* di layar Profil.
- **Push Notification terjadwal saat aplikasi tertutup penuh:** PWA mendukung pengingat lokal saat aktif / Web Notification API; penjadwalan alarm latar belakang yang ketat ditunda ke V2 native.
- **Cloud Sync & Multi-Device Account:** V1 sengaja 100% *offline-first* tanpa login dengan backup/restore JSON lokal.

## Open Questions
Tidak ada pertanyaan pemblokir. Jika seluruh asumsi dan batasan V1 di atas sudah sesuai, kita langsung masuk ke Phase 2 (`tasks/plan.md` + `tasks/todo.md`) lalu mulai implementasi TDD.
