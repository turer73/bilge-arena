import { beforeEach, describe, expect, it, vi } from 'vitest'

const { update, eq, is, maybeSingle, check } = vi.hoisted(() => ({
  update: vi.fn(),
  eq: vi.fn(),
  is: vi.fn(),
  maybeSingle: vi.fn(),
  check: vi.fn(),
}))

vi.mock('@/lib/supabase/service-role', () => ({
  createServiceRoleClient: () => ({
    from: (table: string) => {
      if (table !== 'profiles') throw new Error(`unexpected table ${table}`)
      return { update }
    },
  }),
}))
vi.mock('@/lib/utils/rate-limit', () => ({ createRateLimiter: () => ({ check }) }))

import { signUnsubscribeToken } from '@/lib/email/unsubscribe'
import { POST } from '../route'

const USER = '00000000-0000-4000-8000-000000000001'
const token = signUnsubscribeToken(USER)!

function post(fields: Record<string, string>) {
  return POST(new Request('https://bilgearena.com/api/email/unsubscribe', {
    method: 'POST',
    body: new URLSearchParams(fields),
  }))
}

describe('POST /api/email/unsubscribe', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    check.mockResolvedValue({ success: true })
    update.mockReturnValue({ eq })
    eq.mockReturnValue({ is })
    is.mockReturnValue({ select: () => ({ maybeSingle }) })
    maybeSingle.mockResolvedValue({ data: { id: USER }, error: null })
  })

  it.each([['kapat', false], ['ac', true]])('saves "%s" only for the signed user', async (secim, notifications) => {
    const res = await post({ t: token, secim })
    expect(update).toHaveBeenCalledWith({ notifications })
    expect(eq).toHaveBeenCalledWith('id', USER)
    expect(is).toHaveBeenCalledWith('deleted_at', null)
    expect(res.status).toBe(303)
    expect(res.headers.get('Location')).toBe(`/e-posta-tercihi?t=${token}`)
  })

  it.each([
    { secim: 'kapat' },
    { t: `${USER}.${'A'.repeat(43)}`, secim: 'kapat' },
    { t: token, secim: 'sil' },
  ])('changes nothing for %j', async (fields) => {
    const res = await post(fields as Record<string, string>)
    expect(update).not.toHaveBeenCalled()
    expect(res.headers.get('Location')).toBe('/e-posta-tercihi')
  })

  it.each([
    { data: null, error: { code: '57014' } },
    { data: null, error: null },
  ])('tells the user when the choice was not saved: %j', async (result) => {
    maybeSingle.mockResolvedValue(result)
    const res = await post({ t: token, secim: 'kapat' })
    expect(res.headers.get('Location')).toBe(`/e-posta-tercihi?t=${token}&hata=1`)
  })

  it('shows the page warning instead of raw JSON over the rate limit', async () => {
    check.mockResolvedValue({ success: false, retryAfter: 30 })
    const res = await post({ t: token, secim: 'kapat' })
    expect(res.status).toBe(303)
    expect(res.headers.get('Location')).toBe(`/e-posta-tercihi?t=${token}&hata=1`)
    expect(update).not.toHaveBeenCalled()
  })
})
