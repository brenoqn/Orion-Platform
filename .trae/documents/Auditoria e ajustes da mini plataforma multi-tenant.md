## Diagnóstico do Projeto
- Backend Express + Prisma com modelos `User`, `Company`, `Membership`, `Invite` e enums `Role`/`InviteStatus` implementados (`prisma/schema.prisma`).
- Autenticação por cookies httpOnly com JWT, geração/validação/refresh presentes (`api/utils/auth.ts`, `api/controllers/authController.ts`).
- Autorização por papel e escopo de empresa ativa via middleware (`api/middleware/authorization.ts:8–22` exige `req.user.activeCompanyId`).
- Endpoints requeridos implementados em `api/routes/*`:
  - `POST /api/auth/signup` (`api/routes/auth.ts:15`, `api/controllers/authController.ts:7–31`)
  - `POST /api/companies` (`api/routes/companies.ts:12–16`)
  - `GET /api/companies` paginado (`api/controllers/companyController.ts:58–74`)
  - `POST /api/companies/:id/select` (`api/controllers/companyController.ts:101–120`)
  - Convites: `POST /api/invites/company/:id/invite` e variação spec (`api/routes/invites.ts:12–17`, `api/routes/spec.ts:23–31`)
  - Aceitar convite: `POST /api/invites/accept-invite/:token` e variação body (`api/routes/invites.ts:19`, `api/routes/spec.ts:33–37`, `api/controllers/inviteController.ts:31–69`)
- Regras de negócio do checklist atendidas:
  - Paginação em `/companies` (`api/repositories/userRepository.ts:61–101`).
  - 403 ao selecionar empresa sem vínculo (`api/controllers/companyController.ts:113–118`).
  - Empresa nunca sem OWNER e ADMIN não remove OWNER (`api/services/companyService.ts:87–99`).
  - Usuário removido tem `activeCompanyId` limpo (`api/services/companyService.ts:99–105`, `api/repositories/userRepository.ts:41–46`).
  - Convite expira em 7 dias e expiração em lote (`api/services/inviteService.ts:49–57`, `api/repositories/inviteRepository.ts:67–79`, agendado em `api/server.ts:72–75`).
  - Convite duplicado invalida anteriores pendentes (`api/services/inviteService.ts:43–47`, `api/repositories/inviteRepository.ts:97–108`).
- Frontend Vite/React com rotas mínimas e proteção client-side (`src/App.tsx`, `src/components/ProtectedRoute.tsx`).
- Cliente HTTP com interceptador de refresh (`src/services/api.ts:18–36`, refresh em `src/services/api.ts:39–46`).
- Docker Compose e `.env.example` presentes (`docker-compose.yml`, `.env.example`).

## Pontos em Falta ou a Aprimorar
- Tokens não são atualizados após `selectCompany`: após `POST /companies/:id/select`, o backend retorna apenas o `user` sem regenerar cookies JWT com novo `activeCompanyId` (`api/controllers/companyController.ts:101–112`). O middleware de autorização depende do `activeCompanyId` no token, causando 403 em rotas que exigem papel mesmo passando `companyId` no path.
- Testes automatizados (unitários/integração) ausentes.
- CI (GitHub Actions) inexistente para lint + testes.
- Segredos com fallback padrão no código (`api/config/index.ts:1–6`). Melhor exigir via `.env` e falhar ao iniciar se ausentes.
- Proteção de rotas no frontend é client-side apenas (aceitável no escopo), mas podemos adicionar um guard no backend que derive `activeCompanyId` do banco quando apropriado.

## Proposta de Ajustes
1. Propagação do escopo da empresa ativa:
   - Regenerar tokens após seleção de empresa: em `CompanyController.selectCompany`, após atualizar `activeCompanyId`, emitir novos cookies com `AuthService.refreshTokens` ou nova função que gere JWT com o `activeCompanyId` atualizado.
   - Alternativa/robustez: ajustar `AuthorizationMiddleware.requireRole` para aceitar `companyId` do path como fallback quando `activeCompanyId` estiver ausente, validando papel direto via `MembershipRepository`.
2. Testes:
   - Adicionar Vitest com testes unitários de `AuthUtils` (hash/compare/verify), serviços (`AuthService`, `InviteService`, `CompanyService`) usando SQLite dev.
   - Testes de integração de rotas críticas (signup/login/me, selectCompany, invite/accept-invite) com supertest.
3. CI:
   - Workflow GitHub Actions com jobs de `install`, `lint` (eslint), `typecheck` (tsc `--noEmit`), `test` (vitest) e opcional `prisma validate`.
4. Segredos/Config:
   - Remover fallback de segredos e adicionar verificação no boot: se `JWT_SECRET`/`JWT_REFRESH_SECRET` ausentes, abortar inicialização com erro claro.
5. UX/Paginação:
   - Expor paginação no Dashboard (controles de `page`/`limit`) para validar o requisito funcional de forma visível.

## Perguntas de Alinhamento
- Preferem regenerar os tokens no `selectCompany` ou tornar o middleware sensível ao `companyId` do path como fallback (mantendo política de “empresa ativa”)?
- Testes: priorizamos unitários de serviços com SQLite ou também integração das rotas com supertest dentro do container?
- CI: há preferência por executar Prisma validate/migrate no pipeline ou apenas lint + testes?
- Frontend: manter apenas proteção client-side ou desejam um middleware backend adicional que rejeite acesso quando `activeCompanyId` difere do `:id` do path?
- Docker: querem separar comandos dev/prod (ex.: usar `npm run preview` para frontend em prod) ou manter foco em dev no desafio?

## Entregáveis Planejados
- Ajuste de autorização/propagação do escopo ativo sem quebrar contratos atuais de API.
- Suite mínima de testes (Auth/Company/Invite) e cobertura dos fluxos do checklist.
- Pipeline CI básico no GitHub Actions.
- Harden de configuração exigindo segredos só via `.env`.
- Pequenos aprimoramentos no Dashboard para paginação visível.

Confirme a abordagem preferida para o item dos tokens/escopo ativo e sigo com as implementações.