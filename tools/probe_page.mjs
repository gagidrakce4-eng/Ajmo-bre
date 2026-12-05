import puppeteer from 'puppeteer-core'; import path from 'path'; import fs from 'fs';
const exe = path.resolve('node_modules/.remotion/chrome-headless-shell/158.0.8127.2-remotion-v3/win64/chrome-headless-shell-win64/chrome-headless-shell.exe');
const b = await puppeteer.launch({executablePath: exe, headless: true, args: ['--no-sandbox']});
const L = JSON.parse(fs.readFileSync(process.argv[2],'utf8')).filter(x=>process.argv.slice(3).includes(x.id));
for (const it of L) { const p = await b.newPage(); await p.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36');
  try { await p.goto(it.url,{waitUntil:'networkidle2',timeout:45000}); } catch(e){}
  const t = await p.evaluate(()=> document.body ? document.body.innerText.replace(/\s+/g,' ').slice(0,1400) : 'NOBODY '+document.title);
  console.log('=== '+it.id+' :: '+t+'\n'); await p.close(); }
await b.close();
