// Više isečaka pravih web stranica odjednom (jedan browser). Upotreba: node tools/snap_batch.mjs lista.json outdir
// lista: [{id, url, phrase, width?}] -> outdir/<id>.png + outdir/snaps.json {id:{w,h,marks,url}}
import puppeteer from 'puppeteer-core';
import fs from 'fs';
import path from 'path';
const [listF, outDir] = process.argv.slice(2);
const list = JSON.parse(fs.readFileSync(listF, 'utf8'));
const exe = path.resolve('node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe');
const browser = await puppeteer.launch({executablePath: exe, headless: true, args: ['--no-sandbox']});
const idxF = path.join(outDir, 'snaps.json');
const idx = fs.existsSync(idxF) ? JSON.parse(fs.readFileSync(idxF, 'utf8')) : {};
const byUrl = {};
for (const it of list) if (!idx[it.id]) (byUrl[it.url + '|' + (it.width || 760)] ||= []).push(it);
for (const key of Object.keys(byUrl)) {
  const [url, W] = [key.split('|')[0], Number(key.split('|')[1])];
  const page = await browser.newPage();
  await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
  await page.setViewport({width: W, height: 1400, deviceScaleFactor: 2});
  try { await page.goto(url, {waitUntil: 'networkidle2', timeout: 60000}); } catch (e) { console.log('LOAD?', url, e.message); }
  await page.evaluate(() => document.querySelectorAll('header, .vector-header-container, #mw-head, .mw-cookiewarning-container, [class*=cookie], [id*=cookie], [class*=consent], [id*=consent], .vector-sticky-header, sup.reference, sup.noprint, [class*=banner], [class*=Banner], [class*=popup], [class*=modal], [class*=newsletter]').forEach((e) => e.remove()));
  // iskačući prozori/zatamnjenja (npr. CNBC ponuda): ukloni fiksne slojeve i vrati skrol/filter
  await page.evaluate(() => { for (const e of document.querySelectorAll('body *')) { const s = getComputedStyle(e); if ((s.position === 'fixed' || s.position === 'sticky') && e.offsetHeight > 40) e.remove(); } for (const e of [document.documentElement, document.body]) { e.style.overflow = 'visible'; e.style.filter = 'none'; } });
  for (const it of byUrl[key]) {
    console.log('..', it.id, new Date().toISOString().slice(11,19));
    let res; try { res = await page.evaluate((phrase) => {
      const q = phrase.toLowerCase();
      if (!window.__blocks) {
        // jednom po stranici: blokovi sa svojim tekstom (keš)
        const set = new Set(); const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let n;
        const disp = new Map(); const isInline = (e) => { if (!disp.has(e)) disp.set(e, getComputedStyle(e).display === 'inline'); return disp.get(e); };
        while ((n = walker.nextNode())) { if (!n.textContent.trim()) continue; let b = n.parentElement; while (b && isInline(b)) b = b.parentElement; if (b) set.add(b); }
        window.__blocks = [...set].filter((b) => b.textContent.length < 6000).map((b) => [b, b.textContent.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ')]);
      }
      const cands = window.__blocks.filter(([b, t]) => t.includes(q)).sort((x, y) => x[1].length - y[1].length);
      for (const [b] of cands.slice(0, 1)) {
        const tw = document.createTreeWalker(b, NodeFilter.SHOW_TEXT); const nodes = []; let t = ''; let x;
        while ((x = tw.nextNode())) { nodes.push([x, t.length]); t += x.textContent; }
        const i = t.toLowerCase().replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/ /g, ' ').indexOf(q);
        if (i < 0) continue;
        // najmanji blok koji sadrži frazu (preskoči roditelje ako dete ima frazu)
        const loc = (pos) => { for (let k = nodes.length - 1; k >= 0; k--) if (nodes[k][1] <= pos) return [nodes[k][0], pos - nodes[k][1]]; };
        const [sn, so] = loc(i), [en, eo] = loc(i + q.length);
        b.scrollIntoView({block: 'center'});
        const r = document.createRange(); r.setStart(sn, so); r.setEnd(en, Math.min(eo, en.textContent.length));
        const bb = b.getBoundingClientRect(); const sy = 0, sx = 0; // koordinate u vidnom polju (snimak samo ekrana = brzo)
        return {block: {x: bb.x + sx, y: bb.y + sy, w: bb.width, h: bb.height},
          marks: [...r.getClientRects()].filter((c) => c.width > 2).map((c) => ({x: c.x + sx, y: c.y + sy, w: c.width, h: c.height}))};
      }
      return null;
    }, it.phrase); } catch (e) { console.log('ERR', it.id, e.message.slice(0, 80)); continue; }
    if (!res || !res.marks.length) { console.log('NEMA', it.id, it.phrase); continue; }
    // spoji pravougaonike u istoj liniji
    const lines = [];
    for (const m of res.marks) { const l = lines.find((q) => Math.abs(q.y - m.y) < m.h * 0.5); if (l) { const x2 = Math.max(l.x + l.w, m.x + m.w); l.x = Math.min(l.x, m.x); l.w = x2 - l.x; l.h = Math.max(l.h, m.h); } else lines.push({...m}); }
    const top = Math.min(...lines.map((m) => m.y)), bot = Math.max(...lines.map((m) => m.y + m.h));
    const pad = 12, ctx = 100;
    const y0 = Math.max(res.block.y - pad, top - ctx), y1 = Math.min(res.block.y + res.block.h + pad, bot + ctx);
    const clip = {x: Math.max(0, res.block.x - pad), y: y0, width: Math.min(W, res.block.w + pad * 2), height: y1 - y0};
    clip.y = Math.max(0, clip.y); clip.height = Math.min(1400 - clip.y, clip.height);
    if (clip.height < 20 || clip.width < 50) { console.log('LOS KADAR', it.id); continue; }
    // snimak samo vidnog polja (brzo), isečak radi crop_snaps.py; koordinate su u vidnom polju
    await page.screenshot({path: path.join(outDir, it.id + '_full.png')});
    idx[it.id] = {full: it.id + '_full.png', clip: {x: clip.x * 2, y: clip.y * 2, w: clip.width * 2, h: Math.round(clip.height * 2)}, w: clip.width * 2, h: Math.round(clip.height * 2), url, marks: lines.map((m) => ({x: (m.x - clip.x) * 2, y: (m.y - clip.y) * 2, w: m.w * 2, h: m.h * 2}))};
    console.log('OK', it.id, lines.length, new Date().toISOString().slice(11,19));
    fs.writeFileSync(idxF, JSON.stringify(idx, null, 1));
  }
  await page.close();
}
await browser.close();
