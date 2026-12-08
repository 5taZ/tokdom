# tokdom

Лендинг сервиса электромонтажных работ **tokdom** (Минск и Минская область) и встроенный Telegram-бот `@TokDombot` на чистом Node.js без внешних npm-зависимостей.

## Локальный запуск

Только сайт (без бота):

```bash
npm start
```

Сайт + бот локально (long-polling):

```powershell
$env:TELEGRAM_BOT_TOKEN="ВАШ_ТОКЕН"
$env:ADMIN_CHAT_ID="ВАШ_CHAT_ID"
npm start
```

Имя бота на сайте задаётся в первой строке `script.js`:

```js
const BOT_USERNAME = 'TokDombot';
```

## Сборка стикеров и тесты

```bash
npm run build:stickers
npm run test:bot
```

## Деплой на Render (`render.com`)

Сервис работает как **Web Service (Node)** с единым процессом для сайта и Telegram webhook (`/telegram/webhook`):

1. В панели Render откройте ваш сервис → **Environment**.
2. Добавьте переменную `TELEGRAM_BOT_TOKEN` (токен от `@BotFather`) и нажмите **Save, rebuild, and deploy**. Render автоматически передаст `RENDER_EXTERNAL_URL`, а сервер при старте сам настроит webhook.
3. Откройте `@TokDombot` в Telegram и отправьте команду `/id` — бот вернёт ваш числовой ID.
4. Добавьте этот ID в Render как переменную `ADMIN_CHAT_ID` и сохраните с повторным деплоем — заявки начнут приходить вам в личку.

**Примечание по тарифу Free:** бесплатный Web Service на Render засыпает при отсутствии трафика. Когда клиент открывает бота, Telegram повторяет доставку webhook, поэтому первый ответ после сна сервиса может занять около 30–60 секунд.
