# Orion Platform

Guia mínimo para rodar o projeto.

## Pré‑requisitos
- Node.js 18+
- npm
- Opcional: Docker Desktop

## Variáveis de ambiente
- Copie `\.env.example` para `\.env` e edite os valores.
- Necessárias: `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `PORT`, `VITE_API_URL`.
- Docker Compose: adicione `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`.
- Dica: com Docker, use `postgres` como host em `DATABASE_URL`.

## Execução Local (PostgreSQL)
- `npm install`
- Configure `DATABASE_URL=postgresql://<user>:<password>@localhost:5432/<db>`
- `npm run db:generate && npm run db:migrate && npm run db:seed`
- `npm run dev`

## Execução Local (SQLite – desenvolvimento)
- Configure `DATABASE_URL=file:./dev_altaa.db`
- `npm run db:generate:dev && npm run db:migrate:dev`
- `npx tsx prisma/seed.dev.ts`
- `npm run dev`

## Execução com Docker
- `cp .env.example .env` e preencha `DATABASE_URL` (host `postgres`) e `POSTGRES_*`
- `docker-compose up -d`
- `docker-compose exec app npm run db:generate && docker-compose exec app npm run db:migrate && docker-compose exec app npm run db:seed`

## Acesso
- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`
