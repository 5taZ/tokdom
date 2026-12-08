'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');

const PORT = Number(process.env.PORT) || 10000;
const HOST = '0.0.0.0';
const ROOT = path.resolve(__dirname);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8',
  '.xml': 'application/xml; charset=utf-8'
};

const CACHE_DAY_EXTS = new Set(['.css', '.js', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.ico', '.woff2']);
const DENIED_FILES = new Set(['server.js', 'package.json', 'package-lock.json', 'yarn.lock', 'render.yaml']);

function sendText(res, statusCode, message) {
  res.writeHead(statusCode, {
    'Content-Type': 'text/plain; charset=utf-8',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(message);
}

function serveFile(res, method, filePath, ext) {
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = ext === '.html'
    ? 'no-cache'
    : CACHE_DAY_EXTS.has(ext)
      ? 'public, max-age=86400'
      : 'no-cache';

  res.writeHead(200, {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin'
  });

  if (method === 'HEAD') {
    res.end();
    return;
  }

  const stream = fs.createReadStream(filePath);
  stream.on('error', () => {
    if (!res.headersSent) {
      sendText(res, 500, 'Internal Server Error');
    } else {
      res.destroy();
    }
  });
  stream.pipe(res);
}

const server = http.createServer((req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  let pathname;
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }

  if (pathname === '/') {
    pathname = '/index.html';
  }

  const normalized = path.normalize(pathname).replace(/^[/\\]+/, '');
  const segments = normalized.split(/[/\\]/).filter(Boolean);

  if (segments.some((seg) => seg.startsWith('.') || seg === '..')) {
    sendText(res, 404, 'Not found');
    return;
  }

  const fullPath = path.resolve(ROOT, normalized);
  if (fullPath !== ROOT && !fullPath.startsWith(ROOT + path.sep)) {
    sendText(res, 404, 'Not found');
    return;
  }

  const baseName = path.basename(fullPath).toLowerCase();
  const ext = path.extname(baseName);

  const trySpaFallback = () => {
    if (ext === '') {
      const indexPath = path.join(ROOT, 'index.html');
      fs.stat(indexPath, (err, stat) => {
        if (err || !stat.isFile()) {
          sendText(res, 404, 'Not found');
          return;
        }
        serveFile(res, req.method, indexPath, '.html');
      });
      return;
    }
    sendText(res, 404, 'Not found');
  };

  if (DENIED_FILES.has(baseName) || (ext !== '' && !Object.prototype.hasOwnProperty.call(MIME_TYPES, ext))) {
    trySpaFallback();
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (err || !stat.isFile()) {
      trySpaFallback();
      return;
    }
    serveFile(res, req.method, fullPath, ext);
  });
});

server.listen(PORT, HOST, () => {
  console.log(`tokdom server listening on http://${HOST}:${PORT}`);
});
