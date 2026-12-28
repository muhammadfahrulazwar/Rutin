# rutin.

**Bangun ritme harianmu.** Rutin adalah aplikasi Android berbahasa Indonesia untuk menyusun jadwal, fokus pada satu kegiatan, dan memantau perkembangan kebiasaan. Aplikasi bisa dipakai offline tanpa akun.

[Website Rutin](https://muhammadfahrulazwar.github.io/Rutin/) · [Unduh APK v1.0.10](https://github.com/muhammadfahrulazwar/Rutin/releases/download/v1.0.10/Rutin-1.0.10-debug.apk) · [Catatan rilis](https://github.com/muhammadfahrulazwar/Rutin/releases/tag/v1.0.10)

<img src="website/assets/02-hari-ini.png" alt="Halaman Hari Ini di Rutin" width="210"> <img src="website/assets/03-timeline.png" alt="Timeline kebiasaan harian" width="210"> <img src="website/assets/05-statistik.png" alt="Kalender dan skor konsistensi" width="210">

## Fitur

- Catat kebiasaan dan lihat jadwal harian atau mingguan di Timeline.
- Jalankan timer Sesi Fokus dengan Hujan Pelan, Kafe Tenang, White Noise, atau mode hening.
- Lihat streak, statistik, dan perjalanan menuju 60 repetisi. Bagikan rekap sebagai gambar.
- Pasang widget Streak atau Hari Ini, dan atur pengingat harian di Android.
- Pilih tema terang atau gelap serta ikon coral, putih, hitam, atau acak.

## Instal di Android

1. Unduh APK dari halaman rilis. Build uji coba ini mendukung Android 8.0 ke atas.
2. Buka APK di HP dan izinkan instalasi dari sumber unduhan jika diminta.
3. Jika sudah memakai build sebelumnya dengan tanda tangan yang sama, instal langsung sebagai pembaruan agar progres lokal tetap tersimpan.

Data disimpan di perangkat. Android Auto Backup dapat mencadangkan progres jika pencadangan diaktifkan di pengaturan HP. Waktu pencadangan dan pemulihan ditentukan oleh Android.

## Pengembangan

Aplikasi memakai React, TypeScript, Vite, Tailwind CSS, dan Dexie. Proyek Android membungkus hasil build dalam WebView dan menyediakan widget, notifikasi, pencadangan, serta menu berbagi Android.

~~~sh
npm ci
npm run dev
npm test
npm run build
~~~

Untuk membangun APK uji coba, siapkan JDK 17 dan Android SDK Platform serta Build Tools 36. Jalankan dari direktori repo setelah build web selesai.

~~~sh
cd android
./gradlew assembleDebug
~~~

Di Windows, gunakan `gradlew.bat assembleDebug`. Hasilnya ada di `android/build/outputs/apk/debug/`. APK yang ditandatangani dengan debug key dari komputer lain memerlukan tanda tangan yang sama agar bisa dipasang di atas versi yang sudah terinstal.

Website promosi ada di `website/`. GitHub Actions menerbitkan direktori ini ke GitHub Pages saat ada perubahan di `main`.

~~~sh
python -m http.server 4188 --directory website
~~~

[Poster promosi](promo-v3/) · [Video promosi](https://muhammadfahrulazwar.github.io/Rutin/assets/Rutin-Landscape.mp4) · [Laporkan masalah](https://github.com/muhammadfahrulazwar/Rutin/issues/new)
