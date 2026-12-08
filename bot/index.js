'use strict';

const { createApi } = require('./api');
const { createFlow } = require('./flow');

const BOT_COMMANDS = [
  { command: 'start', description: 'Оформить заявку' },
  { command: 'new', description: 'Начать заново' },
  { command: 'id', description: 'Показать ID чата' },
  { command: 'help', description: 'Как это работает' }
];

function createBot({ token, adminChatId, api: customApi } = {}) {
  const api = customApi || createApi(token);
  const flow = createFlow({ api, adminChatId });
  let pollingActive = false;

  async function handleUpdate(update) {
    try {
      await flow.handleUpdate(update);
    } catch (err) {
      console.error('[bot:handleUpdate]', err && err.message ? err.message : String(err));
    }
  }

  async function startPolling() {
    if (pollingActive) return;
    pollingActive = true;
    let offset = 0;

    while (pollingActive) {
      try {
        const updates = await api.call('getUpdates', {
          offset,
          timeout: 50,
          allowed_updates: ['message', 'callback_query']
        });

        if (Array.isArray(updates)) {
          for (const upd of updates) {
            offset = upd.update_id + 1;
            await handleUpdate(upd);
          }
        }
      } catch (err) {
        console.error('[bot:polling]', err && err.message ? err.message : String(err));
        await new Promise((r) => setTimeout(r, 3000));
      }
    }
  }

  async function setup({ publicUrl, secret } = {}) {
    await api.call('setMyCommands', { commands: BOT_COMMANDS });

    if (publicUrl) {
      const cleanUrl = String(publicUrl).replace(/\/+$/, '');
      await api.call('setWebhook', {
        url: `${cleanUrl}/telegram/webhook`,
        secret_token: secret,
        allowed_updates: ['message', 'callback_query']
      });
      console.log(`tokdom bot webhook configured: ${cleanUrl}/telegram/webhook`);
    } else {
      await api.call('deleteWebhook', { drop_pending_updates: false });
      console.log('tokdom bot started in long-polling mode');
      startPolling().catch((err) => {
        console.error('[bot:polling:fatal]', err && err.message ? err.message : String(err));
      });
    }
  }

  return {
    handleUpdate,
    sendWebLead: flow.sendWebLead,
    setup
  };
}

module.exports = { createBot };
