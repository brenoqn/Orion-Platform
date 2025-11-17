import { describe, it, expect, beforeAll } from 'vitest'

describe('AuthUtils', async () => {
  let AuthUtils: typeof import('../api/utils/auth').AuthUtils

  beforeAll(async () => {
    process.env.JWT_SECRET = 'test-secret'
    process.env.JWT_REFRESH_SECRET = 'test-refresh-secret'
    const mod = await import('../api/utils/auth')
    AuthUtils = mod.AuthUtils
  })

  it('hashes and compares password', () => {
    const plain = 'password123'
    const hashed = AuthUtils.hashPassword(plain)
    expect(hashed).toBeTypeOf('string')
    expect(AuthUtils.comparePassword(plain, hashed)).toBe(true)
  })

  it('generates and verifies tokens', () => {
    const payload = { userId: 'u1', email: 'e@example.com' }
    const { accessToken, refreshToken } = AuthUtils.generateTokens(payload as any)
    expect(accessToken).toBeTypeOf('string')
    expect(refreshToken).toBeTypeOf('string')
    const decodedAccess = AuthUtils.verifyAccessToken(accessToken)
    const decodedRefresh = AuthUtils.verifyRefreshToken(refreshToken)
    expect(decodedAccess.userId).toBe('u1')
    expect(decodedRefresh.email).toBe('e@example.com')
  })
})