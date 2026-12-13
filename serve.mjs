import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), 'dist');
const port = Number(process.env.PORT || 4782);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.woff2':'font/woff2','.png':'image/png','.ico':'image/x-icon'};
http.createServer((req,res)=>{ let p = decodeURIComponent((req.url||'/').split('?')[0]); let f = path.join(root, p);
  if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) f = path.join(root,'index.html');
  const ext = path.extname(f); res.writeHead(200, {'Content-Type': types[ext]||'application/octet-stream', 'Cache-Control': ext==='.html'?'no-cache':'public, max-age=31536000, immutable'});
  if (req.method==='HEAD') return res.end(); fs.createReadStream(f).pipe(res);
}).listen(port, '0.0.0.0', ()=>console.log('serving', root, 'on', port));
