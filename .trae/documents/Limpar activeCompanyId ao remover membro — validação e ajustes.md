## Resposta rápida
- Sim, hoje já limpamos `activeCompanyId` quando um usuário é removido da empresa:
- `api/services/companyService.ts:106` chama `UserRepository.clearActiveCompany(memberId)` logo após excluir a associação (`api/services/companyService.ts:104`).
- `api/repositories/userRepository.ts:41-45` define `clearActiveCompany(userId)` que seta `activeCompanyId` para `null`.
- Na exclusão de empresa, há limpeza em massa: `api/services/companyService.ts:175-179` usa `clearActiveCompanyByCompanyId(companyId)`, implementado em `api/repositories/userRepository.ts:48-53`.
- Selecionar empresa sem ser membro retorna 403: `api/controllers/companyController.ts:143-145` mapeia a mensagem "User is not a member of this company" para `403`.

## Perguntas de alinhamento
- A limpeza de `activeCompanyId` ao remover um membro deve ocorrer somente se `activeCompanyId === companyId`? (Hoje é sempre limpa, independentemente da empresa ativa.)
- Há cenário desejado em que o usuário removido continue com outra empresa ativa sem ser afetado?
- Devemos notificar o cliente (frontend) para atualizar `authStore.user` com o `user` retornado em `selectCompany`? (A UI usa `user.activeCompanyId`.)
- Desejamos logs de auditoria para mudanças de `activeCompanyId` (quem removeu, quando, antes/depois)?
- Há necessidade de cobrir com testes e2e além dos unitários (ex.: rota `DELETE /companies/:id/members/:memberId`)?

## Plano de Ajustes
- Tornar a limpeza condicional: em `CompanyService.removeMember`, limpar `activeCompanyId` apenas se o valor atual do usuário for igual ao `companyId` removido.
- Adicionar testes unitários para três casos: (1) ativo é a empresa removida → limpa; (2) ativo é outra empresa → não limpa; (3) exclusão de empresa → limpeza em massa permanece.
- Garantir resposta do `selectCompany` atualize o estado do cliente: validar se o frontend consome `user` retornado e sincroniza `authStore.user`.
- Revisar mensagens de erro e mapeamento para `403/404/400` nos controladores, mantendo consistência com o checklist.

## Verificações
- Executar testes existentes e novos para confirmar comportamento do `activeCompanyId`.
- Exercitar endpoints: remoção de membro e seleção de empresa para confirmar `403` e atualização do JWT.

## Observações técnicas
- O desenho atual centraliza alterações de `activeCompanyId` no `UserRepository`, o que é adequado. A limpeza condicional evita apagar um estado válido quando o usuário tem outra empresa ativa.
- Segurança/Manutenção: manter segredo apenas em `.env` e revisar se jobs de expiração de convites (`inviteRepository.expireOldInvites`) estão agendados no servidor para garantir validade (TTL de 7 dias).