'use strict';

const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const zlib = require('node:zlib');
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
const MAX_LEAD_BYTES = 32 * 1024;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 10;
const leadRateMap = new Map();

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
  '.xml': 'application/xml; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8'
};

const COMPRESSIBLE_EXTS = new Set(['.html', '.css', '.js', '.svg', '.txt', '.xml', '.webmanifest']);
const CACHE_DAY_EXTS = new Set(['.png', '.jpg', '.jpeg', '.webp', '.ico', '.woff2']);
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

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff'
  });
  res.end(JSON.stringify(payload));
}

function sendNotFound(req, res) {
  const notFoundPath = path.join(ROOT, '404.html');
  fs.stat(notFoundPath, (err, stat) => {
    if (err || !stat.isFile()) {
      sendText(res, 404, 'Not found');
      return;
    }
    serveFile(req, res, notFoundPath, '.html', stat, 404);
  });
}

function getClientIp(req) {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.trim()) {
    return fwd.split(',')[0].trim();
  }
  return (req.socket && req.socket.remoteAddress) || 'unknown';
}

function isRateLimited(ip) {
  const now = Date.now();
  const timestamps = (leadRateMap.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    leadRateMap.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  leadRateMap.set(ip, timestamps);
  if (leadRateMap.size > 500) {
    for (const [k, list] of leadRateMap.entries()) {
      if (!list.some((ts) => now - ts < RATE_WINDOW_MS)) {
        leadRateMap.delete(k);
      }
    }
  }
  return false;
}

function clampStr(value, maxLen) {
  return String(value || '').trim().slice(0, maxLen);
}

function sanitizeUtm(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const keys = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'yclid', 'gclid', 'landing', 'referrer'];
  const out = {};
  let hasAny = false;
  for (const k of keys) {
    const val = clampStr(raw[k], 160);
    if (val) {
      out[k] = val;
      hasAny = true;
    }
  }
  return hasAny ? out : null;
}

function serveFile(req, res, filePath, ext, stat, statusCode = 200) {
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  const cacheControl = statusCode === 404
    ? 'no-store'
    : CACHE_DAY_EXTS.has(ext)
      ? 'public, max-age=86400'
      : 'no-cache';

  const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  if (statusCode === 200 && req.headers['if-none-match'] === etag) {
    res.writeHead(304, {
      ETag: etag,
      'Cache-Control': cacheControl
    });
    res.end();
    return;
  }

  const acceptEncoding = String(req.headers['accept-encoding'] || '');
  const useGzip = COMPRESSIBLE_EXTS.has(ext) && stat.size > 512 && /\bgzip\b/i.test(acceptEncoding);

  const headers = {
    'Content-Type': contentType,
    'Cache-Control': cacheControl,
    ETag: etag,
    Vary: 'Accept-Encoding',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'X-Frame-Options': 'SAMEORIGIN'
  };

  if (useGzip) {
    headers['Content-Encoding'] = 'gzip';
  }

  res.writeHead(statusCode, headers);

  if (req.method === 'HEAD') {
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

  if (useGzip) {
    const gz = zlib.createGzip({ level: 6 });
    gz.on('error', () => res.destroy());
    stream.pipe(gz).pipe(res);
  } else {
    stream.pipe(res);
  }
}

function handleWebLead(req, res) {
  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    sendJson(res, 429, {
      ok: false,
      error: 'Слишком много отправок подряд. Подождите пару минут или напишите напрямую в @TokDombot.'
    });
    return;
  }

  const chunks = [];
  let totalBytes = 0;
  let aborted = false;

  req.on('data', (chunk) => {
    if (aborted) return;
    totalBytes += chunk.length;
    if (totalBytes > MAX_LEAD_BYTES) {
      aborted = true;
      sendJson(res, 413, { ok: false, error: 'Слишком большой запрос. Сократите комментарий.' });
      req.destroy();
      return;
    }
    chunks.push(chunk);
  });

  req.on('end', async () => {
    if (aborted) return;

    let body;
    try {
      body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
    } catch {
      sendJson(res, 400, { ok: false, error: 'Некорректный формат данных.' });
      return;
    }

    if (!body || typeof body !== 'object') {
      sendJson(res, 400, { ok: false, error: 'Пустой запрос.' });
      return;
    }

    if (clampStr(body.website, 100)) {
      sendJson(res, 200, { ok: true, leadId: 'TD-000000' });
      return;
    }

    const telegram = clampStr(body.telegram, 64);
    const phone = clampStr(body.phone, 32);
    const name = clampStr(body.name, 80);
    const comment = clampStr(body.comment, 1000);
    const service = clampStr(body.service, 40) || 'calc';
    const objectLabel = clampStr(body.objectLabel, 80);
    const serviceLabel = clampStr(body.serviceLabel, 120);
    const utm = sanitizeUtm(body.utm);

    if (!telegram && !phone) {
      sendJson(res, 400, {
        ok: false,
        error: 'Укажите Telegram (@username) или номер телефона, чтобы мастер мог вам ответить.'
      });
      return;
    }

    if (phone && (phone.match(/\d/g) || []).length < 7) {
      sendJson(res, 400, {
        ok: false,
        error: 'Проверьте номер телефона — в нём должно быть минимум 7 цифр (или оставьте поле пустым и укажите Telegram).'
      });
      return;
    }

    const answers = Array.isArray(body.answers)
      ? body.answers
          .slice(0, 6)
          .map((item) => ({
            q: clampStr(item && item.q, 80),
            a: clampStr(item && item.a, 120)
          }))
          .filter((item) => item.q && item.a)
      : [];

    if (!bot) {
      sendJson(res, 503, {
        ok: false,
        error: 'Приём заявок с сайта пока не подключён к боту. Нажмите «Открыть @TokDombot» рядом.'
      });
      return;
    }

    try {
      const result = await bot.sendWebLead({
        service,
        objectLabel,
        serviceLabel,
        answers,
        name,
        telegram,
        phone,
        comment,
        utm
      });
      sendJson(res, 200, { ok: true, leadId: result.leadId });
    } catch (err) {
      console.error('[api:lead]', err && err.message ? err.message : String(err));
      sendJson(res, 502, {
        ok: false,
        error: 'Не удалось доставить заявку в Telegram. Попробуйте ещё раз или перейдите напрямую в @TokDombot.'
      });
    }
  });

  req.on('error', () => {
    if (!aborted && !res.headersSent) {
      sendJson(res, 400, { ok: false, error: 'Ошибка чтения запроса.' });
    }
  });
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
  let urlObj;
  let pathname;
  try {
    urlObj = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
    pathname = decodeURIComponent(urlObj.pathname);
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

  if (req.method === 'POST' && pathname === '/api/lead') {
    handleWebLead(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.setHeader('Allow', 'GET, HEAD');
    sendText(res, 405, 'Method Not Allowed');
    return;
  }

  // Canonical redirect /index.html -> /
  if (pathname === '/index.html') {
    res.writeHead(301, { Location: `/${urlObj.search}` });
    res.end();
    return;
  }

  const normalized = path.normalize(pathname === '/' ? 'index.html' : pathname).replace(/^[/\\]+/, '');
  const segments = normalized.split(/[/\\]/).filter(Boolean);

  if (
    segments.some((seg) => seg.startsWith('.') || seg === '..') ||
    (segments.length > 0 && DENIED_DIRS.has(segments[0].toLowerCase()))
  ) {
    sendNotFound(req, res);
    return;
  }

  const fullPath = path.resolve(ROOT, normalized);
  if (fullPath !== ROOT && !fullPath.startsWith(ROOT + path.sep)) {
    sendNotFound(req, res);
    return;
  }

  fs.stat(fullPath, (err, stat) => {
    if (!err && stat.isDirectory()) {
      // Canonical trailing slash redirect for SEO directories (e.g. /novostroyka -> /novostroyka/)
      if (!pathname.endsWith('/')) {
        res.writeHead(301, { Location: `${pathname}/${urlObj.search}` });
        res.end();
        return;
      }
      const dirIndex = path.join(fullPath, 'index.html');
      fs.stat(dirIndex, (iErr, iStat) => {
        if (iErr || !iStat.isFile()) {
          sendNotFound(req, res);
          return;
        }
        serveFile(req, res, dirIndex, '.html', iStat, 200);
      });
      return;
    }

    if (err || !stat.isFile()) {
      sendNotFound(req, res);
      return;
    }

    const baseName = path.basename(fullPath).toLowerCase();
    const ext = path.extname(baseName);

    if (DENIED_FILES.has(baseName) || !Object.prototype.hasOwnProperty.call(MIME_TYPES, ext)) {
      sendNotFound(req, res);
      return;
    }

    serveFile(req, res, fullPath, ext, stat, 200);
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
