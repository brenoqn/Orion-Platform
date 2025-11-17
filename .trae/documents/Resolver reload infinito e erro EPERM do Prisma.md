## Contexto e Evidências
- Reload infinito no `/login` acompanhado de repetidos `401` em `POST /api/auth/refresh`.
- Interceptor atual tenta refresh em qualquer `401` e anteriormente redirecionava com `window.location.href`, causando recarregamentos.
- Backend Express na porta `process.env.PORT` (`api/server.ts:20`), cookies `httpOnly` (`api/controllers/authController.ts:13–25, 75–87`).
- Prisma gera erro EPERM ao renomear `node_modules/.prisma/client/query_engine-windows.dll.node` — típico de arquivo bloqueado por processo Node ativo no Windows.

## Objetivos
1. Cessar o reload infinito no cliente.
2. Validar saúde do backend e dos cookies de autenticação.
3. Garantir que o Docker/Postgres está funcionando e que o Prisma consegue gerar/migrar.

## Passos Técnicos
### 1) Estabilizar o interceptor e navegação
- Confirmar guard no interceptor para não reagir ao `401` da própria rota de refresh (`src/services/api.ts:21`).
- Manter apenas uma tentativa por requisição usando flag `_retry` (mesmo arquivo `:22–26`).
- Não usar `window.location.href`; deixar o `ProtectedRoute` conduzir navegação (ver `src/components/ProtectedRoute.tsx:19–21`).
- Verificação em rede: `GET /api/auth/me` deve retornar `200` quando autenticado; com `401` o app permanece em `/login` sem reload.

### 2) Checagens de cookies e CORS
- Em Dev, `secure: false` e `sameSite: 'strict'` são compatíveis com `localhost:5173` (`api/config/index.ts:8–13`).
- Validar em DevTools → Application → Cookies: presença de `refreshToken` e `accessToken` depois de `login`.
- Confirmar `VITE_API_URL` → `http://localhost:3001` (`src/services/api.ts:4, 11`) e que o servidor está ouvindo nessa porta (`api/server.ts:20`).

### 3) Sanar EPERM do Prisma no Windows
- Parar o backend que mantém o Prisma Client carregado (encerrar o processo que roda `api/server.ts` no terminal de dev).
- Excluir `node_modules/.prisma/client` se necessário e gerar novamente:
  - `npm run db:generate`.
- Aplicar migrações do Postgres:
  - `npm run db:migrate`.
- Reiniciar o dev: `npm run dev`.
- Se persistir EPERM: rodar terminal como Administrador e/ou pausar antivírus para a pasta do projeto.

### 4) Validar Docker/Postgres
- Verificar no Docker Desktop: container `postgres` com status `running`, portas `5432:5432` mapeadas.
- Conferir conexão:
  - `psql -h localhost -U postgres -p 5432 -d altaa_ai_platform` ou via client do Docker Desktop; executar `SELECT 1;`.
- Confirmar `DATABASE_URL` no `.env` está correto e alinha com usuário/senha do container.
- Teste rápido do backend: `GET http://localhost:3001/api/health` deve responder `{ status: 'OK' }`.

### 5) Verificações finais
- Fluxo de login: após credenciais válidas, observar cookies setados e navegação para `/dashboard`.
- Rede: nenhuma sequência de `POST /api/auth/refresh` em loop; apenas uma tentativa de refresh por requisição falha.

## Perguntas para alinhamento
- O container Postgres foi iniciado com usuário/senha padrão `postgres/password` ou outro?
- O backend está rodando na porta `3001` (conforme `.env`) ou em `3002`? Qual porta aparece no log?
- Deseja manter `sameSite: 'strict'` em dev ou flexibilizar para `lax`?
- O reload infinito persiste após limpar cookies do `localhost`?

## Entregáveis
- Interceptor estabilizado sem reloads.
- Prisma Client gerado e migrações aplicadas sem EPERM.
- Docker/Postgres validado com conectividade e backend saudável.