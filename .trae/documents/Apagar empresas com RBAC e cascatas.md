## Perguntas de alinhamento
1. Quem pode apagar a empresa? Apenas `OWNER` ou também um eventual superadmin global (se adotarmos `isSuperAdmin`)?
2. Devemos remover também convites (`Invite`) e uploads de logo do disco ao apagar? Ou apenas dados do banco?
3. Deseja retornar `204 No Content` ou `200` com um payload simples confirmando a exclusão?
4. O botão de apagar aparece apenas na página de detalhes (`CompanyDetail`) ou também no card da `Dashboard`?
5. Ao apagar, se algum usuário estiver com `activeCompanyId` apontando para essa empresa, devemos limpar esse campo para evitar estado quebrado.

## Mudanças propostas
- Backend (API)
  - Rota protegida: `DELETE /api/companies/:id` usando `AuthorizationMiddleware.requireCompanyOwnership()` para garantir que só o proprietário apague.
  - Controller: `CompanyController.deleteCompany` chamando o serviço; remove opcionalmente o arquivo de logo se existir; retorna `204`.
  - Serviço: `CompanyService.deleteCompany(companyId, requesterId)` valida `OWNER`, apaga convites relacionados (se não houver cascade), chama `CompanyRepository.delete`, e limpa `activeCompanyId` de todos usuários que marcavam esta empresa como ativa.
  - Repositórios: já existe `CompanyRepository.delete(id)`; adicionar util em `UserRepository` para `clearActiveCompanyByCompanyId(companyId)` (updateMany `activeCompanyId = null`).

- Regras e cascatas
  - `Membership` já está com `onDelete: Cascade`, então ao apagar a empresa os vínculos são removidos.
  - Confirmar cascade de `Invite`; se ausente, remover via `InviteRepository.deleteByCompanyId(companyId)` antes da exclusão.
  - Uploads: se desejar, remover o arquivo referenciado em `company.logo` do diretório `uploads/logos`.

- Frontend
  - `API Client`: adicionar `deleteCompany(companyId)` que chama `DELETE /companies/:id`.
  - `CompanyDetail`: botão “Apagar empresa” visível apenas para `OWNER`, com confirmação; ao concluir, redireciona para `Dashboard` e atualiza store.
  - `Dashboard`: opcionalmente incluir ação “Apagar” no card quando `userRole === OWNER`.

- Respostas e erros
  - Retornar `403` se usuário não for `OWNER`.
  - Retornar `404` se empresa não existir.
  - Retornar `204` ao sucesso.

- Testes e verificação
  - Teste de serviço cobrindo: bloqueio para não-owner; limpeza de `activeCompanyId` via `updateMany`.
  - Teste de rota com middleware de autorização.
  - Fluxo manual: criar empresa, selecionar como ativa, apagar, verificar que `activeCompanyId` foi limpo e UI atualizou.

Se concordar, implemento a rota, controller, serviço, atualização do repositório de usuários, e os ajustes no frontend (botões e chamadas).