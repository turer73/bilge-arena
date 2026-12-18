import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

const { mockGetUser, mockInsert, mockRateLimitCheck } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockInsert: vi.fn(),
  mockRateLimitCheck: vi.fn(async () => ({ success: true })),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({ auth: { getUser: mockGetUser } })),
}))
vi.mock('@/lib/supabase/service-role', () => ({
  createServiceRoleClient: vi.fn(() => ({
    from: vi.fn((table: string) => {
      if (table !== 'tyt_hard_pilot_responses') throw new Error(`unexpected table ${table}`)
      return { insert: mockInsert }
    }),
  })),
}))
vi.mock('@/lib/utils/rate-limit', () => ({
  createRateLimiter: vi.fn(() => ({ check: mockRateLimitCheck })),
}))

import { POST } from '../route'

const answers = Array.from({ length: 20 }, (_, i) => ({
  cevap: i % 6 === 5 ? null : 'ABCDE'[i % 5],
  sure_dk: i % 4 === 0 ? null : 3,
  zorluk: (i % 5) + 1,
  tahmin: i === 2,
  hatali: i === 7,
}))
const feedback = { kiyas_deneme: 'daha_zor', kiyas_uzman: 'cozmedim', en_iyi: 3, en_kotu: null, neden: 'Güzel sorular' }

function makePost(body: unknown, raw = false) {
  return new Request('http://localhost/api/pilot/tyt-zor', {
    method: 'POST',
    headers: { 'x-forwarded-for': '1.2.3.4', 'Content-Type': 'application/json' },
    body: raw ? (body as string) : JSON.stringify(body),
  })
}

describe('POST /api/pilot/tyt-zor', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    process.env.TYT_HARD_PILOT_ENABLED = 'true'
    process.env.TYT_HARD_PILOT_PDF_URL = 'https://example.com/pilot.pdf'
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockInsert.mockResolvedValue({ error: null })
    mockRateLimitCheck.mockResolvedValue({ success: true })
  })
  afterEach(() => {
    delete process.env.TYT_HARD_PILOT_ENABLED
    delete process.env.TYT_HARD_PILOT_PDF_URL
  })

  it('pilot kapalıyken 404 döner ve yazmaz', async () => {
    delete process.env.TYT_HARD_PILOT_ENABLED
    const res = await POST(makePost({ answers, feedback }) as never)
    expect(res.status).toBe(404)
    expect(mockInsert).not.toHaveBeenCalled()
  })

  it('IP sınırı aşılınca 429 döner', async () => {
    mockRateLimitCheck.mockResolvedValueOnce({ success: false, retryAfter: 30 } as never)
    const res = await POST(makePost({ answers, feedback }) as never)
    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('30')
  })

  it('girişsiz isteği 401 ile reddeder', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    const res = await POST(makePost({ answers, feedback }) as never)
    expect(res.status).toBe(401)
    expect(mockInsert).not.toHaveBeenCalled()
  })

  it('kullanıcı sınırı aşılınca 429 döner', async () => {
    mockRateLimitCheck
      .mockResolvedValueOnce({ success: true })
      .mockResolvedValueOnce({ success: false } as never)
    const res = await POST(makePost({ answers, feedback }) as never)
    expect(res.status).toBe(429)
    expect(res.headers.get('Retry-After')).toBe('60')
  })

  it('bozuk JSON ve eksik cevabı 400 ile reddeder', async () => {
    expect((await POST(makePost('{', true) as never)).status).toBe(400)
    expect((await POST(makePost({ answers: answers.slice(1), feedback }) as never)).status).toBe(400)
    expect(mockInsert).not.toHaveBeenCalled()
  })

  it('geçerli cevabı kullanıcı adına kaydeder', async () => {
    const res = await POST(makePost({ answers, feedback }) as never)
    expect(res.status).toBe(201)
    expect(mockInsert).toHaveBeenCalledWith({ user_id: 'u1', answers, feedback })
  })

  it('ikinci gönderimi 409, diğer hataları 500 ile döner', async () => {
    mockInsert.mockResolvedValueOnce({ error: { code: '23505' } })
    expect((await POST(makePost({ answers, feedback }) as never)).status).toBe(409)
    mockInsert.mockResolvedValueOnce({ error: { code: '42P01' } })
    expect((await POST(makePost({ answers, feedback }) as never)).status).toBe(500)
  })
})
