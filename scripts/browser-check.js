#!/usr/bin/env node
// Load every built page in Chromium on a desktop and a phone viewport and look for problems:
// uncaught errors, console errors, failed same-origin requests and sideways scrolling on a phone.
// Third-party requests are blocked, which also proves the site works when web fonts are unavailable.
// It also clicks through every walk-through once to make sure the steps respond.
//
// Usage: node scripts/browser-check.js <publicDir> <basePath>
//   SHOTS=<dir>          save full-page screenshots
//   CHROMIUM_PATH=<bin>  use a specific Chromium binary
const http = require('http');
const fs = require('fs');
const path = require('path');
const { chromium } = require('playwright');

const [publicDir, rawBase = ''] = process.argv.slice(2);
const base = rawBase.replace(/\/$/, '');
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.ico': 'image/x-icon' };

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap(d => d.isDirectory() ? walk(path.join(dir, d.name)) : d.name.endsWith('.html') ? [path.join(dir, d.name)] : []);
}
const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  if (base && !p.startsWith(base)) { res.writeHead(404); return res.end(); }
  p = path.join(publicDir, p.slice(base.length));
  if (fs.existsSync(p) && fs.statSync(p).isDirectory()) p = path.join(p, 'index.html');
  if (!fs.existsSync(p)) { res.writeHead(404); return res.end('not found'); }
  res.writeHead(200, { 'Content-Type': TYPES[path.extname(p)] || 'application/octet-stream' });
  fs.createReadStream(p).pipe(res);
});

(async () => {
  await new Promise(r => server.listen(0, r));
  const origin = `http://127.0.0.1:${server.address().port}`;
  const browser = await chromium.launch(process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {});
  const shots = process.env.SHOTS;
  if (shots) fs.mkdirSync(shots, { recursive: true });
  const pages = walk(publicDir).filter(f => !f.endsWith('404.html')).sort();
  let problems = 0;
  for (const file of pages) {
    const rel = path.relative(publicDir, file).replace(/index\.html$/, '');
    for (const vp of [{ name: 'desktop', width: 1280, height: 900 }, { name: 'phone', width: 390, height: 844 }]) {
      const page = await browser.newPage({ viewport: { width: vp.width, height: vp.height } });
      const errs = [];
      // Keep the test hermetic and fast: third-party requests (web fonts) are blocked, so pages must work without them.
      await page.route(u => !u.href.startsWith(origin), r => r.abort());
      page.on('pageerror', e => errs.push('pageerror: ' + e.message));
      page.on('console', m => {
        if (m.type() !== 'error') return;
        const where = ((m.location && m.location()) || {}).url || '';
        if (where && !where.startsWith(origin)) return; // third-party, such as web fonts
        errs.push('console: ' + m.text());
      });
      page.on('response', r => { if (r.url().startsWith(origin) && r.status() >= 400) errs.push(`HTTP ${r.status()} ${r.url().slice(origin.length)}`); });
      await page.goto(`${origin}${base}/${rel}`, { waitUntil: 'load' }).catch(e => errs.push('goto: ' + e.message));
      await page.waitForTimeout(300);
      if (vp.name === 'phone') {
        const over = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
        if (over > 1) errs.push(`sideways scroll on phone: ${over}px too wide`);
      }
      if (vp.name === 'desktop') {
        const bad = await page.evaluate(() => {
          const out = [];
          document.querySelectorAll('.pb-run[data-pb-steps]').forEach((r, i) => {
            const next = r.querySelector('[data-pb-next]');
            if (!next) return;
            next.click();
            if (r.getAttribute('data-step') !== '1') out.push('walk-through ' + i + ' did not advance');
            if (!r.querySelector('.pb-tok')) out.push('walk-through ' + i + ' drew no artifacts');
          });
          return out;
        });
        errs.push(...bad);
      }
      if (shots) {
        await page.evaluate(async () => {
          for (let y = 0; y < document.body.scrollHeight; y += Math.round(innerHeight * 0.7)) { scrollTo(0, y); await new Promise(r => setTimeout(r, 50)); }
          scrollTo(0, 0);
        });
        await page.waitForTimeout(600);
        const name = (rel || 'home').replace(/\/$/, '').replace(/\//g, '__') + `.${vp.name}.png`;
        await page.screenshot({ path: path.join(shots, name), fullPage: true });
      }
      for (const e of errs) { console.log(`  FAIL [${vp.name}] /${rel}: ${e}`); problems++; }
      await page.close();
    }
  }
  await browser.close();
  server.close();
  console.log(`      browser: ${pages.length} page(s), ${problems} problem(s)`);
  process.exit(problems ? 1 : 0);
})().catch(e => { console.error(e); server.close(); process.exit(1); });
