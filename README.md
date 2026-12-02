# Гринкасса — рабочее место кассира (frontend)

Vue 3 + TypeScript + Vite + Tailwind CSS + VueUse.
API: [greekassa-backend](https://github.com/chudickgumanoid/greekassa-backend).

## Запуск

Нужны Node.js 20.19+ или 22.12+ и запущенный бэкенд.

```sh
# бэкенд (в соседней папке)
cd ../backend
docker compose up -d

# фронтенд
cd ../frontend
cp .env.example .env   # в PowerShell: copy .env.example .env
npm install
npm run dev
```

Открыть http://localhost:5173, войти как `intern` / `intern12345`.

## Скрипты

- `npm run dev` — dev-сервер
- `npm run build` — проверка типов и сборка в `dist/`
- `npm run preview` — посмотреть собранную версию
