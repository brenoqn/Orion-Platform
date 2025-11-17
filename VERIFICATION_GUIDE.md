# 🧪 Comandos para Verificar e Testar a Aplicação Altaa.ai Platform

## 📋 Verificação de Instalação e Dependências

```bash
# Verificar se todas as dependências estão instaladas
npm list --depth=0

# Verificar vulnerabilidades
npm audit

# Verificar scripts disponíveis
npm run
```

## 🔍 Verificação do Backend (Node.js + Express)

```bash
# Verificar sintaxe TypeScript do backend
npx tsc --noEmit --project api/tsconfig.json

# Testar se o servidor sobe (em modo desenvolvimento)
npm run dev:backend

# Verificar se a API está respondendo (em outro terminal)
curl http://localhost:3001/api/health

# Testar endpoints de autenticação
curl -X POST http://localhost:3001/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123","name":"Test User"}'

# Testar login
curl -X POST http://localhost:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}' \
  -c cookies.txt

# Verificar rota protegida (com cookies)
curl http://localhost:3001/api/auth/me -b cookies.txt
```

## 🎨 Verificação do Frontend (Vite + React)

```bash
# Verificar sintaxe TypeScript do frontend
npx tsc --noEmit --project src/tsconfig.json

# Build do frontend (verificar erros de compilação)
npm run build

# Testar se o servidor de desenvolvimento sobe
npm run dev:frontend

# Verificar se o build foi bem sucedido
npm run preview
```

## 🗄️ Verificação do Banco de Dados (PostgreSQL + Prisma)

```bash
# Gerar cliente Prisma
npm run db:generate

# Verificar schema do banco
npx prisma validate

# Verificar migrações pendentes
npx prisma migrate status

# Aplicar migrações
npm run db:migrate

# Abrir Prisma Studio (interface visual)
npm run db:studio

# Verificar estrutura das tabelas
npx prisma db pull

# Executar seed (dados de teste)
npm run db:seed
```

## 🔐 Testes de Segurança

```bash
# Testar rate limiting (fazer múltiplas requisições rápidas)
for i in {1..10}; do
  curl -X POST http://localhost:3001/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"test@example.com","password":"wrongpassword"}'
done

# Testar acesso não autorizado (sem cookies)
curl http://localhost:3001/api/companies

# Testar acesso a empresa que não pertence (com cookies de outro user)
curl -X POST http://localhost:3001/api/companies/wrong-company-id/select -b cookies.txt
```

## 📊 Testes de Multi-Tenancy

```bash
# Criar empresa (com cookies)
curl -X POST http://localhost:3001/api/companies \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Company"}' \
  -b cookies.txt

# Listar empresas do usuário
curl http://localhost:3001/api/companies -b cookies.txt

# Testar convite de usuário
curl -X POST http://localhost:3001/api/invites/company/YOUR-COMPANY-ID/invite \
  -H "Content-Type: application/json" \
  -d '{"email":"newuser@example.com","role":"MEMBER"}' \
  -b cookies.txt
```

## 🚀 Testes de Performance

```bash
# Testar carga no servidor (instalar apache2-utils primeiro)
# Testar endpoint de health check
ab -n 1000 -c 10 http://localhost:3001/api/health

# Testar endpoint de login (com dados válidos)
ab -n 100 -c 5 -T 'application/json' -p login-data.json http://localhost:3001/api/auth/login
```

## 🐳 Verificação com Docker

```bash
# Verificar se containers estão rodando
docker-compose ps

# Ver logs dos containers
docker-compose logs

# Ver logs específicos
docker-compose logs app
docker-compose logs postgres

# Executar comandos dentro do container
docker-compose exec app npm run db:status
docker-compose exec postgres psql -U postgres -d altaa_ai_platform -c "\\dt"

# Verificar espaço em disco
docker system df
```

## 🧪 Testes Manuais no Navegador

1. **Acessar a aplicação**: http://localhost:5173
2. **Testar signup**: Criar novo usuário
3. **Testar login**: Usar credenciais criadas
4. **Testar dashboard**: Ver lista de empresas
5. **Testar criação de empresa**: Criar nova empresa
6. **Testar convite**: Convidar novo usuário
7. **Testar troca de empresa**: Alternar entre empresas
8. **Testar remoção de membro**: Remover usuário (se ADMIN/OWNER)

## 📁 Verificação de Arquivos e Pastas

```bash
# Verificar estrutura do projeto
tree -I 'node_modules|dist|build' -L 3

# Verificar uploads
ls -la uploads/
ls -la uploads/logos/

# Verificar tamanho dos arquivos de upload
find uploads/ -type f -exec ls -lh {} \;

# Verificar permissões
docker-compose exec app ls -la uploads/
```

## 🔧 Comandos de Debug

```bash
# Ver variáveis de ambiente
docker-compose exec app env | grep -E '(DATABASE_URL|JWT|NODE_ENV)'

# Testar conexão com banco
docker-compose exec app npx prisma db pull

# Verificar se o Prisma Client está gerado
ls -la node_modules/.prisma/

# Debug do TypeScript
npx tsc --noEmit --verbose
```

## 🚨 Verificação de Erros Comuns

```bash
# Verificar se porta 3001 está livre
netstat -an | grep :3001

# Verificar se porta 5173 está livre
netstat -an | grep :5173

# Verificar se porta 5432 está livre
netstat -an | grep :5432

# Limpar cache do npm
npm cache clean --force

# Reinstalar dependências
rm -rf node_modules package-lock.json
npm install
```

## 📋 Checklist Final de Verificação

- ✅ Backend está rodando na porta 3001
- ✅ Frontend está rodando na porta 5173
- ✅ PostgreSQL está rodando na porta 5432
- ✅ Migrações foram aplicadas
- ✅ Seed foi executado
- ✅ Autenticação está funcionando
- ✅ Criação de empresas está funcionando
- ✅ Convites estão funcionando
- ✅ Upload de logos está funcionando
- ✅ Multi-tenancy está funcionando
- ✅ Autorização por papéis está funcionando
- ✅ Rate limiting está ativo
- ✅ Cookies httpOnly estão sendo usados
- ✅ Refresh tokens estão funcionando

## 🎯 Comandos Úteis para Desenvolvimento

```bash
# Rodar tudo ao mesmo tempo
npm run dev

# Rodar apenas backend
npm run dev:backend

# Rodar apenas frontend
npm run dev:frontend

# Ver logs em tempo real
tail -f api/logs/*.log

# Limpar todos os dados e recomeçar
docker-compose down -v
docker-compose up -d
npm run db:migrate
npm run db:seed
```