#!/usr/bin/env node
/**
 * Servidor estático mínimo para el MVP 1.1 (sin dependencias externas).
 *
 * La aplicación usa módulos ES (`<script type="module">`), `fetch()` para los
 * diccionarios i18n y `localStorage`. Los navegadores bloquean todo eso cuando
 * el HTML se abre con `file://`, así que es obligatorio servir la carpeta
 * `src/frontend` por HTTP.
 *
 * Uso:
 *   pnpm start                 -> http://127.0.0.1:3000
 *   PORT=8080 pnpm start       -> http://127.0.0.1:8080
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'frontend');
const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || '127.0.0.1';

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.xml': 'application/xml; charset=utf-8',
  '.yaml': 'text/yaml; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

function send(res, statusCode, message) {
  res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
  res.end(message);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    send(res, 405, 'Método no permitido');
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, `http://${req.headers.host}`).pathname);
  } catch {
    send(res, 400, 'URL no válida');
    return;
  }

  if (pathname.endsWith('/')) pathname += 'index.html';

  const filePath = path.resolve(ROOT, `.${pathname}`);

  // Evita salir de src/frontend (path traversal).
  if (filePath !== ROOT && !filePath.startsWith(ROOT + path.sep)) {
    send(res, 403, 'Acceso denegado');
    return;
  }

  fs.stat(filePath, (statError, stats) => {
    if (statError || !stats.isFile()) {
      send(res, 404, `No encontrado: ${pathname}`);
      return;
    }

    const contentType = MIME_TYPES[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
    res.writeHead(200, {
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
    });

    if (req.method === 'HEAD') {
      res.end();
      return;
    }

    fs.createReadStream(filePath).pipe(res);
  });
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`\n❌ El puerto ${PORT} ya está en uso.`);
    console.error('   Cierra el otro proceso o arranca en otro puerto:');
    console.error('   PowerShell:  $env:PORT=8080; pnpm start');
    console.error('   macOS/Linux: PORT=8080 pnpm start\n');
    process.exit(1);
  }
  throw error;
});

server.listen(PORT, HOST, () => {
  console.log('\n🛠️  IFCD0210 Open Workbench (MVP 1.1 - solo frontend)');
  console.log(`   Servidor local: http://${HOST}:${PORT}`);
  console.log('   Pulsa Ctrl+C para detenerlo.\n');
});
