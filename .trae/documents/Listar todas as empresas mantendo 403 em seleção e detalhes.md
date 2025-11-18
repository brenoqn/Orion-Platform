## Diagnóstico
- A listagem ainda aparenta estar filtrando por vínculo do usuário.
- Embora já removido o `where` no `findMany`, o `include.memberships: { where: { userId } }` pode não estar refletindo em tempo de execução (cache/hot-reload) ou induzir comportamento inesperado.
- O front exibe o array retornado pela API sem filtros, então a origem está no backend.

## Ajustes Propostos
1. Tornar a listagem explicitamente global e derivar `userRole` sem `where`:
   - Buscar todas as empresas (sem `where`), incluir `memberships: { select: { userId, role } }` sem filtro.
   - Mapear `userRole` com `company.memberships.find(m => m.userId === userId)?.role || null`.
   - Garantir paginação e `count()` global.
2. Manter proteção de dados detalhados:
   - `getCompanyWithMembers` continua exigindo vínculo (403/404/400 como hoje).
   - `selectCompany` continua exigindo vínculo (403 como hoje).
3. Log temporário no controller para validar em tempo de execução:
   - Logar `total` e exemplo de `userRole` dos primeiros itens para confirmar comportamento.
   - Remover após verificação.
4. Testes:
   - Ajustar/adição de testes garantindo que a listagem retorna empresas sem vínculo e que `userRole` é `null` nesses casos.

## Passos
1. Atualizar `UserRepository.getUserCompanies` para incluir todas as empresas e calcular `userRole` via `find()` na coleção de memberships.
2. Rodar testes e validar manualmente o endpoint `/api/companies?page=1&limit=10` em duas contas.
3. Confirmar no front que ambas contas veem todas as empresas; tentativa de selecionar empresa sem vínculo retorna 403.

## Critérios de Aceite
- Ambas contas veem todas as empresas na lista.
- Seleção e detalhes de empresa sem vínculo retornam 403.
- `userRole` é preenchido apenas quando há vínculo; `null` caso contrário.

Posso aplicar essas mudanças e validar agora?