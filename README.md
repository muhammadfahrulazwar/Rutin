<p align="center">
  <a href="https://muhammadfahrulazwar.github.io/Rutin/">
    <img src="screenshots/readme-banner.jpg" alt="rutin. — Bangun ritme harianmu. Pelacak kebiasaan untuk Android." width="100%">
  </a>
</p>

<h1 align="center">rutin.</h1>

<p align="center">
  Susun kebiasaan, fokus pada satu kegiatan, dan pantau progres harianmu.<br>
  Gratis, berbahasa Indonesia, dan bisa langsung dipakai offline tanpa akun.
</p>

<p align="center">
  <a href="https://github.com/muhammadfahrulazwar/Rutin/releases/latest"><img src="https://img.shields.io/github/v/release/muhammadfahrulazwar/Rutin?label=rilis&color=ed5735" alt="Rilis terbaru"></a>
  <a href="#instal-di-android"><img src="https://img.shields.io/badge/Android-8.0%2B-1d7666" alt="Android 8.0 ke atas"></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/Lisensi-Apache%202.0-555" alt="Lisensi Apache 2.0"></a>
</p>

<p align="center">
  <a href="https://muhammadfahrulazwar.github.io/Rutin/">Website</a> ·
  <a href="https://github.com/muhammadfahrulazwar/Rutin/releases/latest">Unduh APK</a> ·
  <a href="#tampilan-aplikasi">Lihat fitur</a> ·
  <a href="#pengembangan">Pengembangan</a>
</p>

## Tampilan aplikasi

| Hari Ini | Timeline | Sesi Fokus | Statistik |
| :---: | :---: | :---: | :---: |
| <img src="website/assets/02-hari-ini.png" alt="Daftar kebiasaan di halaman Hari Ini" width="180"> | <img src="website/assets/03-timeline.png" alt="Jadwal kebiasaan dan waktu luang di Timeline" width="180"> | <img src="website/assets/04-sesi-fokus.png" alt="Timer dengan pilihan suara fokus" width="180"> | <img src="website/assets/05-statistik.png" alt="Skor konsistensi dan kalender kebiasaan" width="180"> |
| Centang kebiasaan dan lihat progres hari ini. | Lihat jadwal dan waktu luang dalam tampilan harian atau mingguan. | Atur timer dan pilih musik orisinal atau mode hening. | Pantau konsistensi, streak, dan perjalanan menuju 60 repetisi. |

### Jadikan rutinitas milikmu

- Buat kebiasaan dengan ikon, warna, frekuensi, dan waktu pilihanmu. [Lihat form Habit Baru](screenshots/07-habit-baru.png)
- Pasang widget **Streak** atau **Hari Ini** di layar utama dan atur jam pengingat harian. [Lihat tampilan widget](screenshots/widget-size-preview.png)
- Pilih tema terang atau gelap serta ikon aplikasi coral, putih, hitam, atau acak. [Lihat pengaturan](screenshots/tema-109.png)
- Catat hari istirahat dan bagikan rekap mingguan sebagai gambar.

[Tonton video pengenalan 15 detik](https://muhammadfahrulazwar.github.io/Rutin/assets/Rutin-Landscape.mp4) · [Lihat poster promosi](promo-v3/)

## Instal di Android

1. Unduh file **APK** dari bagian **Assets** di [rilis terbaru](https://github.com/muhammadfahrulazwar/Rutin/releases/latest).
2. Buka file di HP dan ikuti petunjuk instalasi. Android mungkin meminta izin memasang aplikasi dari sumber unduhan.
3. Jika kamu memperbarui versi Rutin dengan tanda tangan yang sama, pasang APK langsung di atas versi lama agar progres tetap tersimpan.

APK yang tersedia adalah build uji coba untuk **Android 8.0 atau lebih baru**.

### Data, offline, dan pencadangan

Progres disimpan di HP. Jadwal, timer, musik fokus, dan statistik tetap bisa dipakai tanpa internet. Jika pencadangan Android aktif, sistem dapat mencadangkan progres dan memulihkannya saat instalasi ulang atau pindah HP. Waktu pencadangan bergantung pada Android, sehingga perubahan terbaru mungkin belum ikut tersimpan.

## Pengembangan

| Bagian | Teknologi | Lokasi |
| --- | --- | --- |
| Aplikasi | React, TypeScript, Vite, Tailwind CSS | [src/](src/) |
| Penyimpanan lokal | Dexie dan IndexedDB | [src/db/](src/db/) |
| Integrasi Android | Java, Gradle, Android WebView | [android/](android/) |
| Website promosi | HTML, CSS, JavaScript | [website/](website/) |

### Jalankan aplikasi di browser

~~~sh
npm ci
npm run dev
~~~

Jalankan `npm test` untuk menjalankan tes dan `npm run build` untuk membuat hasil build di `dist/`.

### Bangun APK uji coba

Siapkan JDK 17 dan Android SDK Platform serta Build Tools 36. Setelah menjalankan `npm run build` dari root repo, jalankan Gradle Wrapper di direktori `android/`.

~~~sh
cd android
./gradlew assembleDebug
~~~

Di Windows, gunakan `.\gradlew.bat assembleDebug`. APK ada di `android/build/outputs/apk/debug/`. Android memerlukan tanda tangan yang sama untuk pemasangan sebagai pembaruan.

### Pratinjau website

~~~sh
python -m http.server 4188 --directory website
~~~

Buka [localhost:4188](http://localhost:4188/). GitHub Actions memublikasikan perubahan dalam `website/` dari branch `main`. [Workflow GitHub Pages](.github/workflows/pages.yml)

## Masukan

Kalau menemukan bug, sertakan versi Rutin, model HP, versi Android, dan langkah untuk memunculkannya. [Buka issue di GitHub](https://github.com/muhammadfahrulazwar/Rutin/issues/new)

## Lisensi

Kode Rutin tersedia dengan lisensi Apache License 2.0. Komponen pihak ketiga mengikuti lisensinya masing-masing. [Baca file LICENSE](LICENSE)
