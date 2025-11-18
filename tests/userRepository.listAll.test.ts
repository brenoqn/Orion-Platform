import { describe, it, expect, vi, beforeEach } from 'vitest'

describe('UserRepository.getUserCompanies - lista global com userRole', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('retorna empresas com userRole apenas quando há vínculo', async () => {
    vi.mock('../api/config/database', () => ({
      prisma: {
        company: {
          findMany: vi.fn().mockResolvedValue([
            { id: 'c1', name: 'A', memberships: [{ userId: 'u1', role: 'OWNER' }] },
            { id: 'c2', name: 'B', memberships: [] },
          ]),
          count: vi.fn().mockResolvedValue(2)
        }
      }
    }))

    const { UserRepository } = await import('../api/repositories/userRepository')
    const res = await UserRepository.getUserCompanies('u1', 1, 10)

    expect(res.total).toBe(2)
    expect(res.companies).toHaveLength(2)
    const c1 = res.companies.find((c: any) => c.id === 'c1')
    const c2 = res.companies.find((c: any) => c.id === 'c2')
    expect(c1.userRole).toBe('OWNER')
    expect(c2.userRole).toBeNull()
  })
})