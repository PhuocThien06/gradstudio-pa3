import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { chromium } from 'playwright';

// Retrospective run on the preserved PA#2 submission. It does not claim to be
// a CI run performed during PA#2.
const browser = await chromium.launch({
  headless: true,
  ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {}),
});
let cases = 0;
try {
  for (const width of [360, 768, 1280]) {
    const context = await browser.newContext({ viewport: { width, height: 850 }, javaScriptEnabled: false });
    for (const name of ['index', 'advice', 'review']) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto(pathToFileURL(resolve(`${name}.html`)).href);
      const result = await page.evaluate(() => ({
        scrollWidth: document.documentElement.scrollWidth,
        clientWidth: document.documentElement.clientWidth,
        h1: document.querySelectorAll('h1').length,
        brokenImages: [...document.images].filter((img) => !img.complete || img.naturalWidth === 0).length,
        shortControls: [...document.querySelectorAll('nav a, .brand, button')]
          .filter((el) => el.getClientRects().length && el.getBoundingClientRect().height < 44)
          .map((el) => el.textContent.trim().slice(0, 30)),
      }));
      assert.equal(result.scrollWidth <= result.clientWidth, true, `${name} at ${width}: horizontal overflow`);
      assert.equal(result.h1, 1, `${name} at ${width}: h1 count`);
      assert.equal(result.brokenImages, 0, `${name} at ${width}: broken images`);
      if (width === 360) assert.deepEqual(result.shortControls, [], `${name} at ${width}: short controls`);
      assert.deepEqual(errors, [], `${name} at ${width}: page errors`);
      for (const href of await page.locator('a[href]').evaluateAll((links) => links.map((a) => a.getAttribute('href')))) {
        if (!href || href.startsWith('#') || /^(mailto:|tel:|https?:)/.test(href)) continue;
        assert(existsSync(resolve(href)), `${name}: broken relative link ${href}`);
      }
      cases += 1;
      await page.close();
    }
    await context.close();
  }
  console.log(`PA#2 retrospective browser audit: ${cases}/9 page-width cases passed (360/768/1280 px).`);
} finally {
  await browser.close();
}
