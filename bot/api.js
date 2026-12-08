'use strict';

const fs = require('node:fs');

function createApi(token) {
  const baseUrl = `https://api.telegram.org/bot${token}`;

  async function call(method, params = {}) {
    const res = await fetch(`${baseUrl}/${method}`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(params)
    });

    let data;
    try {
      data = await res.json();
    } catch {
      throw new Error(`Telegram API ${method}: HTTP ${res.status}`);
    }

    if (!res.ok || !data || !data.ok) {
      const desc = (data && data.description) ? data.description : `HTTP ${res.status}`;
      throw new Error(`Telegram API ${method}: ${desc}`);
    }

    return data.result;
  }

  async function sendStickerFile(chatId, filePath) {
    const buffer = fs.readFileSync(filePath);
    const form = new FormData();
    form.append('chat_id', String(chatId));
    form.append('sticker', new Blob([buffer], { type: 'application/x-tgsticker' }), 'sticker.tgs');

    const res = await fetch(`${baseUrl}/sendSticker`, {
      method: 'POST',
      body: form
    });

    let data;
    try {
      data = await res.json();
    } catch {
      throw new Error(`Telegram API sendSticker: HTTP ${res.status}`);
    }

    if (!res.ok || !data || !data.ok) {
      const desc = (data && data.description) ? data.description : `HTTP ${res.status}`;
      throw new Error(`Telegram API sendSticker: ${desc}`);
    }

    return data.result;
  }

  return { call, sendStickerFile };
}

module.exports = { createApi };
