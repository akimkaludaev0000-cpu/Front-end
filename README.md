# ELConnect — Front-end

| | Ссылка |
|---|---|
| 🌐 Сайт | https://smartbishkek.vercel.app |
| ⚙️ API (бэкенд) | https://smartbishkek-backend.onrender.com/api/health |
| 📦 Репозиторий бэкенда | https://github.com/akimkaludaev0000-cpu/el_connect- |
| 🎨 Репозиторий фронтенда | https://github.com/akimkaludaev0000-cpu/Front-end |

Сайт для жителей и городских служб Бишкека: жалоба на проблему по фото, отслеживание её исправления и контроль работы служб.
Бэкенд (Spring Boot + Neon + Gemini) — отдельный репозиторий [el_connect-](https://github.com/akimkaludaev0000-cpu/el_connect-).

## Страницы

| Адрес | Что там |
|---|---|
| `/` | Карта всех жалоб, статистика, фильтр по статусу |
| `/report` | Сообщить о проблеме: место на карте + фото + комментарий, ответ ИИ |
| `/complaints` | История всех жалоб: поиск, фильтры по статусу и категории, сортировка |
| `/fixed` | Исправленные проблемы: фото «до» и «после», за сколько исправили |
| `/my` | Мои жалобы — отправленные с этого устройства (хранятся в браузере, без регистрации) |
| `/services` | Работа служб: сколько ждут, в работе, исправлено, среднее время, фейковые отчёты |
| `/incidents/:id` | Отслеживание заявки: этапы, хронология, кнопки службы «Взять в работу» и «Загрузить фото „после“» |

## Запуск

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # сборка в папку dist
```

Адрес бэкенда задаётся в `.env.development` (локально, по умолчанию `http://localhost:8080`)
и `.env.production` (сборка для сайта, по умолчанию `https://smartbishkek-backend.onrender.com`).

## Деплой (Vercel)

1. vercel.com → Add New → Project → выбрать этот репозиторий.
2. Framework: Vite (определится сам). Build: `npm run build`, Output: `dist`.
3. Deploy. `vercel.json` уже настроен, чтобы прямые ссылки вида `/incidents/5` открывались.

## Стек

React 19, React Router, Leaflet (react-leaflet) + OpenStreetMap, Vite 6.

> На этом компьютере защита Windows (Application Control) блокирует нативный модуль сборщика,
> поэтому в `package.json` Rollup заменён на WebAssembly-версию (`overrides.rollup`). На Vercel это тоже работает.
