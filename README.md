# Orion Platform — Multi‑Tenant SaaS (React + Express + Prisma)

Plataforma multi‑tenant robusta com frontend em Vite+React e backend Express, usando Prisma ORM e TypeScript. Este README traz um passo a passo prático para clonar, configurar, executar (Docker/Postgres, Postgres local ou SQLite dev), popular dados e acessar frontend/API/Swagger.

## 🚀 Tecnologias

### Backend
- Node.js + Express
- Prisma ORM (PostgreSQL ou SQLite dev)
- TypeScript
- JWT em cookies httpOnly
- bcryptjs para hash
- multer para upload
- express‑rate‑limit em produção

### Frontend
- Vite + React
- TypeScript
- React Router
- Zustand
- Tailwind CSS
- Axios

### Infraestrutura
- Docker + docker‑compose
- PostgreSQL (prod/dev) e SQLite (dev)
- Upload local de arquivos

## 📋 Funcionalidades

### Multi‑Tenancy
- Cada usuário pode criar múltiplas empresas
- Isolamento por empresa
- Uma empresa ativa por usuário
- RBAC (OWNER, ADMIN, MEMBER)

### Gestão de Usuários e Empresas
- Signup/login
- Convites por email (tokens expiráveis)
- OWNER/ADMIN/MEMBER
- Upload de logos
- Seleção de empresa ativa

### Segurança
- JWT em cookies httpOnly
- Refresh tokens
- Rate limiting (prod)
- Helmet, CORS
- Validação e sanitização

### API RESTful
- Endpoints consistentes
- Paginação
- Tratamento padronizado de erros
- Respostas padronizadas

## 🏗️ Arquitetura

### Backend (Camadas)
```
api/
├── config/          # Configurações (database, JWT, etc)
├── controllers/     # Controladores HTTP
├── middleware/    # Middlewares (auth, validation, etc)
├── repositories/  # Acesso a dados (Prisma)
├── routes/        # Definições de rotas
├── services/      # Lógica de negócio
├── types/         # Tipos TypeScript
└── utils/         # Utilitários
```

### Frontend
```
src/
├── components/    # Componentes React
├── pages/         # Páginas da aplicação
├── services/      # Cliente API
├── stores/        # Stores Zustand
└── types/         # Tipos TypeScript
```

## 🔧 Pré‑requisitos
- Node.js 18+
- npm
- Docker Desktop (se optar por PostgreSQL)
- Portas livres: frontend `5173`; backend `3001` (ou `3002` se preferir)

## ⚙️ Configuração de Ambiente
- Copie o exemplo: `cp .env.example .env`
- Variáveis principais (`.env.example`):
  - `DATABASE_URL` — Postgres (`postgresql://...`) ou `file:./dev_altaa.db` para SQLite dev
  - `JWT_SECRET` e `JWT_REFRESH_SECRET` — segredos
  - `NODE_ENV=development`
  - `PORT=3001` — recomendado para alinhar com `VITE_API_URL`
  - `VITE_API_URL=http://localhost:3001`
- Observação: Em dev, se `DATABASE_URL` não estiver definido, o backend cai em SQLite (`api/config/env.dev.ts`). Para usar o schema dev corretamente, defina `DATABASE_URL=file:./dev_altaa.db`.

## 🚀 Executar (3 caminhos)
### Opção A — Docker + PostgreSQL (recomendado)
1. Clone o repositório e configure `.env`
2. Suba os serviços: `docker-compose up -d`
3. Prisma (no container):
   - `docker-compose exec app npm run db:generate`
   - `docker-compose exec app npm run db:migrate`
   - `docker-compose exec app npm run db:seed`
4. Acesse:
   - Frontend: `http://localhost:5173`
   - API: `http://localhost:3001`
   - Health: `GET http://localhost:3001/api/health`

### Opção B — Postgres local
1. `npm install`
2. `.env` com `DATABASE_URL=postgresql://...`, `PORT=3001`, `VITE_API_URL=http://localhost:3001`
3. Prisma: `npm run db:generate && npm run db:migrate && npm run db:seed`
4. Dev: `npm run dev`

### Opção C — SQLite (desenvolvimento)
1. `.env` com `DATABASE_URL=file:./dev_altaa.db`
2. Prisma:
   - `npm run db:generate:dev`
   - `npm run db:migrate:dev`
   - Seed: `npx tsx prisma/seed.dev.ts`
3. Dev: `npm run dev`

## 📦 Migrações e Seeds
- Postgres:
  - `npm run db:generate`
  - `npm run db:migrate`
  - `npm run db:seed`
- SQLite dev:
  - `npm run db:generate:dev`
  - `npm run db:migrate:dev`
  - `npx tsx prisma/seed.dev.ts`

## 🔗 Acesso
- Frontend: `http://localhost:5173`
- API base: `${VITE_API_URL}/api` (configurada em `src/services/api.ts`)
- Uploads: servidos em `/uploads`
- Health: `GET /api/health`

## 📚 API e Swagger
- Principais rotas:
  - Auth: signup/login/logout/refresh/me (`/api/auth/*`)
  - Companies: criar/listar/detalhar/selecionar/remover membro (`/api/companies/*`)
  - Invites: criar/aceitar/listar (`/api/invites/*`)
- Swagger JSON: `http://localhost:3001/api/docs/swagger.json`

## 🧰 Scripts úteis
- `npm run dev` — frontend + backend
- `npm run build` — compila frontend e TS
- `npm run preview` — serve build do frontend
- Prisma:
  - `npm run db:generate` / `db:migrate` / `db:seed`
  - `npm run db:generate:dev` / `db:migrate:dev`
  - `npm run db:studio` / `db:studio:dev`

## 🔐 Segurança
- Não commitar `.env`; use `.env.example` sem valores reais.
- Segredos (JWT, DB) só em `.env`.

## 🔎 Troubleshooting
- Prisma EPERM (Windows):
  - Pare o backend (fecha o processo `npm run dev`)
  - `npm run db:generate` e `npm run db:migrate`
  - Reinicie `npm run dev`
- Conflito de portas:
  - Alinhe `PORT` e `VITE_API_URL`; se usar `3002`, defina `VITE_API_URL=http://localhost:3002`
- Cookies/CORS:
  - Após login, verifique cookies `httpOnly`; `withCredentials` está habilitado no cliente (`src/services/api.ts`)

## 🗂️ Dados de Teste
- Postgres (seed padrão):
  - `owner1@example.com / password123`
  - `owner2@example.com / password123`
  - `admin1@example.com / password123`
  - `member1@example.com / password123`
  - `member2@example.com / password123`
- SQLite dev:
  - `admin@altaa.ai / admin123`
  - `member@altaa.ai / member123`

## 📦 Publicação no GitHub
- Crie o repositório e faça o push:
  - `git init && git add . && git commit -m "feat: primeira versão"`
  - `git branch -M main && git remote add origin <url>`
  - `git push -u origin main`
- Inclua badges (node, vite, prisma) e licença se desejar.
- Configure segredos em GitHub (se for usar CI futuramente): `JWT_SECRET`, `JWT_REFRESH_SECRET`, `DATABASE_URL`.

## 📈 Melhorias Futuras
- Email real (SendGrid)
- Upload para S3
- WebSockets para notificações
- Testes automatizados (unit/integration)
- CI/CD (GitHub Actions)
- Swagger UI
- Logs estruturados e observabilidade

## 🤔 Decisões Técnicas
- Vite + React pela velocidade de setup e HMR.
- Prisma pela segurança de tipos, migrations e ergonomia.
- Zustand pela simplicidade e performance.

## Contato
Desenvolvido como parte de desafio técnico. Ajuste os dados de contato conforme necessidade.

## 🚀 Como Executar

### Pré-requisitos
- Node.js 18+
- Docker e Docker Compose
- PostgreSQL (ou use o Docker)

### Executar com Docker (Recomendado)

1. Clone o repositório
```bash
git clone <repository-url>
cd altaa-ai-platform
```

2. Configure as variáveis de ambiente
```bash
cp .env.example .env
# Edite o arquivo .env com suas configurações
```

3. Execute com Docker Compose
```bash
docker-compose up -d
```

4. Execute as migrações do Prisma
```bash
docker-compose exec app npm run db:generate
docker-compose exec app npm run db:migrate
```

5. Popule o banco com dados de teste
```bash
docker-compose exec app npm run db:seed
```

6. Acesse a aplicação
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001
- Prisma Studio: http://localhost:5555

### Executar Localmente

1. Instale as dependências
```bash
npm install
```

2. Configure o PostgreSQL localmente e atualize o DATABASE_URL no .env

3. Execute as migrações
```bash
npm run db:generate
npm run db:migrate
```

4. Execute a aplicação
```bash
npm run dev
```

## 📊 Dados de Teste

Após executar o seed, você pode usar estas contas de teste:

- **owner1@example.com** / password123 (OWNER da Tech Corp)
- **owner2@example.com** / password123 (OWNER da Design Studio)
- **admin1@example.com** / password123 (ADMIN na Tech Corp)
- **member1@example.com** / password123 (MEMBER na Tech Corp)
- **member2@example.com** / password123 (MEMBER na Design Studio)

## 🔐 Fluxo de Autenticação

1. **Registro/Login**: Usuário se registra ou faz login
2. **JWT Generation**: Backend gera access e refresh tokens
3. **Cookie Storage**: Tokens são armazenados em cookies httpOnly
4. **Authenticated Requests**: Cookies são enviados automaticamente
5. **Token Refresh**: Access token expira em 15min, refresh em 7 dias

## 👥 Fluxo de Convites

1. **OWNER/ADMIN** cria convite para novo usuário
2. **Token único** é gerado e expira em 7 dias
3. **Email** recebe link com token (simulado)
4. **Novo usuário** aceita convite e cria conta
5. **Usuário existente** aceita convite e é adicionado à empresa

## 🛡️ Permissões por Papel

| Papel | Permissões |
|-------|------------|
| **OWNER** | Todas as ações (editar/remover empresa, gerenciar membros) |
| **ADMIN** | Convidar/remover MEMBER, editar dados da empresa |
| **MEMBER** | Acesso de leitura, alternar entre empresas |

## 🧪 Testes e Qualidade

### Checklist de Casos de Teste
- ✅ Paginação funcional em /companies
- ✅ Usuário tenta selecionar empresa sem ser membro → 403 Forbidden
- ✅ Empresa nunca fica sem OWNER
- ✅ OWNER não pode ser removido por ADMIN
- ✅ Usuário removido tem activeCompanyId limpo
- ✅ Convite expira após 7 dias
- ✅ Convite duplicado → retorna existente ou invalida o anterior

## 📈 Escalabilidade

### Multi-Tenant Architecture
- Queries sempre filtradas por companyId
- Índices em campos de consulta frequentes
- Isolamento de dados no nível da aplicação
- Preparado para sharding por empresa

### Performance
- Paginação em todas as listagens
- Rate limiting para prevenir abuso
- Cache de tokens JWT
- Otimização de queries com Prisma

## 🔧 Melhorias Futuras

1. **Email real** com SendGrid ou similar
2. **Upload para S3** para melhor escalabilidade
3. **WebSockets** para notificações em tempo real
4. **Testes automatizados** (unitários e integração)
5. **CI/CD** com GitHub Actions
6. **Documentação Swagger** da API
7. **Monitoramento** com logs estruturados
8. **Cache Redis** para melhor performance

## 📝 Tempo de Desenvolvimento

- **Planejamento e Arquitetura**: 2 horas
- **Backend (API + Banco)**: 6 horas
- **Frontend (Interface)**: 4 horas
- **Integração e Testes**: 2 horas
- **Documentação**: 1 hora

**Total: ~15 horas**

## 🤔 Decisões Técnicas

### Por que Vite + React ao invés de Next.js?
- **Simplicidade**: Para este desafio, Vite oferece setup mais rápido
- **Performance**: Build e HMR extremamente rápidos
- **Flexibilidade**: Menos abstrações, mais controle

### Por que Prisma ORM?
- **Type Safety**: Geração automática de tipos
- **Migrations**: Controle de versão do schema
- **Query Builder**: Interface intuitiva e segura
- **Multi-tenant**: Facilita isolamento de dados

### Por que Zustand ao invés de Context API?
- **Performance**: Menos re-renders desnecessários
- **Simplicidade**: API mínima e intuitiva
- **TypeScript**: Excelente suporte a tipos
- **Tamanho**: Bundle pequeno

## 📞 Contato

Desenvolvido como parte do desafio técnico da Altaa.ai.

**LinkedIn**: [Seu LinkedIn]
**GitHub**: [Seu GitHub]
**Email**: [Seu Email]# Orion-Platform
