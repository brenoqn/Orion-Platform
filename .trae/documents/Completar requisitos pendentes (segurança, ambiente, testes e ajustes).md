## Backend
- Proteger `GET /api/auth/me` com autenticação: aplicar `AuthMiddleware.authenticate` na rota para garantir validação do usuário e sessão.
- Escopo por empresa ativa: revisar rotas que exigem contexto e, onde necessário, aplicar `AuthorizationMiddleware.requireCompanyAccess` para exigir `activeCompanyId` quando não houver `/:id`.
- Normalizar endpoint de aceite de convite: expor oficialmente `POST /api/auth/accept-invite` (mover o handler atual do `specRouter` para o `authRouter`) mantendo compatibilidade com `POST /api/invites/accept-invite/:token`.
- Alinhar porta padrão: ajustar `PORT` default do backend para `3001` para coincidir com `.env.example` e `docker-compose`.

## Banco de Dados
- Padronizar desenvolvimento para PostgreSQL: remover fallback SQLite de `api/config/env.dev.ts` e descontinuar `prisma/schema.dev.prisma` e scripts `*:dev`.
- Garantir migrações atualizadas em Postgres e manter unicidades (`userId+companyId`, `invite(email+companyId)`, `invite.token`).

## Configuração/DevOps
- Externalizar segredos no `docker-compose.yml`: substituir segredos e URLs hardcoded por variáveis de ambiente via `env_file: .env` ou `${VAR}`.
- Atualizar `.env.example`: listar `DATABASE_URL`, `JWT_SECRET`, `JWT_REFRESH_SECRET`, `NODE_ENV`, `PORT`, `VITE_API_URL` sem valores reais e com breve descrição.
- Revisar `CORS_CONFIG`: confirmar origem em produção e manter `credentials: true`.

## Testes (Vitest)
- AuthService: `signup`, `login` inválido/válido, `refreshTokens`, `getMe`.
- CompanyService: paginação de `/companies`, `selectCompany` com 403 para não-membro, invariantes de remoção (não remover OWNER, ADMIN não remove ADMIN, limpar `activeCompanyId`).
- InviteService: expiração em 7 dias, duplicado revoga pendente anterior, aceitar convite com e sem cadastro prévio.
- Setup/teardown isolando banco de teste (Prisma com `DATABASE_URL` de teste), seeds mínimos para cenários.

## Frontend
- Garantir feedback consistente para respostas `403/401` nas páginas (toasts já usados); manter proteção de rotas via `ProtectedRoute` e sessão via `AuthProvider`/Axios `withCredentials`.
- Validar que `/dashboard` lista paginado e `/company/:id` permite convidar e remover conforme papel.

## Verificação
- Rodar fluxo completo: signup/login, listar empresas com paginação, seleção de empresa, convites (criar, aceitar, duplicado, expirado), remoção de membros e invariantes.
- Executar testes e CI: garantir `npm run test` e workflow de CI passando.

Se aprovado, executo as mudanças e entrego com validação (testes e verificação manual dos casos do checklist).