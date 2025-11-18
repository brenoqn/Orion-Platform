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

  it('retorna convite pendente existente como duplicado', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValue(Role.OWNER)
    vi.spyOn(UserRepository, 'findByEmail').mockResolvedValue(null as any)
    vi.spyOn(InviteRepository, 'findAnyByEmailAndCompany').mockResolvedValue({ id: 'i1', status: InviteStatus.PENDING, senderId: 'u1', role: Role.MEMBER } as any)
    const revoke = vi.spyOn(InviteRepository, 'revokePendingInvites').mockResolvedValue(undefined as any)
    const create = vi.spyOn(InviteRepository, 'create').mockResolvedValue({ id: 'i2' } as any)
    const update = vi.spyOn(InviteRepository, 'updateInviteByEmailCompany').mockResolvedValue({ id: 'i3' } as any)

    const res = await InviteService.createInvite('c1', 'u1', 'e@example.com', Role.MEMBER)
    expect(res.alreadySent).toBe(true)
    expect(res.invite.id).toBe('i1')
    expect(revoke).not.toHaveBeenCalled()
    expect(create).not.toHaveBeenCalled()
    expect(update).not.toHaveBeenCalled()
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

  it('atualiza convite PENDING quando role é diferente', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValue(Role.ADMIN)
    vi.spyOn(UserRepository, 'findByEmail').mockResolvedValue(null as any)
    vi.spyOn(InviteRepository, 'findAnyByEmailAndCompany').mockResolvedValue({ id: 'i1', status: InviteStatus.PENDING, senderId: 'u2', role: Role.MEMBER } as any)
    const update = vi.spyOn(InviteRepository, 'updateInviteByEmailCompany').mockResolvedValue({ id: 'i-upd' } as any)

    const res = await InviteService.createInvite('c1', 'u2', 'e@example.com', Role.ADMIN)
    expect(res.wasUpdated).toBe(true)
    expect(res.alreadySent).toBe(false)
    expect(res.invite.id).toBe('i-upd')
    expect(update).toHaveBeenCalled()
  })

  it('atualiza convite PENDING quando sender é diferente', async () => {
    vi.spyOn(MembershipRepository, 'getUserRole').mockResolvedValue(Role.OWNER)
    vi.spyOn(UserRepository, 'findByEmail').mockResolvedValue(null as any)
    vi.spyOn(InviteRepository, 'findAnyByEmailAndCompany').mockResolvedValue({ id: 'i1', status: InviteStatus.PENDING, senderId: 'uA', role: Role.MEMBER } as any)
    const update = vi.spyOn(InviteRepository, 'updateInviteByEmailCompany').mockResolvedValue({ id: 'i-upd2' } as any)

    const res = await InviteService.createInvite('c1', 'uB', 'e@example.com', Role.MEMBER)
    expect(res.wasUpdated).toBe(true)
    expect(res.alreadySent).toBe(false)
    expect(res.invite.id).toBe('i-upd2')
    expect(update).toHaveBeenCalled()
  })
})