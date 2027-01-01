import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { signUnsubscribeToken, unsubscribeUrl, verifyUnsubscribeToken } from '../unsubscribe'

const USER = '00000000-0000-4000-8000-000000000001'
const OTHER = '00000000-0000-4000-8000-000000000002'

describe('unsubscribe token', () => {
  beforeEach(() => {
    vi.stubEnv('QUESTION_GRADING_SECRET', 'a'.repeat(32))
    vi.stubEnv('NEXT_PUBLIC_SITE_URL', 'https://bilgearena.com')
  })
  afterEach(() => vi.unstubAllEnvs())

  it('round-trips the user id through the emailed link', () => {
    const url = new URL(unsubscribeUrl(USER)!)
    expect(url.origin + url.pathname).toBe('https://bilgearena.com/e-posta-tercihi')
    expect(verifyUnsubscribeToken(url.searchParams.get('t'))).toBe(USER)
  })

  it('rejects a signature moved to another user', () => {
    const signature = signUnsubscribeToken(USER)!.split('.')[1]
    expect(verifyUnsubscribeToken(`${OTHER}.${signature}`)).toBeNull()
  })

  it.each([undefined, null, '', USER, `${USER}.`, `${USER}.${'A'.repeat(43)}`, [USER]])('rejects %j', (raw) => {
    expect(verifyUnsubscribeToken(raw)).toBeNull()
  })

  it('rejects a token signed with another secret', () => {
    const token = signUnsubscribeToken(USER)
    vi.stubEnv('QUESTION_GRADING_SECRET', 'b'.repeat(32))
    expect(verifyUnsubscribeToken(token)).toBeNull()
  })

  it('creates no link in production without a secret', () => {
    vi.stubEnv('NODE_ENV', 'production')
    for (const name of ['QUESTION_GRADING_SECRET', 'ACTIVATION_REWARD_SECRET', 'SUPABASE_SERVICE_KEY', 'SUPABASE_SERVICE_ROLE_KEY']) {
      vi.stubEnv(name, '')
    }
    expect(unsubscribeUrl(USER)).toBeNull()
  })
})
