import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CompanyService } from '../api/services/companyService'
import { UserRepository } from '../api/repositories/userRepository'

describe('CompanyService.selectCompany', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
  })

  it('retorna 403 quando usuário não é membro', async () => {
    vi.spyOn(UserRepository, 'isMemberOfCompany').mockResolvedValue(false)

    await expect(CompanyService.selectCompany('u1', 'c1'))
      .rejects.toThrow('User is not a member of this company')
  })
})