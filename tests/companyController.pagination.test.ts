import { describe, it, expect, vi, beforeEach } from 'vitest'

import { ResponseUtils } from '../api/utils/response'
import { CompanyService } from '../api/services/companyService'

function mockRes() {
  const res: any = {}
  res.status = vi.fn().mockReturnValue(res)
  res.json = vi.fn().mockReturnValue(res)
  return res
}

describe('CompanyController.getCompanies - paginação', () => {
  beforeEach(() => {
    vi.restoreAllMocks()
    delete (process as any).env.DEFAULT_PAGE_LIMIT
    delete (process as any).env.MAX_PAGE_LIMIT
  })

  it('retorna resposta paginada válida com page/limit', async () => {
    const { CompanyController } = await import('../api/controllers/companyController')

    vi.spyOn(CompanyService, 'getUserCompanies').mockResolvedValue({
      companies: [{ id: 'c1' }, { id: 'c2' }] as any,
      total: 25
    })

    const req: any = { user: { userId: 'u1' }, query: { page: '2', limit: '10' } }
    const res = mockRes()

    await CompanyController.getCompanies(req, res)

    expect(res.json).toHaveBeenCalled()
    const payload = (res.json as any).mock.calls[0][0]
    expect(payload.success).toBe(true)
    expect(payload.data.page).toBe(2)
    expect(payload.data.limit).toBe(10)
    expect(payload.data.total).toBe(25)
    expect(payload.data.totalPages).toBe(Math.ceil(25 / 10))
    expect(payload.data.data.length).toBe(2)
  })

  it('retorna 400 para parâmetros inválidos', async () => {
    const { CompanyController } = await import('../api/controllers/companyController')

    const req: any = { user: { userId: 'u1' }, query: { page: '0', limit: '0' } }
    const res = mockRes()

    await CompanyController.getCompanies(req, res)

    expect(res.status).toHaveBeenCalledWith(400)
    expect(res.json).toHaveBeenCalled()
    const payload = (res.json as any).mock.calls[0][0]
    expect(payload.success).toBe(false)
  })

  it('aplica clamp no limit acima do máximo', async () => {
    vi.resetModules()
    ;(process as any).env.MAX_PAGE_LIMIT = '15'
    vi.mock('../api/repositories/userRepository', () => ({
      UserRepository: {
        getUserCompanies: vi.fn().mockResolvedValue({
          companies: Array.from({ length: 15 }, (_, i) => ({ id: `c${i}` })) as any,
          total: 100
        })
      }
    }))
    const { CompanyController } = await import('../api/controllers/companyController')
    const { UserRepository } = await import('../api/repositories/userRepository')

    const req: any = { user: { userId: 'u1' }, query: { page: '1', limit: '999' } }
    const res = mockRes()

    await CompanyController.getCompanies(req, res)

    expect(res.json).toHaveBeenCalled()
    const fn = (UserRepository.getUserCompanies as any)
    expect(fn).toHaveBeenCalled()
    const args = fn.mock.calls[0]
    expect(args[1]).toBe(1)
    expect(args[2]).toBe(15)
  })

  it('usa DEFAULT_PAGE_LIMIT quando limit não é fornecido', async () => {
    vi.resetModules()
    ;(process as any).env.DEFAULT_PAGE_LIMIT = '12'
    vi.mock('../api/repositories/userRepository', () => ({
      UserRepository: {
        getUserCompanies: vi.fn().mockResolvedValue({
          companies: Array.from({ length: 12 }, (_, i) => ({ id: `c${i}` })) as any,
          total: 36
        })
      }
    }))
    const { CompanyController } = await import('../api/controllers/companyController')
    const { UserRepository } = await import('../api/repositories/userRepository')

    const req: any = { user: { userId: 'u1' }, query: { page: '1' } }
    const res = mockRes()

    await CompanyController.getCompanies(req, res)

    expect(res.json).toHaveBeenCalled()
    const fn = (UserRepository.getUserCompanies as any)
    expect(fn).toHaveBeenCalled()
    const args = fn.mock.calls[0]
    expect(args[1]).toBe(1)
    expect(args[2]).toBe(12)
  })
})