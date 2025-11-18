## Diagnóstico Atual
- Convites duplicados são tratados retornando o convite PENDING existente, sem atualizar dados: `api/services/inviteService.ts:47-49`.
- Quando o convite existente não está PENDING, ele é reaproveitado atualizando `token`, `senderId`, `role`, `expiresAt` e `status=PENDING`: `api/services/inviteService.ts:50-57` e `api/repositories/inviteRepository.ts:162-179`.
- Constraint único impede múltiplos convites por `email+companyId`: `prisma/schema.prisma:82`.
- Seleção de empresa exige ser membro e retorna 403 se não for: `api/services/companyService.ts:65-73` + mapeamento `api/controllers/companyController.ts:143-145`.
- Remoção de membro limpa `activeCompanyId`: `api/services/companyService.ts:104-107`.

## Problema
- Em caso de convite duplicado com mudanças (ex.: novo `role` ou novo `senderId`), hoje o sistema apenas retorna o existente e ignora a atualização desejada.
- O checklist pede: "retorna existente ou invalida o anterior" — precisamos suportar ambos comportamentos conforme regra de negócio.

## Decisão de Negócio (Proposta)
- Se convite PENDING existir e os novos parâmetros forem idênticos (`role` e `senderId`): retornar existente (200) com mensagem de já enviado.
- Se convite PENDING existir e houver diferença em `role` ou `senderId`: renovar convite atual (mesmo registro) atualizando `token`, `role`, `senderId`, `expiresAt`, mantendo `status=PENDING` e responder 201.
- Mantemos o modelo sem criar registros adicionais por causa do unique; "invalidar o anterior" será entendido como renovar os dados do convite existente com novo `token` e expiração.

## Alterações Propostas
1. `InviteService.createInvite`
   - Ajustar branch de PENDING para comparar campos e:
     - Retornar existente se não houver alterações.
     - Atualizar o registro via `InviteRepository.updateInviteByEmailCompany` quando houver alterações.
   - Preservar fluxos de validação de papel e membership existentes.
2. `InviteController.createInvite`
   - Diferenciar respostas:
     - 200 com "Invite already sent" quando sem alterações.
     - 201 com "Invite updated, expires in 7 days" quando houve renovação.
3. Testes
   - Adicionar casos para:
     - Duplicado com mesmas informações → retorna existente (sem update).
     - Duplicado com `role` diferente → atualiza e retorna novo `token`.
     - Duplicado com `senderId` diferente → atualiza e retorna novo `token`.

## Impacto e Segurança
- Sem mudanças de schema; respeita unique `email+companyId` e `token`.
- Sem exposição de segredos; uso padrão de `AuthUtils.generateInviteToken`: `api/services/inviteService.ts:50-56`.
- Fluxo de 403 na seleção de empresa permanece válido: `api/controllers/companyController.ts:143-145`.
- Remoção mantém limpeza de `activeCompanyId`: `api/services/companyService.ts:104-107`.

## Testes e Verificação
- Unitários em `tests/inviteService.test.ts` cobrindo cenários acima.
- Verificar manualmente via `POST /invites/company/:id/invite`:
  - Repetir convite com mesmo `role/sender` → 200.
  - Repetir com `role` diferente → 201 e novo `token`.

## Perguntas
1. Ao renovar convite PENDING com mudanças, preferimos 201 (Created) ou 200 (OK) com mensagem específica?
2. A renovação deve resetar expiração sempre para +7 dias?
3. Devemos impedir que ADMIN altere convite PENDING de OWNER criado por OWNER? (atual comportamento já restringe OWNER apenas por OWNER).
4. Há necessidade de auditar quem renovou (`senderId`) no histórico, ou o update do registro é suficiente?
5. Mensagens de resposta em PT-BR ou manter as atuais em EN nas APIs de invite?
