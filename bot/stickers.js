'use strict';

const fs = require('node:fs');
const path = require('node:path');

const STICKERS_DIR = path.join(__dirname, 'stickers');
const fileIdCache = new Map();

async function sendSticker(api, chatId, name) {
  try {
    const cached = fileIdCache.get(name);
    if (cached) {
      try {
        await api.call('sendSticker', { chat_id: chatId, sticker: cached });
        return;
      } catch {
        fileIdCache.delete(name);
      }
    }

    const filePath = path.join(STICKERS_DIR, `${name}.tgs`);
    if (!fs.existsSync(filePath)) return;

    const result = await api.sendStickerFile(chatId, filePath);
    if (result && result.sticker && result.sticker.file_id) {
      fileIdCache.set(name, result.sticker.file_id);
    }
  } catch (err) {
    console.error(`[sticker:${name}]`, err && err.message ? err.message : String(err));
  }
}

function clearStickerCache() {
  fileIdCache.clear();
}

module.exports = { sendSticker, clearStickerCache };
