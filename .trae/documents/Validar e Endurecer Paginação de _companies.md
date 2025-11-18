## Status Atual
- Backend expõe `/api/companies` com paginação via query `page` e `limit`.
- Roteamento: `api/routes/companies.ts:18`.
- Controller lê `page` e `limit` e retorna resposta paginada: `api/controllers/companyController.ts:66-71`.
- Serviço delega para repositório: `api/services/companyService.ts:23` e repositório pagina com Prisma (`skip`/`take`) e calcula `total`: `api/repositories/userRepository.ts:68-108`.
- Utilitário monta resposta com `totalPages`: `api/utils/response.ts:23-41`.
- Frontend consome com `getCompanies(page, limit)`: `src/services/api.ts:77-80` e renderiza UI de paginação: `src/pages/Dashboard.tsx:18-33` e `215-247`.

## Perguntas para Diretriz
1. Qual deve ser o `limit` padrão e o `limit` máximo permitido (p.ex. 50)?
2. Qual ordenação é mandatória na listagem (atual: `createdAt desc`)?
3. O comportamento desejado para `page` fora do intervalo é retornar vazio, erro 400, ou ajustar para limites válidos?
4. Devemos expor `total` e `totalPages` sempre, mesmo com `limit=0` ou filtros futuros?
5. Há necessidade de cache no front (prefetch da próxima página) ou apenas navegação básica?
6. Devemos padronizar `limit` via variável de ambiente por ambiente (dev/test/prod)?

## Melhorias Propostas
- Validar e normalizar `page`/`limit` no controller (mínimos, máximos, tipos).
- Centralizar limites em `process.env` com fallback seguro e documentar em `.env.example`.
- Padronizar payload de erro para parâmetros inválidos.
- Garantir que `orderBy` seja consistente e indexado no banco.

## Testes Automatizados
- Integração API: casos para `page=1/2`, `limit=6/12`, limites inválidos e extremos, verificação de `total`/`totalPages` e tamanho de `data`.
- UI: navegação `Anterior/Próxima`, seletor de `limit`, desabilitar botões nas bordas, exibir "Página X de Y".

## Passos de Implementação
1. Adicionar validação dos query params `page` e `limit` no controller (mínimo 1; `limit` ≤ `MAX_PAGE_LIMIT`).
2. Introduzir variáveis de ambiente: `DEFAULT_PAGE_LIMIT`, `MAX_PAGE_LIMIT`; criar `.env.example` com documentação.
3. Ajustar serviço/repositório se necessário para refletir limites.
4. Escrever testes de integração para `/api/companies` cobrindo paginação e casos inválidos.
5. Escrever testes de UI no `Dashboard` para interação e estados de paginação.
6. Revisar perf e índices no banco para `orderBy` atual.

## Critérios de Aceite
- Respostas consistentes com `data`, `total`, `page`, `limit`, `totalPages` em todos os casos válidos.
- Rejeição padronizada (400) para inputs inválidos conforme diretriz.
- UI reflete corretamente `totalPages` e bloqueia navegação fora dos limites.

Confirma este plano para executar as melhorias e adicionar a suíte de testes?