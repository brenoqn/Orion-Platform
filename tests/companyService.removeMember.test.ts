import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CompanyService } from '../api/services/companyService'
import { MembershipRepository } from '../api/repositories/membershipRepository'
import { UserRepository } from '../api/repositories/userRepository'
import { Role } from '../api/types'

describe('CompanyService.removeMember', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('bloqueia remover OWNER', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValueOnce(Role.OWNER) // requester
      .mockResolvedValueOnce(Role.OWNER) // member

    await expect(CompanyService.removeMember('c1', 'm1', 'r1'))
      .rejects.toThrow('Cannot remove company owner')
  })

  it('ADMIN não remove ADMIN', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValueOnce(Role.ADMIN) // requester
      .mockResolvedValueOnce(Role.ADMIN) // member

    await expect(CompanyService.removeMember('c1', 'm1', 'r1'))
      .rejects.toThrow('Admins cannot remove other admins')
  })

  it('solicitante não é membro', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValueOnce(null) // requester
      .mockResolvedValueOnce(Role.MEMBER) // member

    await expect(CompanyService.removeMember('c1', 'm1', 'r1'))
      .rejects.toThrow('Requester is not a member of this company')
  })

  it('membro não encontrado', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValueOnce(Role.OWNER) // requester
      .mockResolvedValueOnce(null) // member

    await expect(CompanyService.removeMember('c1', 'm1', 'r1'))
      .rejects.toThrow('Member not found in this company')
  })

  it('remove MEMBER com OWNER e limpa activeCompanyId quando ativo na mesma empresa', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValueOnce(Role.OWNER) // requester
      .mockResolvedValueOnce(Role.MEMBER) // member
    const del = vi.spyOn(MembershipRepository, 'delete').mockResolvedValue(undefined as any)
    const clear = vi.spyOn(UserRepository, 'clearActiveCompany').mockResolvedValue({} as any)
    vi.spyOn(UserRepository, 'findById').mockResolvedValue({
      id: 'm1',
      email: 'm1@example.com',
      name: 'member',
      activeCompanyId: 'c1',
      createdAt: new Date(),
      updatedAt: new Date(),
      memberships: []
    } as any)

    await CompanyService.removeMember('c1', 'm1', 'r1')

    expect(del).toHaveBeenCalledWith('m1', 'c1')
    expect(clear).toHaveBeenCalledWith('m1')
  })

  it('não limpa activeCompanyId quando usuário está ativo em outra empresa', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValueOnce(Role.OWNER) // requester
      .mockResolvedValueOnce(Role.MEMBER) // member
    const del = vi.spyOn(MembershipRepository, 'delete').mockResolvedValue(undefined as any)
    const clear = vi.spyOn(UserRepository, 'clearActiveCompany').mockResolvedValue({} as any)
    vi.spyOn(UserRepository, 'findById').mockResolvedValue({
      id: 'm1',
      email: 'm1@example.com',
      name: 'member',
      activeCompanyId: 'c2',
      createdAt: new Date(),
      updatedAt: new Date(),
      memberships: []
    } as any)

    await CompanyService.removeMember('c1', 'm1', 'r1')

    expect(del).toHaveBeenCalledWith('m1', 'c1')
    expect(clear).not.toHaveBeenCalled()
  })
})