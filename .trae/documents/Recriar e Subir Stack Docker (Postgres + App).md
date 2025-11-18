## Objetivo
- Recriar do zero e subir a stack via Docker Compose: Postgres + App (frontend+backend), garantindo migrações Prisma, seeds e verificação de saúde.

## Pré‑cheques
- Fechar qualquer `npm run dev` local para evitar conflito nas portas `3001` (API) e `5173` (Vite).
- Garantir Docker Desktop rodando (`docker --version` ok).

## Variáveis de Ambiente
- Arquivo `.env` na raiz (sem valores sensíveis expostos publicamente). Conferir/ajustar:
  - `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` (usados pelo serviço `postgres` em `docker-compose.yml:6-13`).
  - `DATABASE_URL=postgresql://<USER>:<PASSWORD>@localhost:5432/<DB>` (consistentes com `POSTGRES_*`).
  - `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV=development`, `PORT=3001`, `VITE_API_URL=http://localhost:3001` (usados pelo app em `docker-compose.yml:21-27`).
  - Opcional: `CLIENT_URL` para CORS; sem ela, usa `http://localhost:5173/5174/5175` (`api/config/index.ts:10-15`).

## Limpeza e Rebuild
- Remover restos anteriores e orfãos: `docker compose down -v --remove-orphans`.
- Rebuild sem cache: `docker compose build --no-cache`.
- Subir em segundo plano: `docker compose up -d`.
- Conferir serviços: `docker compose ps`.

## Migrações e Seed (Postgres)
- Gerar Prisma Client (Postgres) e migrar dentro do container `app`:
  - `docker compose exec app sh -lc "npm run db:generate && npm run db:migrate"`
- Seed opcional:
  - `docker compose exec app sh -lc "npm run db:seed"`
- Observação: o `Dockerfile` já faz `npm run build` e `CMD npm run dev`; com o bind mount do Compose (`.:/app`), o código do host prevalece, mantendo fluxo dev.

## Verificação
- Saúde da API: `curl http://localhost:3001/api/health` (`api/server.ts:63-65`).
- Frontend: `http://localhost:5173`.
- Logs do app: `docker compose logs -f app`.

## Tratamento de Conflitos de Porta
- Se aparecer erro de “porta já em uso” ao criar `app`, ajustar `PORT` e `VITE_API_URL` no `.env` e, se necessário, o mapeamento de portas no `docker-compose.yml:18-20`.

## Referências de Código
- Compose envs: `docker-compose.yml:6-13` (Postgres), `docker-compose.yml:21-27` (app), portas `docker-compose.yml:18-20`.
- Porta API: `api/server.ts:21`, listen: `api/server.ts:88-91`.
- Base da API no frontend: `src/services/api.ts:4`.
- CORS: `api/config/index.ts:10-16`.

## Segurança
- Segredos apenas em `.env`. Não comitar `.env`. Documentar variáveis em `.env.example`.

## Resultado Esperado
- Containers `postgres` e `app` em `Up`.
- `GET /api/health` retornando `OK` e frontend acessível em `http://localhost:5173`.

Após sua confirmação, executo todos os comandos acima e valido o ambiente fim‑a‑fim.