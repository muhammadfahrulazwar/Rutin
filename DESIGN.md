---
version: 1.0.1
name: rutin-design-system
product: rutin. — Habit Tracker App
tagline: Bangun ritme harianmu.
mode: operate
theme: light-first
platforms:
  - pwa-mobile-first
  - android-material-3
  - ios-hig

colors:
  primary: "#FF5A36"
  primary-active: "#E04422"
  primary-soft: "#FFF0EC"
  rhythm-mint: "#2EC4B6"
  rhythm-mint-soft: "#EAF9F7"
  focus-blue: "#3B82F6"
  focus-blue-soft: "#EFF6FF"
  energy-marigold: "#FFB703"
  energy-marigold-soft: "#FFF8E6"
  calm-purple: "#8B5CF6"
  calm-purple-soft: "#F3EFFE"
  selfcare-rose: "#EC4899"
  selfcare-rose-soft: "#FDF2F8"
  ink: "#111111"
  body: "#3A3A3C"
  muted: "#8E8E93"
  muted-soft: "#AEAEB2"
  canvas: "#F7F7F9"
  surface: "#FFFFFF"
  surface-subtle: "#F2F2F7"
  hairline: "#E5E5EA"
  on-primary: "#FFFFFF"
  on-dark: "#FFFFFF"
  success: "#2EC4B6"
  warning: "#FFB703"
  error: "#E5484D"

typography:
  display-lg:
    fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: -0.03em
  display-md:
    fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.02em
  metric-hero:
    fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: 44px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.03em
    fontVariantNumeric: tabular-nums
  title-md:
    fontFamily: "'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: 17px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: -0.01em
  body-md:
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  body-sm:
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  label-md:
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0
  caption-sm:
    fontFamily: "'Inter', system-ui, -apple-system, sans-serif"
    fontSize: 11px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.01em

rounded:
  xs: 6px
  sm: 10px
  md: 14px
  lg: 20px
  xl: 24px
  pill: 9999px

spacing:
  xxs: 4px
  xs: 8px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 24px
  xxl: 32px

elevation:
  flat: "none"
  card: "0 1px 2px rgba(17, 17, 17, 0.03), 0 4px 12px rgba(17, 17, 17, 0.04)"
  fab: "0 6px 18px rgba(255, 90, 54, 0.28)"
  sheet: "0 -4px 24px rgba(17, 17, 17, 0.10)"
---

# rutin. — Design System & Product Specification (v1.0.1)

> **Tagline:** *Bangun ritme harianmu.*
> **Filosofi Produk:** Habit tracker modern, tenang, dan bebas rasa bersalah (*guilt-free consistency*). Menggabungkan kejelasan kurva ritme (*Momentum Path*), jadwal visual berkode warna (*Timeline*), perjalanan **60 Repetisi**, dan pencatatan **1-tap** tanpa friksi.

## Locked Product Decisions (v1.0.1)
1. **Bottom Navigation (4 tab tetap):** `Hari Ini` · `Timeline` · `Statistik` · `Profil`. Akses ke *Paket Rutinitas* dan *Jeda & Arsip* diletakkan di layar *Profil* serta tombol cepat pada *empty state* *Hari Ini*.
2. **6 Warna Kategori:** 5 warna resmi + warna ke-6 **Rose (`#EC4899`, soft tint `#FDF2F8`)** agar baris 6 pilihan warna di *Habit Baru* simetris.
3. **Label Integrasi Kesehatan:** Menggunakan **Integrasi Health Connect** (target Android-first).

## 1. Brand Identity & Logo Mark

- **Wordmark:** `rutin.` dalam huruf kecil (*lowercase*) menggunakan **Plus Jakarta Sans Bold** (`#111111`), ditutup titik koral `#FF5A36` sebagai penanda ritme.
- **Logo Mark:** Enam titik geometris (*rhythm dots*) berwarna transisi **Mint Ritme** (`#2EC4B6`) ke **Coral Utama** (`#FF5A36`) yang melambangkan kebiasaan kecil yang bertumbuh setiap hari.
- **Clear Space:** Minimum `1x` tinggi huruf `r` di keempat sisi logo.
- **Adaptive App Icon (PWA / Android):** Grid `1:1` dengan *safe zone* 66% di tengah, radius sudut adaptif ~24%, 3 varian:
  1. **Coral Utama (Default):** Background `#FF5A36` + mark putih `#FFFFFF`.
  2. **Kanvas Terang:** Background `#FFFFFF` + mark Mint–Coral.
  3. **Tinta Gelap:** Background `#111111` + mark Mint–Coral.

## 2. Color Tokens (Light-First System)

### Core & Semantic Palette
| Token | Hex | RGB | Peran UI |
| :--- | :--- | :--- | :--- |
| `canvas` | `#F7F7F9` | `247, 247, 249` | Latar belakang utama layar |
| `surface` | `#FFFFFF` | `255, 255, 255` | Kartu habit, bento KPI, bottom sheet, navbar |
| `surface-subtle` | `#F2F2F7` | `242, 242, 247` | Track progress, segmented tab inactive, chip sekunder |
| `hairline` | `#E5E5EA` | `229, 229, 234` | Border halus `1px` pada kartu & divider |
| `ink` | `#111111` | `17, 17, 17` | Judul layar, nama habit, angka KPI, CTA gelap |
| `body` | `#3A3A3C` | `58, 58, 60` | Teks deskripsi & catatan refleksi |
| `muted` | `#8E8E93` | `142, 142, 147` | Subjudul tanggal, label sumbu waktu, tab inaktif |
| `primary` | `#FF5A36` | `255, 90, 54` | CTA utama, FAB `+`, badge streak, ring fokus, titik logo |
| `rhythm-mint` | `#2EC4B6` | `46, 196, 182` | Konsistensi, heatmap bulanan, lencana 60 repetisi tuntas |

### Habit Category Colors (6 Color-Coded Rhythm Tokens)
Dipakai konsisten untuk kartu habit, blok *Timeline*, *7-day micro-rhythm dots*, *Detail Kebiasaan*, dan *starter packs*:
- **Fokus / Belajar / Baca (Coral):** `#FF5A36` (*soft tint* `#FFF0EC`)
- **Olahraga / Gerak (Mint):** `#2EC4B6` (*soft tint* `#EAF9F7`)
- **Kesehatan / Hidrasi (Blue):** `#3B82F6` (*soft tint* `#EFF6FF`)
- **Istirahat / Energi (Marigold):** `#FFB703` (*soft tint* `#FFF8E6`)
- **Tidur / Refleksi / Malam (Purple):** `#8B5CF6` (*soft tint* `#F3EFFE`)
- **Self-Care / Hobi / Relasi (Rose):** `#EC4899` (*soft tint* `#FDF2F8`)

## 3. Typography System

- **Display / Headings / KPI:** `Plus Jakarta Sans` (SemiBold 600 & Bold 700), self-hosted via `@fontsource/plus-jakarta-sans` untuk *offline-first*. Wajib aktifkan `font-variant-numeric: tabular-nums` pada semua angka timer (`12:40`), skor (`88%`), streak (`12 Hari`), dan tanggal.
- **Body / UI Labels / Navigation:** `Inter` (Regular 400 & Medium 500), self-hosted via `@fontsource/inter`.

| Role | Font | Size / Weight | Line Height | Tracking |
| :--- | :--- | :--- | :--- | :--- |
| Timer / Hero Metric | Plus Jakarta Sans | `44px / 700` | `1.05` | `-0.03em` |
| Screen Header (`Hari Ini`) | Plus Jakarta Sans | `28px / 700` | `1.20` | `-0.03em` |
| Card / Section Title | Plus Jakarta Sans | `17px / 600` | `1.30` | `-0.01em` |
| Habit Name | Plus Jakarta Sans | `15px / 600` | `1.35` | `0` |
| Body / Helper Copy | Inter | `14px / 400` | `1.50` | `0` |
| Pill / Chip / Button | Inter | `13px / 500` | `1.30` | `0` |
| Nav Label / Micro Meta | Inter | `11px / 500` | `1.20` | `0.01em` |

## 4. Layout, Spacing & Signature UI Moves

- **Grid & Margins:** Padding horizontal `16px–20px`, jarak antar kartu `12px`, jarak antar seksi `20px–24px`, base unit `4px`, max-width kontainer mobile `430px` (terpusat rapi di desktop).
- **Touch Target Minimum:** Semua tombol ceklis, pil tanggal, dan tab bawah minimal `44x44px` (`48x48px` untuk tombol aksi utama).
- **Safe Area:** Hormati `env(safe-area-inset-top)` dan `env(safe-area-inset-bottom)` untuk instalasi PWA mobile.
- **4 Signature UI Moves:**
  1. **Momentum Path Card:** Kurva bezier SVG mulus bergradasi `#2EC4B6` → `#FF5A36` di layar *Hari Ini*.
  2. **7-Day Micro-Rhythm Dots:** 7 titik kecil (`6px`) di bawah setiap nama habit memperlihatkan pola 7 hari terakhir sesuai warna kategori.
  3. **Inline Quick-Timer Pill (`▶ 15m`):** Untuk habit berbasis durasi, 1 ketukan langsung membuka *Sesi Fokus*.
  4. **60-Repetition Climb Bar:** Di *Detail Kebiasaan*, progres menuju 60 repetisi didampingi tombol **Istirahat Hari Ini (Bebas Bersalah)**.

## 5. Complete 12-Screen Blueprint

1. **Onboarding:** Logo `rutin.`, headline *"Bangun ritme harianmu."*, 4 pil starter habit berkode warna siap pilih, CTA `Mulai` (tanpa login).
2. **Hari Ini (Dashboard):** Strip tanggal 7 hari, kartu **Momentum Path** (`X/Y Selesai`, `N Hari Beruntun`, label status ritme), daftar kartu habit berkode warna, 4 tab bawah + FAB `+`.
3. **Timeline:** Sumbu jam vertikal (`06:00–23:00`) dengan blok pil berwarna proporsional durasi habit + toggle `Hari | Minggu`.
4. **Sesi Fokus:** Countdown `tabular-nums` besar di dalam ring koral, pil *ambient sound* (*Hujan Pelan*, *Kafe Tenang*, *White Noise*, *Hening* via Web Audio API offline), tombol `Jeda` & `Selesai`.
5. **Statistik:** Segmented `Minggu | Bulan | Tahun`, 2 bento KPI (*Skor Konsistensi*, *Streak Berjalan*), **Heatmap Bulanan** 4 tingkat `#2EC4B6`, grafik area **Aktivitas Mingguan**, kartu *Kebiasaan Terkuat*.
6. **Detail Kebiasaan:** Header ikon kategori, bar **Perjalanan 60 Repetisi** (`N/60`), kalender titik bulanan, metrik ringkas (`Akurasi / Streak / Selesai`), CTA `Tandai Selesai` + tombol sekunder `Istirahat Hari Ini (Bebas Bersalah)`.
7. **Habit Baru (Bottom Sheet):** Input nama, *Habit Stacking* opsional (*"Setelah..."*), grid ikon vektor datar (Lucide), pilihan 6 warna kategori, frekuensi (`Tiap Hari | 3x/Minggu | Kustom`), waktu (`Pagi | Siang | Malam` + jam spesifik), durasi opsional (menit), toggle pengingat, CTA `Simpan Habit`.
8. **Profil & Widget:** Preview langsung 2 **Home Screen Widget** (widget streak koral kecil + widget ceklis 4 habit putih), kartu profil lokal, akses cepat ke **Paket Rutinitas** & **Jeda & Arsip**, pengaturan `Pengingat Harian`, `Backup Offline (Impor/Ekspor JSON)`, `Ekspor Data (CSV)`, dan kartu info `Integrasi Health Connect`.
9. **Rekap & Milestone:** Lencana datar `60 Repetisi Tuntas!`, kartu **Rekap Minggu Ini** dengan mini *Momentum Path*, tombol `Bagikan Rekap` (generate & download PNG 9:16 siap Story/WA).
10. **Paket Rutinitas (Template):** 3 paket siap pakai (*Pagi Produktif*, *Tidur Lebih Cepat*, *Fokus Belajar*) dengan tombol `Pakai` 1-tap + tautan `Buat Sendiri`.
11. **Refleksi Istirahat (Bottom Sheet):** Copy empatik *"Tidak apa-apa, skormu tetap aman."*, 4 pil alasan 1-tap (`Sibuk`, `Lelah`, `Sakit`, `Lupa`), catatan 1 baris opsional, CTA `Simpan & Istirahat`.
12. **Jeda & Arsip:** Toggle **Mode Jeda (Liburan / Sakit)** untuk membekukan *streak* & mematikan pengingat sementara, plus daftar **Kebiasaan Tuntas (60+ Repetisi) / Arsip** dengan aksi `Aktifkan`.

## 6. Do's & Don'ts

### Do
- Pertahankan kanvas bersih `#F7F7F9` dan kartu putih `#FFFFFF` agar warna kategori habit menjadi fokus visual.
- Gunakan **1 warna kategori per habit** secara konsisten di seluruh layar.
- Pakai bahasa Indonesia yang hangat, singkat, dan suportif (*"Tidak apa-apa, skormu tetap aman."*).

### Don't
- Jangan pakai ilustrasi pemandangan AI, ikon 3D *clay*, atau gradien ungu default.
- Jangan tampilkan lebih dari 2 metrik besar di satu baris kartu KPI.
- Jangan hukum pengguna dengan mereset total skor ke `0%` hanya karena terlewat satu hari.
