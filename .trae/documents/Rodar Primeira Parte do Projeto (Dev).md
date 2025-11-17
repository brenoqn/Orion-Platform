## Visão Geral
Vamos rodar a aplicação em desenvolvimento garantindo: variáveis de ambiente corretas, banco de dados funcional e portas alinhadas entre frontend e backend. Há dois caminhos para o banco: PostgreSQL (Docker) ou SQLite (fallback local).

## Pré‑requisitos
- Node 18+ e npm
- Docker Desktop (se optar por PostgreSQL)
- Porta `5173` livre para o Vite, e uma porta livre para o backend (recomendo `3002`).

## Ajustes de Ambiente
1. Criar/validar `.env` na raiz com:
   - `NODE_ENV=development`
   - `PORT=3002` (ou manter `3001` e liberar a porta)
   - `JWT_SECRET=...` e `JWT_REFRESH_SECRET=...`
   - `DATABASE_URL=` conforme o banco escolhido
   - `VITE_API_URL=http://localhost:3002` (se `PORT=3002`)
2. Fornecer `.env.example` (sem valores) com as chaves acima.

## Banco de Dados (Escolha um)
### Opção A — PostgreSQL via Docker
- Abrir Docker Desktop
- `docker-compose up -d`
- `npm run db:generate`
- `npm run db:migrate`
- `npm run db:seed`

### Opção B — SQLite (fallback local)
- `npm run db:generate:dev`
- `npm run db:migrate:dev` (ou `npx prisma db push --schema=prisma/schema.dev.prisma`)
- `npx tsx prisma/seed.dev.ts`

## Inicialização
- Garantir que o frontend rode em `5173` para não conflitar com o CORS hardcoded
  - Se necessário: `npm run dev:frontend -- --port 5173`
- Iniciar tudo: `npm run dev`
- Frontend: `http://localhost:5173`
- Backend: `http://localhost:${PORT}`

## Testes Rápidos
- Login com contas seed (ex.: `owner1@example.com / password123`)
- Criar empresa com upload de logo (ver pasta `uploads/logos` criada automaticamente)
- Fluxo de convites: gerar, listar, aceitar

## Perguntas para Validação
1. Preferimos usar PostgreSQL via Docker agora ou seguir com SQLite temporariamente?
2. Podemos fixar o backend em `PORT=3002` e alinhar `VITE_API_URL` para evitar conflitos?
3. Deseja que eu ajuste o CORS para aceitar `http://localhost:*` em desenvolvimento, ou mantemos `5173` fixo?
4. Está ok manter `ACCESS_EXPIRES_IN=15m` e `REFRESH_EXPIRES_IN=7d`?
5. Confirma que os segredos ficarão apenas no `.env` e que eu gere o `.env.example`?

## Observações
- O erro anterior P1001 foi falta do PostgreSQL rodando. Com Docker ativo ou usando SQLite, resolve.
- O conflito de porta no backend é causado por `PORT=3001` no `.env`. Ajustar ou liberar a porta corrige.

## Próximos Passos (após sua confirmação)
- Aplicar ajustes no `.env` e `.env.example`
- Fixar porta do backend e Vite para compatibilidade de CORS
- Executar migrações e seed conforme banco escolhido
- Subir servidores e validar os fluxos principais

## Breve Relato Técnico
A configuração atual solicita `PORT=3001` e `VITE_API_URL=http://localhost:3001`, enquanto o servidor foi ajustado para usar `3002`. Isso gera conflito e CORS se o Vite mudar de porta (5174/5175). Recomendo padronizar `3002` no backend e forçar o Vite em `5173`, ou abrir o CORS para múltiplas portas em dev. Para banco, PostgreSQL via Docker mantém paridade com produção; SQLite agiliza o desenvolvimento local, sem Docker.