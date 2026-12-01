// Draw-time benchmark for the cat artworks, in headless Chromium and WebKit (Playwright).
//   node bench.cjs PLAYWRIGHT_MODULE_DIR
// For each SVG: time to insert one cat (brown mackerel tabby) and a grid of six cats with
// white spotting (t = 0.6, six seeds) and get them on screen. The time runs from the
// insertion until a screenshot of the page returns, which forces style, layout, filters,
// paint and raster; the time of a screenshot of the same empty page is subtracted.
// Median of 7 runs, each on a fresh page. Cats are drawn 300 px wide.
const path = require('path');
const fs = require('fs');
const pw = require(process.argv[2] || 'playwright');
const ROOT = path.join(__dirname, '..', '..');
const FILES = {
  'kawaii front': 'assets/cat/cat.svg',
  'kawaii side v1': 'assets/cat-kawaii-side/cat-v1.svg',
  'kawaii side v2': 'assets/cat-kawaii-side/cat.svg',
  'A v2': 'assets/cat-realistic/cat-a-v2.svg',
  'A v3': 'assets/cat-realistic/cat-a.svg',
};

async function run(page, svg, n, white) {
  await page.evaluate(() => { document.body.innerHTML = '<div id="g"></div>'; });
  let t = Date.now();
  await page.screenshot();
  const base = Date.now() - t;
  t = Date.now();
  await page.evaluate(async ({ svg, n, white }) => {
    document.body.innerHTML = '<div id="g" style="display:grid;grid-template-columns:repeat(3,300px);gap:4px"></div>';
    const g = document.getElementById('g');
    for (let i = 0; i < n; i++) {
      const sfx = '-b' + i;
      const html = svg.replace(/\bid="([^"]+)"/g, (m, id) => `id="${id}${sfx}"`)
        .replace(/url\(#([^)]+)\)/g, (m, id) => `url(#${id}${sfx})`)
        .replace(/href="#([^"]+)"/g, (m, id) => `href="#${id}${sfx}"`);
      const d = document.createElement('div');
      d.innerHTML = html;
      const root = d.firstElementChild;
      root.removeAttribute('width'); root.removeAttribute('height');
      root.style.width = '300px'; root.style.height = 'auto';
      root.style.setProperty('--ground', '#9A7A55'); root.style.setProperty('--pattern', '#2E2420');
      if (white) {
        root.querySelector('#layer-white' + sfx).removeAttribute('display');
        root.querySelector('#white-threshold-func' + sfx).setAttribute('intercept', (25 * 0.6).toFixed(2));
        root.querySelector('#white-noise' + sfx).setAttribute('seed', String(i + 1));
      }
      g.appendChild(root);
    }
  }, { svg, n, white });
  await page.screenshot();
  return Date.now() - t - base;
}

(async () => {
  for (const eng of ['chromium', 'webkit']) {
    let browser;
    try { browser = await pw[eng].launch(); } catch (e) { console.log(eng, 'not available'); continue; }
    for (const [name, rel] of Object.entries(FILES)) {
      const svg = fs.readFileSync(path.join(ROOT, rel), 'utf8');
      const res = {};
      for (const [label, n, white] of [['one cat', 1, false], ['six cats, white', 6, true]]) {
        const ts = [];
        for (let k = 0; k < 7; k++) {
          const page = await browser.newPage({ viewport: { width: 1000, height: 800 } });
          await page.setContent('<!doctype html><body></body>');
          ts.push(await run(page, svg, n, white));
          await page.close();
        }
        ts.sort((a, b) => a - b);
        res[label] = ts[3].toFixed(0) + ' ms';
      }
      console.log(eng.padEnd(9), name.padEnd(15), JSON.stringify(res));
    }
    await browser.close();
  }
})();
