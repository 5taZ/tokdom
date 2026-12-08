# tokdom

Лендинг сервиса электромонтажных работ **tokdom** (Минск и Минская область) на чистом HTML5, CSS3 и Vanilla JS без сборщиков и зависимостей.

## Локальный запуск

Откройте `index.html` в браузере напрямую или поднимите любой статический сервер:

```bash
python -m http.server 8080
```

Имя Telegram-бота задаётся в первой строке `script.js`:

```js
const BOT_USERNAME = 'TokDombot';
```

## Деплой на Render (`render.com`)

### Вариант 1 (рекомендуется): Static Site / Blueprint

В репозитории уже лежит файл [`render.yaml`](render.yaml) (Render Blueprint для статического сайта):

1. В панели Render нажмите **New → Blueprint**.
2. Выберите репозиторий `5taZ/tokdom` и ветку `main`.
3. Нажмите **Apply** — Render создаст статический сервис `tokdom` с публикацией из корня (`.`).

Либо вручную: **New → Static Site**, **Build Command** оставить пустым, **Publish Directory** указать `.`.

### Вариант 2: Node Web Service

Если сервис уже создан как **Web Service (Node)**:
- **Build Command:** `yarn` или `npm install` (в проекте нет внешних зависимостей)
- **Start Command:** `npm start` (запускает `node server.js` на `process.env.PORT`)
