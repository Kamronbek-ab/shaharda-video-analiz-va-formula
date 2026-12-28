const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path');
const root = __dirname; const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2' };
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(8126);
(async () => { const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); const p = await b.newPage();
  p.on('pageerror', e => console.log('ERR', e.message)); p.on('console', m => { if (m.type() === 'error') console.log('PAGE', m.text()); });
  await p.goto('http://localhost:8126/brand.html'); await p.waitForFunction('window.ready===true', null, { timeout: 120000 });
  const out = process.argv[2]; fs.mkdirSync(out, { recursive: true });
  for (const [fn, name] of [['banner', 'huss_huss_banner.png'], ['avatarPic', 'huss_huss_profile.png']]) { const d = await p.evaluate(fn + '()'); fs.writeFileSync(path.join(out, name), Buffer.from(d.split(',')[1], 'base64')); console.log('wrote', name); }
  await b.close(); srv.close(); })();
