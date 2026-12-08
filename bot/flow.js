'use strict';

const { sendSticker } = require('./stickers');

const SERVICES = {
  calc: 'Расчёт и консультация',
  novostroyka: 'Новостройка под ключ',
  vtorichka: 'Замена проводки во вторичке',
  dom: 'Дом / коттедж / таунхаус',
  shchit: 'Сборка и модернизация щита',
  rozetki: 'Перенос и добавление розеток',
  led: 'Контурная LED-подсветка',
  tehnika: 'Подключение мощной техники',
  svet: 'Установка освещения',
  shtroblenie: 'Штробление без пыли',
  avariynyi: 'Аварийный выезд и ремонт'
};

const SERVICE_PICK_KEYS = [
  'novostroyka',
  'vtorichka',
  'dom',
  'shchit',
  'rozetki',
  'led',
  'tehnika',
  'svet',
  'shtroblenie',
  'avariynyi'
];

const LOCATION_QUESTION = {
  text: 'Где находится объект?',
  options: ['Минск', 'Минский район / область']
};

const QUESTION_GROUPS = {
  complex: [
    {
      text: 'Какой объект?',
      options: ['Новостройка, без отделки', 'Вторичное жильё', 'Дом / коттедж / таунхаус', 'Другое']
    },
    {
      text: 'Площадь объекта?',
      options: ['до 50 м²', '50–80 м²', '80–120 м²', 'больше 120 м²']
    },
    LOCATION_QUESTION
  ],
  shchit: [
    {
      text: 'Что со щитом?',
      options: ['Собрать новый', 'Перебрать существующий', 'Добавить реле / УЗО', 'Нужна консультация']
    },
    {
      text: 'Где щит?',
      options: ['Квартира', 'Дом / коттедж', 'Другое']
    },
    LOCATION_QUESTION
  ],
  point: [
    {
      text: 'Какой объект?',
      options: ['Квартира', 'Дом / коттедж', 'Офис / помещение']
    },
    {
      text: 'Объём работ?',
      options: ['1–3 точки', '4–10 точек', 'больше 10', 'Не знаю, нужен замер']
    },
    LOCATION_QUESTION
  ],
  avariynyi: [
    {
      text: 'Что случилось?',
      options: ['Выбивает автомат / УЗО', 'Нет света в части помещения', 'Искрит или пахнет гарью', 'Другое']
    },
    {
      text: 'Насколько срочно?',
      options: ['Нужно сегодня', 'В ближайшие дни']
    },
    LOCATION_QUESTION
  ]
};

const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

function esc(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function getQuestionsForService(service) {
  if (service === 'shchit') return QUESTION_GROUPS.shchit;
  if (service === 'avariynyi') return QUESTION_GROUPS.avariynyi;
  if (['rozetki', 'led', 'tehnika', 'svet', 'shtroblenie'].includes(service)) {
    return QUESTION_GROUPS.point;
  }
  return QUESTION_GROUPS.complex;
}

function buildInlineKeyboard(options, prefix) {
  const rows = [];
  for (let i = 0; i < options.length; i += 2) {
    const row = [{ text: options[i], callback_data: `${prefix}:${i}` }];
    if (options[i + 1]) {
      row.push({ text: options[i + 1], callback_data: `${prefix}:${i + 1}` });
    }
    rows.push(row);
  }
  return { inline_keyboard: rows };
}

function buildServiceChoiceKeyboard() {
  const rows = [];
  for (let i = 0; i < SERVICE_PICK_KEYS.length; i += 2) {
    const k1 = SERVICE_PICK_KEYS[i];
    const k2 = SERVICE_PICK_KEYS[i + 1];
    const row = [{ text: SERVICES[k1], callback_data: `svc:${k1}` }];
    if (k2) {
      row.push({ text: SERVICES[k2], callback_data: `svc:${k2}` });
    }
    rows.push(row);
  }
  rows.push([{ text: 'Пока не знаю, нужна консультация', callback_data: 'svc:calc' }]);
  return { inline_keyboard: rows };
}

function formatMinskTime(date = new Date()) {
  try {
    return new Intl.DateTimeFormat('ru-RU', {
      timeZone: 'Europe/Minsk',
      dateStyle: 'short',
      timeStyle: 'short'
    }).format(date);
  } catch {
    return date.toISOString();
  }
}

function createFlow({ api, adminChatId }) {
  const sessions = new Map();

  function pruneSessions() {
    const now = Date.now();
    for (const [key, state] of sessions.entries()) {
      if (now - state.startedAt > SESSION_TTL_MS) {
        sessions.delete(key);
      }
    }
  }

  async function sendMessage(chatId, text, extra = {}) {
    return api.call('sendMessage', {
      chat_id: chatId,
      text,
      parse_mode: 'HTML',
      ...extra
    });
  }

  async function sendQuestion(chatId, service, stepIndex) {
    const questions = getQuestionsForService(service);
    const q = questions[stepIndex];
    if (!q) return;

    await sendMessage(chatId, `<b>${esc(q.text)}</b>`, {
      reply_markup: buildInlineKeyboard(q.options, `a:${stepIndex}`)
    });
  }

  async function sendPhonePrompt(chatId, state) {
    state.step = 'phone';
    await sendSticker(api, chatId, 'thinking');
    await sendMessage(
      chatId,
      'Оставьте номер телефона (по желанию), если удобнее созвониться. Нажмите кнопку ниже, напишите номер вручную или нажмите «Пропустить».',
      {
        reply_markup: {
          keyboard: [
            [{ text: 'Отправить номер телефона', request_contact: true }],
            [{ text: 'Пропустить' }]
          ],
          resize_keyboard: true,
          one_time_keyboard: true
        }
      }
    );
  }

  async function sendDetailsPrompt(chatId, state) {
    state.step = 'details';
    await sendMessage(
      chatId,
      'Почти готово. Напишите здесь комментарий или прикрепите план квартиры, проект кухни или фото щитка — по желанию. Когда закончите, нажмите кнопку.',
      {
        reply_markup: {
          inline_keyboard: [
            [{ text: 'Отправить заявку', callback_data: 'submit' }],
            [{ text: 'Начать заново', callback_data: 'restart' }]
          ]
        }
      }
    );
  }

  async function startFlow(chatId, rawPayload = '') {
    pruneSessions();
    const cleaned = String(rawPayload || '').trim().toLowerCase();
    const service = Object.prototype.hasOwnProperty.call(SERVICES, cleaned) ? cleaned : 'calc';

    const state = {
      service,
      payload: cleaned || service,
      step: service === 'calc' ? 'q0' : 0,
      answers: [],
      phone: '',
      comments: [],
      files: [],
      startedAt: Date.now()
    };
    sessions.set(chatId, state);

    await sendSticker(api, chatId, service === 'avariynyi' ? 'alert' : 'hello');

    await sendMessage(
      chatId,
      `Здравствуйте! Это <b>tokdom</b> — электромонтаж в Минске и Минской области.\nУслуга: <b>${esc(SERVICES[service])}</b>.\nЗадам 3 коротких вопроса — это меньше минуты.`,
      { reply_markup: { remove_keyboard: true } }
    );

    if (service === 'calc') {
      await sendMessage(chatId, '<b>Что нужно сделать?</b>', {
        reply_markup: buildServiceChoiceKeyboard()
      });
    } else {
      await sendQuestion(chatId, service, 0);
    }
  }

  async function submitLead(chatId, fromUser, state) {
    const leadId = 'TD-' + Date.now().toString(36).toUpperCase().slice(-6);

    await sendSticker(api, chatId, 'done');

    let userReply = `Заявка <b>${leadId}</b> принята.\nМастер изучит ответы и напишет вам в этом чате со сметой и ближайшими датами.`;
    if (state.service === 'avariynyi') {
      userReply += '\nАварийные заявки обрабатываем в первую очередь.';
    }
    await sendMessage(chatId, userReply);

    const fullName = [fromUser && fromUser.first_name, fromUser && fromUser.last_name].filter(Boolean).join(' ') || 'Клиент';
    const usernamePart = fromUser && fromUser.username ? ` @${esc(fromUser.username)}` : '';
    const userLink = fromUser && fromUser.id
      ? `<a href="tg://user?id=${esc(fromUser.id)}">написать</a>`
      : '';

    const answerLines = state.answers.map((item) => `• ${esc(item.q)} <b>${esc(item.a)}</b>`);
    const commentText = state.comments.length ? state.comments.map(esc).join('\n') : 'нет';
    const urgentPrefix = state.service === 'avariynyi' ? 'СРОЧНО · ' : '';

    const adminLines = [
      `<b>${urgentPrefix}Новая заявка ${leadId}</b>`,
      `Услуга: <b>${esc(SERVICES[state.service])}</b>`,
      ...answerLines,
      `Телефон: ${state.phone ? `<code>${esc(state.phone)}</code>` : 'не указан'}`,
      `Комментарий: ${commentText}`,
      `Клиент: ${esc(fullName)}${usernamePart} ${userLink}`.trim(),
      `Источник: <code>start=${esc(state.payload)}</code>`,
      `Время: ${esc(formatMinskTime())}`
    ];

    if (adminChatId) {
      await sendMessage(adminChatId, adminLines.join('\n'));
      for (const messageId of state.files) {
        await api.call('copyMessage', {
          chat_id: adminChatId,
          from_chat_id: chatId,
          message_id: messageId
        });
      }
    } else {
      console.log(JSON.stringify({
        leadId,
        service: state.service,
        payload: state.payload,
        answers: state.answers,
        phone: state.phone || null,
        comments: state.comments,
        filesCount: state.files.length,
        userId: fromUser && fromUser.id ? fromUser.id : null
      }));
    }

    sessions.delete(chatId);
  }

  async function sendWebLead(lead = {}) {
    const rawService = String(lead.service || 'calc').trim().toLowerCase();
    const service = Object.prototype.hasOwnProperty.call(SERVICES, rawService) ? rawService : 'calc';
    const leadId = 'TD-' + Date.now().toString(36).toUpperCase().slice(-6);
    const urgentPrefix = service === 'avariynyi' ? 'СРОЧНО · ' : '';

    const rawTg = String(lead.telegram || '').trim();
    let tgDisplay = 'не указан';
    if (rawTg) {
      const cleanedTg = rawTg.replace(/^https?:\/\/t\.me\//i, '').replace(/^@+/, '').trim();
      if (/^[a-zA-Z0-9_]{3,32}$/.test(cleanedTg)) {
        tgDisplay = `@${esc(cleanedTg)} (<a href="https://t.me/${esc(cleanedTg)}">открыть</a>)`;
      } else {
        tgDisplay = esc(rawTg);
      }
    }

    const phoneStr = String(lead.phone || '').trim();
    const nameStr = String(lead.name || '').trim();
    const commentStr = String(lead.comment || '').trim();
    const objectLabel = String(lead.objectLabel || '').trim();
    const serviceLabel = String(lead.serviceLabel || SERVICES[service]).trim();
    const answers = Array.isArray(lead.answers) ? lead.answers : [];

    const detailLines = [];
    if (objectLabel) {
      detailLines.push(`• Объект / ситуация: <b>${esc(objectLabel)}</b>`);
    }
    for (const item of answers) {
      if (item && item.q && item.a) {
        detailLines.push(`• ${esc(item.q)} <b>${esc(item.a)}</b>`);
      }
    }

    const utm = lead.utm && typeof lead.utm === 'object' ? lead.utm : null;
    const utmParts = [];
    if (utm) {
      ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
        if (utm[k]) utmParts.push(`${k}=${String(utm[k]).trim()}`);
      });
      if (utm.yclid) utmParts.push('yclid');
      if (utm.gclid) utmParts.push('gclid');
    }

    const adminLines = [
      `<b>${urgentPrefix}Новая заявка с сайта ${leadId}</b>`,
      `Услуга: <b>${esc(serviceLabel)}</b>`,
      ...detailLines,
      `Имя: ${nameStr ? esc(nameStr) : 'не указано'}`,
      `Telegram: ${tgDisplay}`,
      `Телефон: ${phoneStr ? `<code>${esc(phoneStr)}</code>` : 'не указан'}`,
      `Комментарий: ${commentStr ? esc(commentStr) : 'нет'}`,
      ...(utm && utm.landing ? [`Страница: <code>${esc(utm.landing)}</code>`] : []),
      ...(utmParts.length ? [`Реклама: <code>${esc(utmParts.join(' · '))}</code>`] : []),
      'Источник: <code>конструктор на сайте</code>',
      `Время: ${esc(formatMinskTime())}`
    ];

    if (adminChatId) {
      await sendMessage(adminChatId, adminLines.join('\n'));
    } else {
      console.log(JSON.stringify({
        source: 'web',
        leadId,
        service,
        objectLabel,
        serviceLabel,
        answers,
        name: nameStr || null,
        telegram: rawTg || null,
        phone: phoneStr || null,
        comment: commentStr || null
      }));
    }

    return { leadId };
  }

  async function handleMessage(msg) {
    if (!msg || !msg.chat) return;
    const chatId = msg.chat.id;
    const text = (msg.text || '').trim();
    const isPrivate = msg.chat.type === 'private';

    if (/^\/id(@\w+)?(\s|$)/i.test(text)) {
      await sendMessage(
        chatId,
        `ID этого чата: <code>${esc(chatId)}</code>\nУкажите его в Render как <code>ADMIN_CHAT_ID</code>, чтобы получать заявки.`
      );
      return;
    }

    if (!isPrivate) return;

    if (/^\/(start|new)(@\w+)?(\s+.*)?$/i.test(text)) {
      const match = text.match(/^\/(?:start|new)(?:@\w+)?(?:\s+(.*))?$/i);
      const payload = match && match[1] ? match[1] : '';
      await startFlow(chatId, payload);
      return;
    }

    if (/^\/help(@\w+)?(\s|$)/i.test(text)) {
      await sendMessage(
        chatId,
        '<b>tokdom</b> — электромонтажные работы в Минске и Минской области.\nВыберите задачу за 3 шага, при желании прикрепите план или фото щитка — мастер изучит заявку и ответит в этом чате.\n\nНачать: /start'
      );
      return;
    }

    const state = sessions.get(chatId);
    if (!state) {
      await sendMessage(chatId, 'Нажмите /start, чтобы оформить заявку на электромонтаж.');
      return;
    }

    if (state.step === 'phone') {
      if (msg.contact && msg.contact.phone_number) {
        state.phone = String(msg.contact.phone_number).trim();
        await sendMessage(chatId, 'Номер телефона сохранён.', {
          reply_markup: { remove_keyboard: true }
        });
        await sendDetailsPrompt(chatId, state);
        return;
      }

      if (text) {
        if (/^пропустить$/i.test(text)) {
          state.phone = '';
          await sendMessage(chatId, 'Хорошо, продолжим в Telegram.', {
            reply_markup: { remove_keyboard: true }
          });
          await sendDetailsPrompt(chatId, state);
          return;
        }

        const digitCount = (text.match(/\d/g) || []).length;
        if (digitCount >= 7 && text.length <= 32) {
          state.phone = text;
          await sendMessage(chatId, 'Номер телефона сохранён.', {
            reply_markup: { remove_keyboard: true }
          });
          await sendDetailsPrompt(chatId, state);
          return;
        }

        await sendMessage(
          chatId,
          'Не похоже на номер телефона. Напишите номер цифрами, нажмите «Отправить номер телефона» или «Пропустить».'
        );
        return;
      }
    }

    if (state.step === 'details') {
      const hasMedia = Boolean(msg.photo || msg.document || msg.video);
      if (hasMedia) {
        state.files.push(msg.message_id);
        if (msg.caption) {
          state.comments.push(msg.caption.trim());
        }
        await sendMessage(chatId, 'Файл добавлен к заявке.');
        return;
      }

      if (text) {
        state.comments.push(text);
        await sendMessage(chatId, 'Добавил к заявке.');
        return;
      }
    }

    if (text) {
      await sendMessage(chatId, 'Выберите вариант кнопкой выше или нажмите /new, чтобы начать заново.');
    }
  }

  async function handleCallbackQuery(cb) {
    if (!cb || !cb.message || !cb.message.chat) return;
    const chatId = cb.message.chat.id;
    const messageId = cb.message.message_id;
    const data = cb.data || '';

    try {
      await api.call('answerCallbackQuery', { callback_query_id: cb.id });
    } catch {
      // Ignore expired callback query error
    }

    if (cb.message.chat.type !== 'private') return;

    const state = sessions.get(chatId);

    if (data === 'restart') {
      await startFlow(chatId, state ? state.service : 'calc');
      return;
    }

    if (!state) {
      await sendMessage(chatId, 'Сессия обновлена. Нажмите /start, чтобы оформить заявку.');
      return;
    }

    if (data.startsWith('svc:')) {
      const key = data.slice(4);
      const chosen = Object.prototype.hasOwnProperty.call(SERVICES, key) ? key : 'calc';
      state.service = chosen;
      state.step = 0;

      try {
        await api.call('editMessageText', {
          chat_id: chatId,
          message_id: messageId,
          text: `Что нужно сделать? — <b>${esc(SERVICES[chosen])}</b>`,
          parse_mode: 'HTML',
          reply_markup: { inline_keyboard: [] }
        });
      } catch {
        // Ignore edit conflict
      }

      await sendQuestion(chatId, chosen, 0);
      return;
    }

    if (data.startsWith('a:')) {
      const parts = data.split(':');
      const stepIndex = Number(parts[1]);
      const optIndex = Number(parts[2]);

      if (state.step !== stepIndex) return;

      const questions = getQuestionsForService(state.service);
      const q = questions[stepIndex];
      if (!q || !q.options[optIndex]) return;

      const answerText = q.options[optIndex];
      state.answers.push({ q: q.text, a: answerText });

      try {
        await api.call('editMessageText', {
          chat_id: chatId,
          message_id: messageId,
          text: `${esc(q.text)} — <b>${esc(answerText)}</b>`,
          parse_mode: 'HTML',
          reply_markup: { inline_keyboard: [] }
        });
      } catch {
        // Ignore edit conflict
      }

      if (state.service === 'avariynyi' && stepIndex === 0 && answerText.startsWith('Искрит')) {
        await sendMessage(
          chatId,
          'Если чувствуете запах гари или видите искры — отключите вводной автомат в щите до приезда мастера.'
        );
      }

      if (stepIndex + 1 < questions.length) {
        state.step = stepIndex + 1;
        await sendQuestion(chatId, state.service, stepIndex + 1);
      } else {
        await sendPhonePrompt(chatId, state);
      }
      return;
    }

    if (data === 'submit') {
      if (state.step !== 'details') return;
      try {
        await api.call('editMessageReplyMarkup', {
          chat_id: chatId,
          message_id: messageId,
          reply_markup: { inline_keyboard: [] }
        });
      } catch {
        // Ignore edit conflict
      }
      await submitLead(chatId, cb.from, state);
    }
  }

  async function handleUpdate(update) {
    if (!update || typeof update !== 'object') return;
    if (update.message) {
      await handleMessage(update.message);
    } else if (update.callback_query) {
      await handleCallbackQuery(update.callback_query);
    }
  }

  return { handleUpdate, sendWebLead };
}

module.exports = {
  SERVICES,
  createFlow,
  esc
};
