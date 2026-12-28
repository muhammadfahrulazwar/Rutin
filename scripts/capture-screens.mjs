import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const DIST_DIR = path.resolve('dist');
const OUT_DIR = path.resolve('screenshots');
fs.mkdirSync(OUT_DIR, { recursive: true });

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.webmanifest': 'application/manifest+json',
};

const server = http.createServer((req, res) => {
  const urlPath = (req.url || '/').split('?')[0];
  let filePath = path.join(DIST_DIR, urlPath === '/' ? 'index.html' : urlPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST_DIR, 'index.html');
  }
  const ext = path.extname(filePath);
  res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
  fs.createReadStream(filePath).pipe(res);
});

await new Promise((resolve) => server.listen(0, 'localhost', resolve));
const { port } = server.address();
const baseUrl = ['http:', '', `localhost:${port}`].join('/');

let browser;
for (const channel of ['msedge', 'chrome', undefined]) {
  try {
    browser = await chromium.launch({ headless: true, ...(channel ? { channel } : {}) });
    console.log(`Launched browser channel: ${channel || 'chromium'}`);
    break;
  } catch (err) {
    console.warn(`Channel ${channel || 'chromium'} unavailable: ${err.message}`);
  }
}

if (!browser) {
  server.close();
  throw new Error('No Chromium/Edge browser available for Playwright.');
}

const context = await browser.newContext({
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: 2,
  isMobile: true,
  hasTouch: true,
});
const page = await context.newPage();

const shot = async (name) => {
  await page.waitForTimeout(350);
  const outPath = path.join(OUT_DIR, name);
  await page.screenshot({ path: outPath, fullPage: false });
  console.log(`Captured ${name}`);
};

try {
  // 1. Onboarding
  await page.goto(baseUrl, { waitUntil: 'networkidle' });
  await page.getByText('Bangun ritme').waitFor();
  await page.getByRole('button', { name: /Jalan Pagi/i }).click();
  await page.getByRole('button', { name: /Tidur 23.00/i }).click();
  await shot('01-onboarding.png');

  // 2. Hari Ini
  await page.getByRole('button', { name: 'Mulai' }).click();
  await page.getByRole('heading', { name: 'Hari Ini' }).waitFor();
  await page.getByRole('button', { name: /Tandai selesai Minum Air 2L/i }).click();
  await page.getByRole('button', { name: /Tandai selesai Jalan Pagi/i }).click();
  await shot('02-hari-ini.png');

  // 7. Habit Baru (bottom sheet)
  await page.getByRole('button', { name: 'Tambah kebiasaan baru' }).click();
  await page.getByText('Habit Baru').waitFor();
  await shot('07-habit-baru.png');
  await page.getByRole('button', { name: 'Tutup', exact: true }).click();

  // 4. Sesi Fokus
  await page.getByRole('button', { name: /Mulai sesi fokus Baca 15 Menit/i }).click();
  await page.getByRole('heading', { name: 'Sesi Fokus' }).waitFor();
  await shot('04-sesi-fokus.png');
  await page.getByRole('button', { name: 'Tutup sesi fokus' }).click();

  // 6. Detail Kebiasaan + 11. Refleksi Istirahat
  await page.getByText('Baca 15 Menit').click();
  await page.getByText('Perjalanan 60 Repetisi').waitFor();
  await shot('06-detail-kebiasaan.png');

  await page.getByRole('button', { name: /^Istirahat$/i }).click();
  await page.getByText(/Tidak apa-apa, skormu tetap aman/i).waitFor();
  await shot('11-refleksi-istirahat.png');
  await page.getByRole('button', { name: 'Simpan & Istirahat' }).click();
  await page.getByRole('button', { name: 'Kembali' }).click();

  // 3. Timeline
  await page.getByRole('button', { name: 'Timeline' }).click();
  await page.getByRole('heading', { name: 'Timeline' }).waitFor();
  await shot('03-timeline.png');

  // 5. Statistik
  await page.getByRole('button', { name: 'Statistik' }).click();
  await page.getByRole('heading', { name: 'Statistik' }).waitFor();
  await shot('05-statistik.png');

  // 9. Rekap & Milestone
  await page.getByRole('button', { name: /Lihat Rekap & Milestone/i }).click();
  await page.getByRole('heading', { name: 'Rekap & Milestone' }).waitFor();
  await shot('09-rekap-milestone.png');
  await page.getByRole('button', { name: 'Kembali' }).click();

  // 8. Profil & Widget
  await page.getByRole('button', { name: 'Profil' }).click();
  await page.getByRole('heading', { name: 'Profil & Widget' }).waitFor();
  await shot('08-profil-widget.png');

  // 10. Paket Rutinitas
  await page.getByRole('button', { name: /Paket Rutinitas/i }).click();
  await page.getByRole('heading', { name: 'Paket Rutinitas' }).waitFor();
  await shot('10-paket-rutinitas.png');
  await page.getByRole('button', { name: 'Kembali' }).click();

  // 12. Jeda & Arsip
  await page.getByRole('button', { name: /Jeda & Arsip/i }).click();
  await page.getByRole('heading', { name: 'Jeda & Arsip' }).waitFor();
  await page.getByRole('switch', { name: /Aktifkan Mode Jeda/i }).click();
  await shot('12-jeda-arsip.png');

  // 13. Hari Ini dengan banner Mode Jeda aktif (verifikasi Round 2 Patch 2)
  await page.getByRole('button', { name: 'Kembali' }).click();
  await page.getByRole('button', { name: 'Hari Ini' }).click();
  await page.getByText(/Mode Jeda aktif/i).waitFor();
  await shot('02-hari-ini-paused.png');

  // Build 3 stitched 4-screen showcase grids
  const grids = [
    {
      out: 'grid-01-core-daily.png',
      title: 'rutin. — Alur Harian Inti (Onboarding · Hari Ini · Timeline · Sesi Fokus)',
      files: ['01-onboarding.png', '02-hari-ini.png', '03-timeline.png', '04-sesi-fokus.png'],
    },
    {
      out: 'grid-02-analytics-detail-create-profile.png',
      title: 'rutin. — Analitik, Detail 60 Repetisi, Habit Baru & Profil Widget',
      files: ['05-statistik.png', '06-detail-kebiasaan.png', '07-habit-baru.png', '08-profil-widget.png'],
    },
    {
      out: 'grid-03-milestone-packs-rest-pause.png',
      title: 'rutin. — Rekap Milestone, Paket Rutinitas, Refleksi Istirahat & Mode Jeda',
      files: ['09-rekap-milestone.png', '10-paket-rutinitas.png', '11-refleksi-istirahat.png', '12-jeda-arsip.png'],
    },
  ];

  const gridPage = await browser.newPage({ viewport: { width: 1760, height: 980 }, deviceScaleFactor: 1 });
  for (const g of grids) {
    const imgs = g.files.map((f) => {
      const b64 = fs.readFileSync(path.join(OUT_DIR, f)).toString('base64');
      return `data:image/png;base64,${b64}`;
    });
    await gridPage.setContent(`
      <!doctype html>
      <html>
        <body style="margin:0;background:#F2F2F7;font-family:system-ui,-apple-system,sans-serif;padding:28px 32px;box-sizing:border-box;">
          <div style="font-size:20px;font-weight:700;color:#111111;margin-bottom:20px;">${g.title}</div>
          <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:24px;align-items:start;">
            ${imgs
              .map(
                (src) => `
              <div style="background:#111111;padding:10px;border-radius:36px;box-shadow:0 18px 40px rgba(17,17,17,0.16);">
                <img src="${src}" style="width:100%;display:block;border-radius:26px;" />
              </div>`,
              )
              .join('')}
          </div>
        </body>
      </html>
    `);
    await gridPage.waitForTimeout(200);
    await gridPage.screenshot({ path: path.join(OUT_DIR, g.out), fullPage: false });
    console.log(`Built ${g.out}`);
  }
} finally {
  await browser.close();
  server.close();
}
