// Renders index.html frame by frame (1080x1920, 30fps, 20s) to JPEG files.
// Usage: node render.js <frames_out_dir> [only_t_list_comma_separated]
const { chromium } = require('playwright');
const path = require('path');
const fs = require('fs');

(async () => {
  const outDir = process.argv[2];
  const only = process.argv[3];
  fs.mkdirSync(outDir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  await page.goto('file://' + path.resolve(__dirname, 'index.html'));
  await page.waitForFunction(() => [...document.images].every(i => i.complete));
  await page.evaluate(() => document.fonts.ready);

  if (only) {
    // Preview mode: render only the given seconds to check layout
    for (const t of only.split(',').map(Number)) {
      await page.evaluate(x => window.setTime(x), t);
      await page.screenshot({ path: path.join(outDir, `preview_${t.toFixed(2)}.png`) });
    }
  } else {
    const FPS = 30, N = FPS * 20;
    for (let i = 0; i < N; i++) {
      await page.evaluate(t => window.setTime(t), i / FPS);
      await page.screenshot({
        path: path.join(outDir, `f_${String(i).padStart(4, '0')}.jpg`),
        type: 'jpeg', quality: 93
      });
    }
  }
  await browser.close();
  console.log('done');
})().catch(e => { console.error(e); process.exit(1); });
