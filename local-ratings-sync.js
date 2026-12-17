#!/usr/bin/env node
// Local bridge for the Inazuma Teams CSV ratings sheet. It only reads the
// selected CSV and serves the game on loopback; Supabase credentials stay in
// the browser and are never handled by this process.
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');

const ROOT = __dirname;
const args = process.argv.slice(2);
let csvPath = '';
for (let i = 0; i < args.length; i++) {
  if (args[i] === '--csv') csvPath = args[++i] || '';
  else if (!csvPath && !args[i].startsWith('--')) csvPath = args[i];
}
if (!csvPath) {
  console.error('Usage: node local-ratings-sync.js --csv "C:\\path\\Inazuma_Ratings_Notepad.csv"');
  process.exit(2);
}
csvPath = path.resolve(csvPath);
if (!fs.existsSync(csvPath) || !fs.statSync(csvPath).isFile()) {
  console.error(`CSV file not found: ${csvPath}`);
  process.exit(2);
}

const publicFiles = new Set(['index.html', 'styles.css', 'enhancements.css', 'features.css', 'simulation.css', 'app.js', 'auth-config.js']);
const mimeTypes = {'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.webp':'image/webp','.gif':'image/gif','.svg':'image/svg+xml'};
function send(res, status, body, type='text/plain; charset=utf-8') {
  res.writeHead(status, {'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
  res.end(body);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET') return send(res, 405, 'Method not allowed');
  const url = new URL(req.url, 'http://127.0.0.1:8765');
  if (url.pathname === '/__ratings_sync') {
    try {
      const stat = fs.statSync(csvPath, {bigint:true});
      const content = fs.readFileSync(csvPath, 'utf8');
      const revision = `${stat.mtimeNs}-${stat.size}`;
      return send(res, 200, JSON.stringify({revision, content}), 'application/json; charset=utf-8');
    } catch (error) {
      return send(res, 503, JSON.stringify({error:'Could not read the selected CSV. Save it and retry.'}), 'application/json; charset=utf-8');
    }
  }

  let pathname;
  try { pathname = decodeURIComponent(url.pathname); } catch { return send(res, 400, 'Bad path'); }
  if (pathname === '/') pathname = '/index.html';
  const assetPath = pathname.startsWith('/assets/') ? pathname.slice(1) : '';
  const rootFile = pathname.slice(1);
  if (!assetPath && !publicFiles.has(rootFile)) return send(res, 404, 'Not found');
  const file = path.resolve(ROOT, assetPath || rootFile);
  const allowedRoot = path.resolve(ROOT, 'assets') + path.sep;
  if (assetPath && !file.startsWith(allowedRoot)) return send(res, 403, 'Forbidden');
  fs.readFile(file, (error, data) => {
    if (error) return send(res, 404, 'Not found');
    res.writeHead(200, {'Content-Type':mimeTypes[path.extname(file).toLowerCase()]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff'});
    res.end(data);
  });
});

server.listen(8765, '127.0.0.1', () => {
  console.log(`Watching ${path.basename(csvPath)} for saved edits.`);
  console.log('Open the game at http://127.0.0.1:8765 and sign in.');
  console.log('Leave this window open while you edit and save the CSV. Press Ctrl+C to stop.');
});
