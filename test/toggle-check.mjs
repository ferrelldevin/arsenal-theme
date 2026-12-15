// usage: node toggle-check.mjs <page.html> [viewerTheme=dark|light] [toggleSelector=#tog] [shotDir]
// Needs: npm i playwright @sparticuz/chromium in /tmp/pwtest (sandbox only; Playwright's own browser download is blocked there).
import { createRequire } from 'module';
const require = createRequire('/tmp/pwtest/');
const { chromium } = require('playwright');
const sparticuz = require('@sparticuz/chromium').default ?? require('@sparticuz/chromium');
import { readFileSync, mkdirSync } from 'fs';
const file = process.argv[2]; const viewerTheme = process.argv[3] || 'dark'; const SEL = process.argv[4] || '#tog'; const OUT = process.argv[5] || '/tmp/page-check-shots';
const html = readFileSync(file, 'utf8');
// Viewer stand-in: force data-theme + color-scheme on <html> and re-apply after any change (MutationObserver)
const viewerStandIn = `(() => { const t=${JSON.stringify(viewerTheme)};
  const apply=()=>{const r=document.documentElement; if(!r) return;
    if(r.getAttribute('data-theme')!==t) r.setAttribute('data-theme',t);
    if(r.style.colorScheme!==t) r.style.colorScheme=t; };
  const start=()=>{apply(); new MutationObserver(apply).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme','style']});};
  if(document.documentElement) start(); else document.addEventListener('readystatechange',start,{once:true}); })();`;
const t0 = Date.now();
const browser = await chromium.launch({ executablePath: await sparticuz.executablePath(), args: sparticuz.args, headless: true });
mkdirSync(OUT,{recursive:true}); const tLaunch = Date.now() - t0; let fails = 0;
for (const vp of [{ name: 'phone-390', width: 390, height: 844, isMobile: true, hasTouch: true }, { name: 'desktop-1280', width: 1280, height: 800 }]) {
  for (const scheme of ['light', 'dark']) {
    const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch, colorScheme: scheme, deviceScaleFactor: vp.isMobile ? 3 : 1 });
    await ctx.addInitScript(viewerStandIn);
    const page = await ctx.newPage();
    const errs = []; page.on('pageerror', e => errs.push(e.message));
    await page.route('https://artifact.test/**', r => r.fulfill({ status: 200, contentType: 'text/html; charset=utf-8', body: html }));
    await page.goto('https://artifact.test/index.html', { waitUntil: 'load' });
    const bg = () => page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    const b0 = await bg(); const btn = page.locator(SEL);
    const box = await btn.boundingBox();
    await (vp.hasTouch ? btn.tap() : btn.click()); const b1 = await bg();
    await (vp.hasTouch ? btn.tap() : btn.click()); const b2 = await bg();
    const viewerAttr = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    const ok = b0 !== b1 && b2 === b0 && errs.length === 0 && box.width >= 44 && box.height >= 44;
    if (!ok) fails++;
    console.log(`${ok ? 'PASS' : 'FAIL'} ${vp.name} os=${scheme} viewer=${viewerAttr}: ${b0} -> ${b1} -> ${b2} target=${Math.round(box.width)}x${Math.round(box.height)} errors=${errs.length}`);
    await page.screenshot({ path: `${OUT}/${viewerTheme}-viewer-${vp.name}-${scheme}.png` });
    await ctx.close();
  }
}
await browser.close();
console.log(`launch ${tLaunch} ms, total ${Date.now() - t0} ms, fails=${fails}`); process.exit(fails ? 1 : 0);
