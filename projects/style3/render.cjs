// Frame-exact renderer: node render.cjs [video|stills t1 t2 ...|audio]
// video: renders 1080x1920 @30fps -> silent.mp4, synthesises music/sfx -> mixes with narration.wav -> surprise.mp4
const { chromium } = require('playwright'); const http = require('http'); const fs = require('fs'); const path = require('path'); const { spawn, execFileSync } = require('child_process');
const root = __dirname; const types = { '.html': 'text/html', '.js': 'text/javascript', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg' };
const PORT = 8150;
const srv = http.createServer((q, r) => { const f = path.join(root, decodeURIComponent(q.url.split('?')[0])); fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(PORT);
(async () => {
  const [mode = 'video', ...rest] = process.argv.slice(2);
  const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  let errs = 0; p.on('console', m => { if (m.type() === 'error' || (m.type() === 'warning' && !m.text().includes('GPU stall'))) console.log('PAGE', m.type(), m.text()); }); p.on('pageerror', e => { errs++; console.log('ERR', e.message); });
  await p.goto(`http://localhost:${PORT}/index.html?render`); await p.waitForFunction('window.ready===true', null, { timeout: 120000 });
  const grab = (t, f) => p.evaluate(([t, f]) => { renderFrame(t, f); return document.getElementById('out').toDataURL('image/jpeg', 0.93).split(',')[1]; }, [t, f]);
  const fps = 30;
  if (mode === 'dbg') { for (const t of rest.map(Number)) console.log(t, JSON.stringify(await p.evaluate(t => { renderFrame(t, Math.round(t * 30)); return DBG(); }, t))); }
  if (mode === 'stills') { fs.mkdirSync(path.join(root, 'stills'), { recursive: true }); for (const t of rest.map(Number)) { const d = await grab(t, Math.round(t * fps)); fs.writeFileSync(path.join(root, `stills/s_${t}.jpg`), Buffer.from(d, 'base64')); } }
  if (mode === 'audio' || mode === 'video') { const st = await p.evaluate('exportStems()'); fs.writeFileSync(path.join(root, 'music.wav'), Buffer.from(st.music, 'base64')); fs.writeFileSync(path.join(root, 'sfx.wav'), Buffer.from(st.sfx, 'base64')); console.log('stems written'); }
  if (mode === 'video') {
    const T = await p.evaluate('window.T'); const N = Math.round(T * fps); const from = +(rest[0] || 0);
    const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', 'silent.mp4'], { cwd: root, stdio: ['pipe', 'inherit', 'inherit'] });
    const t0 = Date.now();
    for (let f = from; f < N; f++) { const buf = Buffer.from(await grab(f / fps, f), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); if (f % 150 === 0) console.log('frame', f, '/', N, ((Date.now() - t0) / 1000).toFixed(0) + 's'); }
    ff.stdin.end(); await new Promise(r => ff.on('close', r));
  }
  if (mode === 'seg') { const [f0, f1] = rest.map(Number); const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', 'seg.mp4'], { cwd: root, stdio: ['pipe', 'inherit', 'inherit'] });
    for (let f = f0; f < f1; f++) { const buf = Buffer.from(await grab(f / fps, f), 'base64'); if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r)); } ff.stdin.end(); await new Promise(r => ff.on('close', r)); console.log('seg done'); }
  await b.close(); srv.close();
  if (mode === 'video') {
    const fc = '[0]aresample=44100,asplit=2[v][sc];[1]volume=0.55[m];[m][sc]sidechaincompress=threshold=0.03:ratio=5:attack=20:release=300[md];[2]volume=1.3[s];[v][md][s]amix=inputs=3:normalize=0:duration=longest,alimiter=limit=0.95,loudnorm=I=-14:TP=-1.5:LRA=11';
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'narration.wav', '-i', 'music.wav', '-i', 'sfx.wav', '-filter_complex', fc, '-ar', '44100', '-ac', '2', 'mix.wav'], { cwd: root, stdio: 'inherit' });
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', 'silent.mp4', '-i', 'mix.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', 'surprise.mp4'], { cwd: root, stdio: 'inherit' });
    console.log('done: surprise.mp4');
  }
  if (errs) process.exitCode = 1;
})();
