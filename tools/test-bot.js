'use strict';

const assert = require('node:assert');
const path = require('node:path');
const { createBot } = require('../bot');
const { clearStickerCache } = require('../bot/stickers');

function createFakeApi() {
  const calls = [];
  let msgSeq = 100;

  return {
    calls,
    async call(method, params = {}) {
      calls.push({ method, params });
      if (method === 'sendMessage' || method === 'copyMessage') {
        msgSeq += 1;
        return { message_id: msgSeq };
      }
      return true;
    },
    async sendStickerFile(chatId, filePath) {
      const name = path.basename(filePath, '.tgs');
      calls.push({ method: 'sendStickerFile', params: { chat_id: chatId, name } });
      return { sticker: { file_id: `FILE_ID_${name.toUpperCase()}` } };
    }
  };
}

function makeMessageUpdate(chatId, text, extra = {}) {
  return {
    update_id: Math.floor(Math.random() * 1e6),
    message: {
      message_id: extra.message_id || 501,
      chat: { id: chatId, type: extra.chatType || 'private' },
      from: {
        id: chatId,
        first_name: 'Алексей',
        last_name: 'Иванов',
        username: 'alex_minsk'
      },
      text,
      ...extra
    }
  };
}

function makeCallbackUpdate(chatId, data, messageId = 101) {
  return {
    update_id: Math.floor(Math.random() * 1e6),
    callback_query: {
      id: 'cb_' + Math.random().toString(36).slice(2, 8),
      from: {
        id: chatId,
        first_name: 'Алексей',
        last_name: 'Иванов',
        username: 'alex_minsk'
      },
      message: {
        message_id: messageId,
        chat: { id: chatId, type: 'private' }
      },
      data
    }
  };
}

async function run() {
  clearStickerCache();
  const api = createFakeApi();
  const bot = createBot({ token: 'fake', adminChatId: '999', api });

  // Scenario 1: /start novostroyka -> 3 answers -> contact phone -> comment -> photo -> submit
  const user1 = 1001;
  await bot.handleUpdate(makeMessageUpdate(user1, '/start novostroyka'));
  await bot.handleUpdate(makeCallbackUpdate(user1, 'a:0:0'));
  await bot.handleUpdate(makeCallbackUpdate(user1, 'a:1:1'));
  await bot.handleUpdate(makeCallbackUpdate(user1, 'a:2:0'));
  await bot.handleUpdate(makeMessageUpdate(user1, '', {
    contact: { phone_number: '+375291112233' }
  }));
  await bot.handleUpdate(makeMessageUpdate(user1, 'Есть дизайн-проект кухни'));
  await bot.handleUpdate(makeMessageUpdate(user1, '', {
    message_id: 777,
    photo: [{ file_id: 'ph1' }]
  }));
  await bot.handleUpdate(makeCallbackUpdate(user1, 'submit'));

  const userMessages1 = api.calls.filter((c) => c.method === 'sendMessage' && c.params.chat_id === user1);
  const userStickers1 = api.calls.filter(
    (c) => (c.method === 'sendStickerFile' || c.method === 'sendSticker') && c.params.chat_id === user1
  );
  const adminMessages1 = api.calls.filter((c) => c.method === 'sendMessage' && c.params.chat_id === '999');
  const adminCopies1 = api.calls.filter((c) => c.method === 'copyMessage' && c.params.chat_id === '999');

  assert(
    userStickers1.some((c) => c.params.name === 'hello' || c.params.sticker === 'FILE_ID_HELLO'),
    'User should receive hello sticker'
  );
  assert(
    userStickers1.some((c) => c.params.name === 'done' || c.params.sticker === 'FILE_ID_DONE'),
    'User should receive done sticker'
  );
  assert(
    userMessages1.some((c) => c.params.text.includes('принята')),
    'User should receive confirmation containing "принята"'
  );
  assert(adminMessages1.length === 1, 'Admin should receive 1 summary message');
  const adminText1 = adminMessages1[0].params.text;
  assert(adminText1.includes('Новая заявка'), 'Admin summary should contain "Новая заявка"');
  assert(adminText1.includes('Новостройка под ключ'), 'Admin summary should contain service name');
  assert(adminText1.includes('Новостройка, без отделки'), 'Admin summary should contain Q1 answer');
  assert(adminText1.includes('50–80 м²'), 'Admin summary should contain Q2 answer');
  assert(adminText1.includes('Минск'), 'Admin summary should contain Q3 answer');
  assert(adminText1.includes('+375291112233'), 'Admin summary should contain optional phone');
  assert(adminText1.includes('Есть дизайн-проект кухни'), 'Admin summary should contain comment');
  assert(adminCopies1.length === 1 && adminCopies1[0].params.message_id === 777, 'Admin should receive copyMessage for photo');

  // Scenario 2: /start avariynyi -> skip phone -> alert sticker & СРОЧНО
  api.calls.length = 0;
  const user2 = 2002;
  await bot.handleUpdate(makeMessageUpdate(user2, '/start avariynyi'));
  await bot.handleUpdate(makeCallbackUpdate(user2, 'a:0:2'));
  await bot.handleUpdate(makeCallbackUpdate(user2, 'a:1:0'));
  await bot.handleUpdate(makeCallbackUpdate(user2, 'a:2:0'));
  await bot.handleUpdate(makeMessageUpdate(user2, 'Пропустить'));
  await bot.handleUpdate(makeCallbackUpdate(user2, 'submit'));

  const userStickers2 = api.calls.filter(
    (c) => (c.method === 'sendStickerFile' || c.method === 'sendSticker') && c.params.chat_id === user2
  );
  const adminMessages2 = api.calls.filter((c) => c.method === 'sendMessage' && c.params.chat_id === '999');

  assert(
    userStickers2.some((c) => c.params.name === 'alert' || c.params.sticker === 'FILE_ID_ALERT'),
    'User should receive alert sticker'
  );
  assert(adminMessages2.length === 1 && adminMessages2[0].params.text.includes('СРОЧНО'), 'Admin summary should contain "СРОЧНО"');
  assert(adminMessages2[0].params.text.includes('Телефон: не указан'), 'Skipped phone should show "не указан"');

  // Scenario 3: /id command (private and group)
  api.calls.length = 0;
  await bot.handleUpdate(makeMessageUpdate(3003, '/id'));
  await bot.handleUpdate(makeMessageUpdate(-100999888, '/id', { chatType: 'supergroup' }));
  const idReplies = api.calls.filter((c) => c.method === 'sendMessage');
  assert(idReplies[0].params.text.includes('3003'), '/id reply should contain private chat id');
  assert(idReplies[1].params.text.includes('-100999888'), '/id reply should contain group chat id');

  // Scenario 4: Web constructor lead (sendWebLead)
  api.calls.length = 0;
  const webRes = await bot.sendWebLead({
    service: 'led',
    objectLabel: 'Точечно',
    serviceLabel: 'Контурная LED-подсветка',
    answers: [
      { q: 'Ориентировочный объём', a: '4–10 точек' },
      { q: 'Где находится объект?', a: 'Минск' }
    ],
    name: 'Мария <тест>',
    telegram: '@maria_minsk',
    phone: '+375 29 555-44-33',
    comment: 'Кухонный фартук 4 метра',
    utm: {
      utm_source: 'yandex',
      utm_campaign: 'minsk_led',
      utm_term: 'led подсветка минск',
      landing: '/novostroyka/'
    }
  });
  assert(webRes.leadId && webRes.leadId.startsWith('TD-'), 'Web lead should return TD- id');
  const webAdminMsg = api.calls.find((c) => c.method === 'sendMessage' && c.params.chat_id === '999');
  assert(webAdminMsg, 'Web lead should send admin message');
  assert(webAdminMsg.params.text.includes('Новая заявка с сайта'), 'Should label web lead');
  assert(webAdminMsg.params.text.includes('@maria_minsk'), 'Should include Telegram handle');
  assert(webAdminMsg.params.text.includes('+375 29 555-44-33'), 'Should include optional phone');
  assert(webAdminMsg.params.text.includes('Мария &lt;тест&gt;'), 'Should escape HTML');
  assert(webAdminMsg.params.text.includes('utm_source=yandex'), 'Should include UTM source');
  assert(webAdminMsg.params.text.includes('/novostroyka/'), 'Should include landing path');
  assert(webAdminMsg.params.text.includes('конструктор на сайте'), 'Should note source');

  console.log('All bot & web-lead flow tests passed (4/4 scenarios).');
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
