import { describe, it, expect, vi, beforeEach } from 'vitest'
import { InviteService } from '../api/services/inviteService'
import { InviteRepository } from '../api/repositories/inviteRepository'
import { MembershipRepository } from '../api/repositories/membershipRepository'
import { UserRepository } from '../api/repositories/userRepository'
import { InviteStatus, Role } from '../api/types'

describe('InviteService', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('revoga convites pendentes duplicados e cria novo', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValue(Role.OWNER)
    vi.spyOn(UserRepository, 'findByEmail').mockResolvedValue(null as any)
    vi.spyOn(InviteRepository, 'findByEmailAndCompany').mockResolvedValue({ id: 'i1' } as any)
    const revoke = vi.spyOn(InviteRepository, 'revokePendingInvites').mockResolvedValue(undefined as any)
    const create = vi.spyOn(InviteRepository, 'create').mockResolvedValue({ id: 'i2' } as any)

    const res = await InviteService.createInvite('c1', 'u1', 'e@example.com', Role.MEMBER)
    expect(revoke).toHaveBeenCalledWith('e@example.com', 'c1')
    expect(create).toHaveBeenCalled()
    expect(res.id).toBe('i2')
  })

  it('expira convite vencido e lança erro', async () => {
    const past = new Date(Date.now() - 1000)
    vi.spyOn(InviteRepository, 'findByToken').mockResolvedValue({ id: 'i1', email: 'e@example.com', companyId: 'c1', status: InviteStatus.PENDING, expiresAt: past } as any)
    const update = vi.spyOn(InviteRepository, 'updateStatus').mockResolvedValue(undefined as any)

    await expect(InviteService.acceptInvite('token123'))
      .rejects.toThrow('Invite has expired')
    expect(update).toHaveBeenCalledWith('i1', InviteStatus.EXPIRED)
  })

  it('aceita convite quando usuário já é membro', async () => {
    const future = new Date(Date.now() + 60_000)
    vi.spyOn(InviteRepository, 'findByToken').mockResolvedValue({ id: 'i1', email: 'e@example.com', companyId: 'c1', status: InviteStatus.PENDING, expiresAt: future } as any)
    vi.spyOn(UserRepository, 'findByEmail').mockResolvedValue({ id: 'u1' } as any)
    vi.spyOn(MembershipRepository, 'findByUserAndCompany').mockResolvedValue({ id: 'm1' } as any)
    const update = vi.spyOn(InviteRepository, 'updateStatus').mockResolvedValue(undefined as any)

    const user = await InviteService.acceptInvite('token123')
    expect(user.id).toBe('u1')
    expect(update).toHaveBeenCalledWith('i1', InviteStatus.ACCEPTED)
  })
})