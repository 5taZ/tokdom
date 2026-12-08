'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { createBot } = require('./bot');

const PORT = Number(process.env.PORT) || 10000;
const HOST = '0.0.0.0';
const ROOT = path.resolve(__dirname);

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN || '';
const ADMIN_CHAT_ID = process.env.ADMIN_CHAT_ID || '';
const PUBLIC_URL = process.env.PUBLIC_URL || process.env.RENDER_EXTERNAL_URL || '';
const WEBHOOK_SECRET = process.env.TELEGRAM_WEBHOOK_SECRET || (
  BOT_TOKEN
    ? crypto.createHash('sha256').update(BOT_TOKEN).digest('hex').slice(0, 48)
    : ''
);

const MAX_WEBHOOK_BYTES = 1024 * 1024;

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
const DENIED_DIRS = new Set(['bot', 'tools', 'node_modules']);

const bot = BOT_TOKEN ? createBot({ token: BOT_TOKEN, adminChatId: ADMIN_CHAT_ID }) : null;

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

function handleWebhook(req, res) {
  if (!bot) {
    sendText(res, 404, 'Not found');
    return;
  }

  const headerSecret = req.headers['x-telegram-bot-api-secret-token'];
  if (typeof headerSecret !== 'string' || headerSecret !== WEBHOOK_SECRET) {
    sendText(res, 401, 'Unauthorized');
    return;
  }

  const chunks = [];
  let totalBytes = 0;
  let aborted = false;

  req.on('data', (chunk) => {
    if (aborted) return;
    totalBytes += chunk.length;
    if (totalBytes > MAX_WEBHOOK_BYTES) {
      aborted = true;
      sendText(res, 413, 'Payload Too Large');
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', () => {
    if (aborted) return;
    const raw = Buffer.concat(chunks).toString('utf8');
    sendText(res, 200, 'ok');

    try {
      const update = JSON.parse(raw);
      bot.handleUpdate(update).catch((err) => {
        console.error('[webhook:update]', err && err.message ? err.message : String(err));
      });
    } catch (err) {
      console.error('[webhook:json]', err && err.message ? err.message : String(err));
    }
  });

  req.on('error', () => {
    if (!aborted && !res.headersSent) {
      sendText(res, 400, 'Bad Request');
    }
  });
}

const server = http.createServer((req, res) => {
  let pathname;
  try {
    const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(url.pathname);
  } catch {
    sendText(res, 400, 'Bad Request');
    return;
  }

  if (req.method === 'GET' && pathname === '/healthz') {
    sendText(res, 200, 'ok');
    return;
  }

  if (req.method === 'POST' && pathname === '/telegram/webhook') {
    handleWebhook(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  if (pathname === '/') {
    pathname = '/index.html';
  }

  const normalized = path.normalize(pathname).replace(/^[/\\]+/, '');
  const segments = normalized.split(/[/\\]/).filter(Boolean);

  if (
    segments.some((seg) => seg.startsWith('.') || seg === '..') ||
    (segments.length > 0 && DENIED_DIRS.has(segments[0].toLowerCase()))
  ) {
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
  if (bot) {
    bot.setup({ publicUrl: PUBLIC_URL, secret: WEBHOOK_SECRET }).catch((err) => {
      console.error('[bot:setup]', err && err.message ? err.message : String(err));
    });
  } else {
    console.log('TELEGRAM_BOT_TOKEN не задан — бот отключён, сайт работает');
  }
});
