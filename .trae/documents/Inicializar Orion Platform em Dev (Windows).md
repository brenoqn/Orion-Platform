## Perguntas Inteligentes
- Você prefere usar Postgres (real) ou SQLite (rápido para dev)?
- Deseja subir via Docker Compose ou localmente com Node e npm?
- Alguma porta reservada? Posso usar `3001` (API) e `5173` (Frontend)?
- Deseja rodar seeds iniciais? Prefere os usuários de teste ou apenas estrutura limpa?
- Ambiente alvo agora é `development`? Mantemos `CORS` com `http://localhost:5173`?

## Visão Geral
- Monorepo com backend Express/TypeScript, frontend React/Vite e ORM Prisma.
- Backend lê `.env` via `api/config/env.dev.ts` e usa `PORT` (`api/server.ts:21`).
- Frontend usa `VITE_API_URL` (`src/services/api.ts:4`) para chamar a API.
- Dev pode usar SQLite (`prisma/schema.dev.prisma:6-8`); produção usa Postgres (`prisma/schema.prisma:6-8`).

## Pré‑requisitos
- Node `>=18` e npm instalados.
- Windows com Git Bash ou PowerShell.
- Opcional: Docker Desktop para o fluxo com Postgres em container.

## Variáveis de Ambiente
- Arquivo: `c:\Users\breno.queiroz\Documents\trae_projects\Orion Platform\.env` (já existe; não exponho valores).
- Modelo: `c:\Users\breno.queiroz\Documents\trae_projects\Orion Platform\.env.example` (variáveis: `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV`, `PORT`, `VITE_API_URL`).
- Opcional para Docker: `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` (usados em `docker-compose.yml:6-13`).
- Opcional: `CLIENT_URL` para CORS; sem ela, origens padrão `http://localhost:5173/5174/5175` (`api/config/index.ts:10-15`).

## Banco de Dados (escolha 1)
- Opção A — SQLite (Dev rápido):
  - Gera client: `npm run db:generate:dev` (`package.json:15`).
  - Migra: `npm run db:migrate:dev` (`package.json:17`).
  - Seed (opcional): `npx tsx prisma/seed.dev.ts` (usa `file:./dev_altaa.db` em `prisma/seed.dev.ts:7`).
- Opção B — Postgres (real):
  - Gera client: `npm run db:generate` (`package.json:14`).
  - Migra: `npm run db:migrate` (`package.json:16`).
  - Seed (opcional): `npm run db:seed` (`package.json:18`).
- Opção C — Docker Compose (Postgres em container):
  - Ajusta `.env` com `POSTGRES_*` e `DATABASE_URL`.
  - Sobe banco: `docker compose up -d` (`docker-compose.yml` mapeia `5432`, `3001`, `5173`).

## Instalação e Execução
- Caminho de trabalho: `c:\Users\breno.queiroz\Documents\trae_projects\Orion Platform`.
- Instala dependências: `npm install`.
- Executa em dev (frontend + backend): `npm run dev`.
  - Frontend: Vite (`package.json:8`), porta padrão `5173`.
  - Backend: TSX watch `api/server.ts` (`package.json:9`).

## Verificação
- Frontend: `http://localhost:5173`.
- Saúde da API: `GET http://localhost:3001/api/health` (`api/server.ts:63-65`).
- Rotas principais: `/api/auth`, `/api/companies`, `/api/invites` (`api/server.ts:57-60`).
- Logs:
  - "🚀 Server running on port ..." e ambiente (`api/server.ts:88-91`).
  - CORS ativo com origens permitidas (`api/config/index.ts:8-16`).
- Uploads criados em `uploads/` e servidos em `/uploads` (`api/server.ts:45-56`).

## Comandos e Caminhos (sequência sugerida)
- `cd c:\Users\breno.queiroz\Documents\trae_projects\Orion Platform`
- `npm install`
- Dev com SQLite (rápido):
  - `npm run db:generate:dev`
  - `npm run db:migrate:dev`
  - `npx tsx prisma/seed.dev.ts` (opcional)
- OU Postgres local:
  - `npm run db:generate`
  - `npm run db:migrate`
  - `npm run db:seed` (opcional)
- OU Docker Compose (Postgres):
  - `docker compose up -d`
- Executar aplicação:
  - `npm run dev`
- Acessar:
  - Frontend: `http://localhost:5173`
  - Backend: `http://localhost:3001`

## Observações de Segurança
- Nunca expor segredos; use `.env` e mantenha um `.env.example` sem valores.
- Ajuste `PORT` e `VITE_API_URL` juntos; `src/services/api.ts:4` precisa apontar para a porta da API.

## Relatório e Melhorias
- Adicionar scripts `db:seed:dev` e documentar `CLIENT_URL` em `.env.example` para clareza.
- Unificar o carregamento de ambiente para distinguir claramente `dev` (SQLite) e `prod` (Postgres) e evitar confusão em `api/config/env.dev.ts` (comentário e `provider`).