import fs from 'node:fs';
import path from 'node:path';
import { chromium } from '@playwright/test';

const OUT_DIR = path.resolve('public/icons');
fs.mkdirSync(OUT_DIR, { recursive: true });

const svgAny = fs.readFileSync(path.join(OUT_DIR, 'icon-coral.svg'), 'utf-8');
const svgMaskable = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" fill="#FF5A36"/>
  <g transform="translate(116 116) scale(7.78)">
    <circle cx="8.7" cy="21.1" r="3.45" fill="#FFFFFF"/>
    <circle cx="14.9" cy="27.3" r="3.45" fill="#FFFFFF"/>
    <circle cx="14.9" cy="14.9" r="3.45" fill="#FFFFFF" opacity="0.58"/>
    <circle cx="21.1" cy="21.1" r="3.45" fill="#FFFFFF" opacity="0.58"/>
    <circle cx="21.1" cy="8.7" r="3.45" fill="#FFFFFF"/>
    <circle cx="27.3" cy="14.9" r="3.45" fill="#FFFFFF"/>
  </g>
</svg>`;

const browser = await chromium.launch({ headless: true, channel: 'chrome' });
try {
  const targets = [
    { name: 'icon-192.png', size: 192, svg: svgAny, omitBg: true },
    { name: 'icon-512.png', size: 512, svg: svgAny, omitBg: true },
    { name: 'icon-512-maskable.png', size: 512, svg: svgMaskable, omitBg: false },
  ];

  for (const t of targets) {
    const page = await browser.newPage({
      viewport: { width: t.size, height: t.size },
      deviceScaleFactor: 1,
    });
    await page.setContent(`
      <!doctype html>
      <html>
        <body style="margin:0;padding:0;width:${t.size}px;height:${t.size}px;overflow:hidden;background:transparent;">
          ${t.svg.replace('width="512" height="512"', `width="${t.size}" height="${t.size}"`)}
        </body>
      </html>
    `);
    await page.screenshot({
      path: path.join(OUT_DIR, t.name),
      omitBackground: t.omitBg,
    });
    await page.close();
    console.log(`Generated ${t.name} (${t.size}x${t.size})`);
  }
} finally {
  await browser.close();
}
