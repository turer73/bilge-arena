import { beforeEach, describe, expect, it, vi } from 'vitest'

const { getOpenLevels, check } = vi.hoisted(() => ({ getOpenLevels: vi.fn(), check: vi.fn() }))
vi.mock('@/lib/questions/level-availability', () => ({ getOpenLevels }))
vi.mock('@/lib/supabase/service-role', () => ({ createServiceRoleClient: () => ({}) }))
vi.mock('@/lib/utils/rate-limit', () => ({ createRateLimiter: () => ({ check }) }))

import { GET } from '../route'

const get = (query: string) => GET(new Request(`http://localhost/api/questions/levels?${query}`) as never)

describe('GET /api/questions/levels', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    check.mockResolvedValue({ success: true })
    getOpenLevels.mockResolvedValue([1, 2, 3])
  })

  it('yalnız açık seviyeleri döner ve paylaşımlı önbelleğe izin verir', async () => {
    const res = await get('game=matematik&examRef=TYT&category=sayilar')
    expect(await res.json()).toEqual({ levels: [1, 2, 3] })
    expect(res.headers.get('Cache-Control')).toContain('s-maxage=600')
    expect(getOpenLevels).toHaveBeenCalledWith({}, 'matematik', expect.objectContaining({ examRef: 'TYT', category: 'sayilar' }))
  })

  it.each(['', 'game=x', 'game=matematik&examRef=XYZ', 'game=matematik&category=tarih'])('geçersiz kapsam (%s) 400', async (query) => {
    expect((await get(query)).status).toBe(400)
    expect(getOpenLevels).not.toHaveBeenCalled()
  })

  it('okuma hatası önbelleğe alınmayan 503 olur', async () => {
    getOpenLevels.mockRejectedValue(new Error('x'))
    const res = await get('game=matematik')
    expect(res.status).toBe(503)
    expect(res.headers.get('Cache-Control')).toBe('no-store')
  })

  it('istek sınırında 429', async () => {
    check.mockResolvedValue({ success: false, retryAfter: 9 })
    expect((await get('game=matematik')).status).toBe(429)
  })
})
