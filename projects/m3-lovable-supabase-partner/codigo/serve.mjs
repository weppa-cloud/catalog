// Sirve dist/ sin filtrar por Host: el dominio público ya lo acota la ruta de Weppa.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize, sep } from 'node:path';

const root = join(import.meta.dirname, 'dist');
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png',
  '.ico': 'image/x-icon', '.woff2': 'font/woff2',
};

createServer(async (req, res) => {
  let file;
  try {
    file = join(root, normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)));
  } catch {
    return res.writeHead(400).end();
  }
  if (file !== root && !file.startsWith(root + sep)) return res.writeHead(404).end();
  let body = await readFile(file).catch(() => null);
  if (!body && !extname(file)) body = await readFile((file = join(root, 'index.html'))).catch(() => null);
  if (!body) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' }).end(body);
}).listen(Number(process.env.PORT ?? 8080), '0.0.0.0');
