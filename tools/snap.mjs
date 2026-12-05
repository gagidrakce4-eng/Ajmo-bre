// Isečak prave web stranice (npr. Wikipedija/vest) oko fraze + koordinate fraze za crveni marker.
// Upotreba: node tools/snap.mjs <url> "<fraza>" <out.png> [širina=900]
// Izlaz: out.png (2x oštrina) + out.json {w,h,marks:[{x,y,w,h}]} u pikselima slike.
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';

const [url, phrase, out, widthArg] = process.argv.slice(2);
const W = Number(widthArg || 900);
const exe = path.resolve('node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe');
const browser = await puppeteer.launch({executablePath: exe, headless: true, args: ['--no-sandbox']});
const page = await browser.newPage();
await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
await page.setViewport({width: W, height: 1400, deviceScaleFactor: 2});
await page.goto(url, {waitUntil: 'networkidle2', timeout: 60000});
const res = await page.evaluate((phrase) => {
  document.querySelectorAll('header, .vector-header-container, #mw-head, .mw-cookiewarning-container, [class*=cookie], [id*=cookie], .vector-sticky-header, sup.reference').forEach((e) => e.remove());
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  const q = phrase.toLowerCase();
  let node;
  while ((node = walker.nextNode())) {
    const i = node.textContent.toLowerCase().indexOf(q);
    if (i < 0 || !node.parentElement.offsetParent) continue;
    let block = node.parentElement;
    while (block && getComputedStyle(block).display === 'inline') block = block.parentElement;
    block.scrollIntoView({block: 'center'});
    const r = document.createRange(); r.setStart(node, i); r.setEnd(node, i + phrase.length);
    const b = block.getBoundingClientRect(); const sy = window.scrollY, sx = window.scrollX;
    return {block: {x: b.x + sx, y: b.y + sy, w: b.width, h: b.height}, marks: [...r.getClientRects()].map((c) => ({x: c.x + sx, y: c.y + sy, w: c.width, h: c.height}))};
  }
  return null;
}, phrase);
if (!res) { console.error('fraza nije nađena'); await browser.close(); process.exit(1); }
const pad = 10;
const clip = {x: Math.max(0, res.block.x - pad), y: Math.max(0, res.block.y - pad), width: Math.min(W, res.block.w + pad * 2), height: Math.min(700, res.block.h + pad * 2)};
await page.screenshot({path: out, clip, captureBeyondViewport: true});
const s = 2;
fs.writeFileSync(out.replace(/\.png$/, '.json'), JSON.stringify({w: clip.width * s, h: clip.height * s,
  marks: res.marks.map((m) => ({x: (m.x - clip.x) * s, y: (m.y - clip.y) * s, w: m.w * s, h: m.h * s}))}));
console.log('OK', out, res.marks.length, 'linija');
await browser.close();
