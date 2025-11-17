## Objetivo
- Entregar um README claro e prático para clonar, configurar, executar (Docker, Postgres local ou SQLite dev), popular dados e acessar frontend/API/Swagger.
- Padronizar variáveis de ambiente e portas, evitando conflitos entre frontend (`5173`) e backend (`3001`/`3002`).

## Perguntas de Alinhamento
1. Preferimos PostgreSQL via Docker como padrão de execução ou manter SQLite como fallback de desenvolvimento?
2. Fixamos backend em `PORT=3001` (alinhado ao `.env.example`) ou mantemos `3002` e ajustamos `VITE_API_URL`?
3. Para dados de exemplo, destacamos o seed Postgres (`prisma/seed.ts`) ou o seed SQLite (`prisma/seed.dev.ts`) como padrão?
4. Deseja expor a documentação em Swagger UI (além do JSON já servido em `/api/docs`)?
5. Quer incluir seção de CI/CD (GitHub Actions) com lint/build e check de Prisma (sem implementar agora, apenas instruções)?

## Referências do Código
- Monorepo Vite+React e Express: `package.json:6–19`
- Porta do backend: `api/server.ts:20`
- CORS/limites: `api/config/index.ts` (referências usadas em `api/server.ts:15,23`) e rotas: `api/routes/*.ts`
- API base no frontend: `src/services/api.ts:4,11`
- Prisma Postgres: `prisma/schema.prisma:5–8`; Prisma SQLite dev: `prisma/schema.dev.prisma:5–8`
- Seeds Postgres: `prisma/seed.ts`; Seed SQLite: `prisma/seed.dev.ts`
- Swagger JSON: `api/docs/swagger.json`; servido em `api/server.ts:56`
- Env dev fallback SQLite: `api/config/env.dev.ts:8–15`

## Estrutura Proposta do README
1. Título + Sumário do projeto
2. Stack e Arquitetura (backend/frontend)
3. Pré‑requisitos
4. Configuração de ambiente (`.env` e `.env.example`)
5. Execução (3 caminhos): Docker+Postgres, Postgres local, SQLite dev
6. Migrações e Seeds
7. Acesso (Frontend, API, Swagger)
8. Scripts úteis (npm)
9. Troubleshooting (Windows/Prisma EPERM, portas/CORS)
10. Segurança (.env, segredos)
11. Próximos passos

## Conteúdo Proposto (resumo)
### 1) Pré‑requisitos
- Node 18+, npm, Docker Desktop (se usar Postgres), portas livres (`5173` frontend; `3001` ou `3002` backend).

### 2) Variáveis de Ambiente
- Basear em `.env.example` (`.env.example:1–6`):
  - `DATABASE_URL` (Postgres ou `file:./dev_altaa.db` em SQLite dev)
  - `JWT_SECRET`, `JWT_REFRESH_SECRET`
  - `PORT` (recomendado `3001` para alinhar com `VITE_API_URL`)
  - `VITE_API_URL` (`http://localhost:3001` ou porta escolhida)
- Observação: Em dev, se `DATABASE_URL` não estiver setado, o backend força SQLite (`api/config/env.dev.ts:8–15`), mas padronizaremos para `file:./dev_altaa.db` quando optar por SQLite.

### 3) Execução com Docker (PostgreSQL)
- Clonar, `cp .env.example .env`, preencher.
- `docker-compose up -d` (`docker-compose.yml:3–35`).
- Prisma: `docker-compose exec app npm run db:generate && npm run db:migrate && npm run db:seed`.
- Acesso: frontend `http://localhost:5173`; API `http://localhost:3001`; health `GET /api/health` (`api/server.ts:58–60`).

### 4) Execução local com Postgres
- `npm install`.
- `.env` com `DATABASE_URL=postgresql://...`, `PORT=3001`, `VITE_API_URL=http://localhost:3001`.
- Prisma: `npm run db:generate && npm run db:migrate && npm run db:seed`.
- `npm run dev` (levanta frontend `vite` e backend `tsx watch api/server.ts`, `package.json:7–9`).

### 5) Execução local com SQLite (dev)
- `.env` com `DATABASE_URL=file:./dev_altaa.db` para alinhar com `schema.dev.prisma`.
- Prisma: `npm run db:generate:dev && npm run db:migrate:dev` (usa `prisma/schema.dev.prisma`).
- Seed: `npx tsx prisma/seed.dev.ts` (usa `file:./dev_altaa.db`).
- `npm run dev`.

### 6) Endpoints e Swagger
- Base URL de API no frontend: `${VITE_API_URL}/api` (`src/services/api.ts:11`).
- Principais rotas: auth (`api/routes/auth.ts:17–21`), companies (`api/routes/companies.ts:12–27`), invites (`api/routes/invites.ts:12–23`).
- Swagger JSON: `http://localhost:3001/api/docs/swagger.json` (`api/server.ts:56`).

### 7) Scripts úteis
- `npm run dev`, `npm run build`, `npm run preview`.
- Prisma: `db:generate`, `db:migrate`, `db:seed`, variantes `:dev` para SQLite (`package.json:12–18`).
- Prisma Studio: `npm run db:studio` e `npm run db:studio:dev`.

### 8) Dados de Teste
- Postgres seed: contas `owner1@example.com` etc. (`prisma/seed.ts:121–126`).
- SQLite seed: `admin@altaa.ai / admin123`, `member@altaa.ai / member123` (`prisma/seed.dev.ts:74–75`).

### 9) Troubleshooting
- Prisma EPERM (Windows): parar backend; `npm run db:generate`; `npm run db:migrate`; reiniciar. Detalhes em `.trae/documents/Resolver reload infinito...md:24–32`.
- Conflito de portas: alinhar `PORT` e `VITE_API_URL` (ver `.trae/documents/Rodar Primeira Parte...md:9–16`).
- Cookies/CORS: conferir `withCredentials` e cookies após login (`src/services/api.ts:12,40–46`).

### 10) Segurança
- Nunca commitar `.env`; manter `.env.example` sem valores reais.
- Segredos só em `.env`, conforme política do projeto.

### 11) Próximos passos (após aprovação)
- Reescrever `README.md` com a estrutura acima.
- Validar comandos em Windows (paths, portas, Prisma).
- Padronizar nota sobre escolha SQLite vs Postgres e porta do backend.
- Incluir seção curta “Publicação no GitHub”: nome do repo, badges, licenças e instrução de issues.

## Breve Relato Técnico
- O backend tem fallback para SQLite em dev, porém há dois arquivos (`dev.db` e `dev_altaa.db`). Para evitar inconsistência, instruiremos explicitamente `DATABASE_URL=file:./dev_altaa.db` quando optar por SQLite, alinhando com `schema.dev.prisma` e `seed.dev.ts`.
- A porta padrão do backend no código é `3002` quando `PORT` não está definido (`api/server.ts:20`), mas o `.env.example` aponta `3001`. No README, vamos orientar fixar `PORT=3001` ou ajustar `VITE_API_URL` conforme a porta escolhida para evitar CORS e health check divergentes.
