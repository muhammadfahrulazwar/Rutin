import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { chromium } from '@playwright/test';

const DIST_DIR = path.resolve('dist');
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

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
const results = [];
const record = (name, ok, detail = '') => {
  results.push({ name, ok, detail });
  console.log(`${ok ? 'PASS' : 'FAIL'} | ${name}${detail ? ` — ${detail}` : ''}`);
};

try {
  // D. Manifest static check
  const manifestPath = path.join(DIST_DIR, 'manifest.webmanifest');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'));
  const iconSizes = (manifest.icons || []).map((i) => i.sizes);
  const manifestOk =
    manifest.name?.includes('rutin') &&
    manifest.display === 'standalone' &&
    manifest.theme_color === '#F7F7F9' &&
    manifest.background_color === '#F7F7F9' &&
    iconSizes.some((s) => String(s).includes('192')) &&
    iconSizes.some((s) => String(s).includes('512'));
  record('PWA Manifest (standalone, colors, icons)', manifestOk, `name=${manifest.name}, display=${manifest.display}, icons=${iconSizes.join(',')}`);

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const page = await context.newPage();
  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') consoleErrors.push(msg.text());
  });

  await page.goto(baseUrl, { waitUntil: 'networkidle' });

  // A1. Onboarding -> Hari Ini
  await page.getByText('Bangun ritme').waitFor();
  await page.getByRole('button', { name: /Jalan Pagi/i }).click();
  await page.getByRole('button', { name: /Tidur 23.00/i }).click();
  await page.getByRole('button', { name: 'Mulai' }).click();
  await page.getByRole('heading', { name: 'Hari Ini' }).waitFor();
  record('A1 Onboarding -> Hari Ini', true, '4 starter habits loaded');

  // A2. 1-tap toggle -> 2/4 Selesai
  await page.getByRole('button', { name: /Tandai selesai Minum Air 2L/i }).click();
  await page.getByRole('button', { name: /Tandai selesai Jalan Pagi/i }).click();
  await page.getByText('2/4 Selesai').waitFor();
  record('A2 1-Tap Toggle & Momentum Counter', true, '2/4 Selesai');

  // A3. Focus Session -> Mulai -> Jeda -> Lanjut -> Selesai
  await page.getByRole('button', { name: /Mulai sesi fokus Baca 15 Menit/i }).click();
  await page.getByRole('button', { name: /^Mulai$/i }).click();
  await page.getByRole('button', { name: /^Jeda$/i }).click();
  await page.getByRole('button', { name: /^Lanjut$/i }).click();
  await page.getByRole('button', { name: /^Selesai$/i }).click();
  await page.getByText('3/4 Selesai').waitFor();
  record('A3 Focus Session idle->running->paused->complete', true, '3/4 Selesai');

  // A4. Rest Day via Detail Kebiasaan sticky footer
  await page.getByText('Tidur 23.00').click();
  await page.getByRole('button', { name: /^Istirahat$/i }).click();
  await page.getByRole('button', { name: /Sibuk/i }).click();
  await page.getByRole('button', { name: 'Simpan & Istirahat' }).click();
  await page.getByRole('button', { name: 'Kembali' }).click();
  await page.getByText('Istirahat').first().waitFor();
  record('A4 Rest Day Reflection via Sticky Footer', true, 'Badge Istirahat tampil');

  // A5. Mode Jeda -> Hari Ini still shows 3/4 Selesai (bug fix verification!)
  await page.getByRole('button', { name: 'Profil' }).click();
  await page.getByRole('button', { name: /Jeda & Arsip/i }).click();
  await page.getByRole('switch', { name: /Aktifkan Mode Jeda/i }).click();
  await page.getByRole('button', { name: 'Kembali' }).click();
  await page.getByRole('button', { name: 'Hari Ini' }).click();
  await page.getByText('Mode Jeda aktif · Streak tetap aman').waitFor();
  await page.getByText('3/4 Selesai').waitFor();
  record('A5 Mode Jeda Banner + Accurate Counter (3/4 Selesai)', true, 'Counter tidak ter-nol saat Mode Jeda');

  // A6. Habit Baru 24-hour time + menit + save
  await page.getByRole('button', { name: 'Tambah kebiasaan baru' }).click();
  await page.getByLabel('Nama Kebiasaan').fill('Meditasi Sore');
  const timeVal = await page.getByLabel('Jam jadwal (24 jam)').inputValue();
  assert.equal(timeVal, '07:00');
  await page.getByText('menit', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'Simpan Habit' }).click();
  await page.getByText('Meditasi Sore').waitFor();
  record('A6 Habit Baru (24h time, menit, sticky save)', true, `time=${timeVal}`);

  // B1. Hard reload persistence
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByText('Meditasi Sore').waitFor();
  await page.getByText('3/5 Selesai').waitFor();
  record('B1 Hard Reload IndexedDB Persistence', true, '3/5 Selesai + Meditasi Sore utuh');

  // D2 & B2. Service Worker + Offline reload + Offline tab navigation
  const swReady = await page.evaluate(async () => {
    if (!('serviceWorker' in navigator)) return false;
    const reg = await navigator.serviceWorker.ready;
    return Boolean(reg.active);
  });
  record('D2 Service Worker Active', swReady);

  await context.setOffline(true);
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('heading', { name: 'Hari Ini' }).waitFor();
  await page.getByRole('button', { name: 'Timeline' }).click();
  await page.getByRole('heading', { name: 'Timeline' }).waitFor();
  await page.getByRole('button', { name: 'Statistik' }).click();
  await page.getByRole('heading', { name: 'Statistik' }).waitFor();
  await page.getByRole('button', { name: 'Profil' }).click();
  await page.getByRole('heading', { name: 'Profil & Widget' }).waitFor();
  await context.setOffline(false);
  record('B2/B3 Offline Reload & Full 4-Tab Navigation', true, '0 offline crashes');

  // D3. Viewport 360x800 & 390x844 horizontal overflow check
  let overflowOk = true;
  for (const vp of [{ width: 360, height: 800 }, { width: 390, height: 844 }]) {
    await page.setViewportSize(vp);
    await page.getByRole('button', { name: 'Hari Ini' }).click();
    await page.waitForTimeout(150);
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > document.documentElement.clientWidth,
    );
    if (hasOverflow) overflowOk = false;
  }
  record('D3 Zero Horizontal Overflow (360x800 & 390x844)', overflowOk);
  record('Zero Console Errors', consoleErrors.length === 0, `${consoleErrors.length} errors`);

  const failed = results.filter((r) => !r.ok);
  if (failed.length > 0) {
    console.error(`QA FAILED: ${failed.length} check(s) failed`);
    process.exitCode = 1;
  } else {
    console.log(`QA ALL PASSED (${results.length}/${results.length})`);
  }
} finally {
  await browser.close();
  server.close();
}
