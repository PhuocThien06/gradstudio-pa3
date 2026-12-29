import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { chromium } from 'playwright-core';

const base = process.env.BROWSER_BASE || 'http://127.0.0.1:4173';
let api;
let preview;
let browser;
let pool;
let previewLog = '';

async function waitForPreview() {
  for (let attempt = 0; attempt < 60; attempt += 1) {
    if (preview.exitCode !== null)
      throw new Error(`Vite preview exited before it was ready: ${previewLog.trim()}`);
    try {
      const response = await fetch(base);
      if (response.ok) return;
    } catch {
      // The preview is still starting; the loop has a short fixed deadline.
    }
    await new Promise((resolve) => setTimeout(resolve, 100));
  }
  throw new Error('Vite preview did not start within six seconds');
}

try {
  if (!process.env.BROWSER_BASE) {
    const server = await import('../server/src/app.mjs');
    const data = await import('../server/src/data.mjs');
    const fixture = await import('../server/src/seed.mjs');
    pool = data.pool;
    await fixture.seed();
    api = server.createApp().listen(3001);
    await once(api, 'listening');
    preview = spawn(
      process.execPath,
      [
        'node_modules/vite/bin/vite.js',
        'preview',
        '--host',
        '127.0.0.1',
        '--port',
        '4173',
        '--strictPort',
      ],
      { cwd: 'client', stdio: ['ignore', 'pipe', 'pipe'] },
    );
    preview.stdout.on('data', (chunk) => (previewLog += chunk.toString().slice(0, 2000)));
    preview.stderr.on('data', (chunk) => (previewLog += chunk.toString().slice(0, 2000)));
    await waitForPreview();
  }
  browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
  });

  for (const width of [360, 768, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 850 } });
    await context.route('**/*', (route) =>
      ['127.0.0.1', 'localhost'].includes(new URL(route.request().url()).hostname)
        ? route.continue()
        : route.abort(),
    );
    const page = await context.newPage();
    const exceptions = [];
    page.on('pageerror', (error) => exceptions.push(error.message));

    await page.goto(base);
    await page
      .locator('h1')
      .first()
      .waitFor({ timeout: 10000 })
      .catch((error) => {
        if (exceptions.length) throw new Error(`Page exception: ${exceptions.join('; ')}`);
        throw error;
      });
    await page.goto(base + '/login');
    await page.locator('h1').first().waitFor();
    await page.goto(base + '/bookings/GS-1023/gallery');
    await page.waitForURL((url) => url.pathname === '/login');
    await page.getByLabel('Email', { exact: true }).fill('linh@gradstudio.test');
    await page.getByLabel('Mật khẩu', { exact: true }).fill('linh-demo');
    await page.getByRole('button', { name: 'Đăng nhập', exact: true }).click();
    await page.waitForURL((url) => url.pathname === '/bookings/GS-1023/gallery');
    await page.locator('h1').first().waitFor();
    await page.getByText('Đang tải dữ liệu…', { exact: true }).first().waitFor({ state: 'hidden' });
    assert.equal(await page.getByRole('checkbox').count(), 32, `${width}px gallery`);
    assert.equal(await page.getByRole('button', { name: 'Thử lại', exact: true }).count(), 0);
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth > innerWidth),
      false,
    );
    assert.deepEqual(exceptions, [], `${width}px page exceptions`);
    await context.close();
  }
  console.log(
    'Browser smoke: public, sign-in and protected gallery passed at 360/768/1280 px; 0 page exceptions.',
  );
} finally {
  if (browser) await browser.close();
  if (preview && preview.exitCode === null) preview.kill();
  if (api) await new Promise((resolve) => api.close(resolve));
  if (pool) await pool.end();
}
