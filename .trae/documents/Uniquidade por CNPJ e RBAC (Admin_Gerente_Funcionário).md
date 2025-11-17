## Objetivo
- Impedir criação duplicada de empresas via CNPJ (único global).
- Introduzir/fortalecer gestão de papéis (ADMIN, GERENTE, FUNCIONÁRIO) com um usuário administrador capaz de editar e gerenciar membros e papéis.

## Perguntas de alinhamento
1. O "admin" é global (superadmin do sistema) ou por empresa? Hoje há papéis por empresa via `Membership`.
2. A regra de unicidade deve ser exclusivamente por `cnpj` (mesmo nome permitido) ou também restringir `name`?
3. Ao tentar criar empresa com `cnpj` já existente, exibimos 409 e mensagem para pedir acesso, ou criamos um fluxo de "solicitar acesso" que notifica OWNER/ADMIN?
4. "Gerente" mapeia para `ADMIN` e "Funcionário" para `MEMBER`, correto? Deseja outro conjunto de permissões?
5. Transferência de propriedade (OWNER): apenas OWNER pode transferir/atribuir novo OWNER? Admin não pode?

## Análise atual do código
- Criação de empresa não pede `cnpj` e não há unicidade: `CompanyService.createCompany` chama `CompanyRepository.create` (api/services/companyService.ts:9, api/repositories/companyRepository.ts:4).
- Validação de criação só checa `name`: `ValidationMiddleware.validateCompanyCreation` (api/middleware/validation.ts:49).
- Papéis já existem (OWNER, ADMIN, MEMBER) e são aplicados em middlewares e serviços (prisma/schema.prisma:11, api/middleware/authorization.ts, tests/ companyService.removeMember.test.ts).

## Mudanças de Banco de Dados
- Adicionar campo `cnpj` em `Company` com índice único global:
  - Prod (PostgreSQL): `model Company { cnpj String @unique }` (prisma/schema.prisma).
  - Dev (SQLite): `cnpj String @unique` (prisma/schema.dev.prisma).
- Migração em duas fases para segurança dos dados:
  1) Adicionar `cnpj String?` (opcional) e popular registros existentes (dev e prod).
  2) Tornar `cnpj` obrigatório e único (`@unique`) após backfill.

## Backend (API e regras)
- Atualizar DTO/validação de criação:
  - `POST /api/companies` passa a aceitar `name`, `cnpj`, `logo?`.
  - `ValidationMiddleware.validateCompanyCreation` passa a validar `cnpj` (sanitização, dígitos, tamanho, dígitos verificadores).
- Regras de negócio na criação:
  - Normalizar `cnpj` (apenas dígitos) antes de persistir.
  - Verificar existência por `cnpj`. Se existir:
    - Retornar `409 Conflict` com mensagem clara: empresa já cadastrada; peça acesso ao admin.
- Endpoints de gestão de papéis:
  - `PATCH /api/companies/:companyId/members/:memberId/role` body `{ role: "ADMIN"|"MEMBER" }`.
  - Autorização: `OWNER` pode promover/demover; `ADMIN` pode alterar `MEMBER`. `OWNER` não pode ser demovido por `ADMIN`.
  - Transferência de OWNER: novo endpoint `POST /api/companies/:companyId/transfer-ownership` limitado a OWNER.
- Opcional (se desejar superadmin global):
  - Campo `isSuperAdmin Boolean @default(false)` em `User` e bypass em `AuthorizationMiddleware` para administração geral.

## Validação CNPJ
- Implementar verificação dos dígitos (algoritmo padrão) e rejeitar sequências inválidas.
- Sanitizar entrada removendo caracteres não numéricos; persistir sempre normalizado.
- Mensagens de erro amigáveis e consistentes.

## Frontend
- Formulário "Criar empresa": adicionar campo `cnpj` com máscara e validação; enviar via `FormData` (src/pages/Dashboard.tsx:39).
- Tela de membros da empresa: controle de papéis (combo / botões) visível a `OWNER/ADMIN`.
- Ajustes nas mensagens quando criação falhar por `409` (empresa já existente).

## Migração e dados existentes
- Fase 1: adicionar `cnpj?` e script de backfill (manual para empresas reais; em dev podemos preencher fictício temporário para avançar).
- Fase 2: tornar `cnpj` obrigatório e único. Bloquear criação sem `cnpj`.

## Verificação
- Validar prisma: `npx prisma validate` e rodar migrações em dev e prod.
- Testes:
  - Criação com `cnpj` válido cadastra e retorna 201.
  - Criação com `cnpj` duplicado retorna 409.
  - RBAC: `ADMIN` não remove `OWNER` e não demove outro `ADMIN` (tests já existem para remoção; adicionaremos para alteração de papel).
- Fluxo manual no navegador (VERIFICATION_GUIDE.md) incluindo novo campo `cnpj` e mudança de papel.

## Segurança e ambientes
- Variáveis sensíveis intactas em `.env`; acrescentar documentação em `.env.example` se criarmos `SUPERADMIN_EMAIL`/seed.
- Logs sem expor dados sensíveis; rate limiting e cookies httpOnly mantidos.

## Entregáveis
- Migrações Prisma dev/prod com `cnpj`.
- Validações e normalização de `cnpj` no backend.
- Endpoints para alteração de papel e transferência de OWNER.
- UI para `cnpj` na criação e gestão de papéis.

Confirma prosseguir com este roteiro? Caso prefira superadmin global, sinalize para incluirmos o campo `isSuperAdmin` no `User` e os bypasses de autorização.