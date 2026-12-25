const {chromium}=require('playwright');const http=require('http');const fs=require('fs');const path=require('path');const {spawn}=require('child_process');
const root=__dirname;const types={'.html':'text/html','.js':'text/javascript','.woff2':'font/woff2'};
const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,d)=>{if(e){r.writeHead(404);r.end();return;}r.writeHead(200,{'Content-Type':types[path.extname(f)]||'application/octet-stream'});r.end(d);});}).listen(8123);
(async()=>{const args=process.argv.slice(2);const mode=args[0]||'video';
 const b=await chromium.launch({args:['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});
 const p=await b.newPage({viewport:{width:720,height:1280},deviceScaleFactor:1});
 p.on('console',m=>console.log('PAGE',m.text()));p.on('pageerror',e=>console.log('ERR',e.message));
 await p.goto('http://localhost:8123/index.html');await p.waitForFunction('window.ready===true',null,{timeout:60000});
 const el=await p.$('#stage');const fps=30;
 if(mode==='stills'){for(const t of args.slice(1).map(Number)){await p.evaluate(([t,f])=>renderFrame(t,f),[t,Math.round(t*fps)]);await el.screenshot({path:`stills/s_${t}.jpg`,type:'jpeg',quality:85});}}
 else{const T=await p.evaluate('window.T');const N=Math.round(T*fps);
  const ff=spawn('ffmpeg',['-y','-loglevel','error','-f','image2pipe','-framerate',String(fps),'-c:v','mjpeg','-i','-','-c:v','libx264','-pix_fmt','yuv420p','-crf','19','-preset','medium','silent.mp4'],{stdio:['pipe','inherit','inherit']});
  const t0=Date.now();for(let f=0;f<N;f++){await p.evaluate(([t,f])=>renderFrame(t,f),[f/fps,f]);const buf=await el.screenshot({type:'jpeg',quality:92});if(!ff.stdin.write(buf))await new Promise(r=>ff.stdin.once('drain',r));if(f%150===0)console.log('frame',f,'/',N,((Date.now()-t0)/1000).toFixed(0)+'s');}
  ff.stdin.end();await new Promise(r=>ff.on('close',r));}
 await b.close();srv.close();})();
