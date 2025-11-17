## Pré‑requisitos
- Node 18+ e npm instalados
- Banco Postgres acessível conforme `.env` ou optar por SQLite (dev)
- Variáveis em `.env` revisadas: `PORT=3001`, `VITE_API_URL=http://localhost:3001`

## Instalação
- Instalar dependências: `npm install`
- Gerar Prisma Client: `npm run db:generate`

## Banco de Dados (Postgres por padrão)
- Aplicar migrações: `npm run db:migrate`
- Popular dados (opcional): `npm run db:seed`

## Execução (Dev)
- Subir frontend+backend juntos: `npm run dev`
- Frontend em `http://localhost:5173`
- Backend em `http://localhost:3001` (carrega `.env` via `api/config/env.dev.ts`)

## Verificação Rápida
- Acessar `http://localhost:5173`
- Criar conta (pt‑BR), entrar e navegar ao dashboard
- Endpoint de saúde: `GET http://localhost:3001/api/health`

## Alternativa: SQLite (se Postgres indisponível)
- Gerar client (dev): `npm run db:generate:dev`
- Migrar (dev): `npm run db:migrate:dev`
- Rodar o backend sem `DATABASE_URL` definido para usar `dev.db` (via `env.dev.ts`), mantendo `VITE_API_URL` apontando para a porta do backend

## Observações
- Se a porta 3001 estiver em uso, ajustar `PORT` e `VITE_API_URL` em `.env`
- Mensagens e UI estão em pt‑BR; toasts usam `response.message || response.error`
- Uploads ficam em `uploads/` e são servidos em `/uploads`