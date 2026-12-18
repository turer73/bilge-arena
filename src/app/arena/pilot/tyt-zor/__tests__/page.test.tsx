import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

const { mockGetUser, mockRedirect, mockMaybeSingle } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockMaybeSingle: vi.fn(),
  mockRedirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`)
  }),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({
    auth: { getUser: mockGetUser },
    from: vi.fn(() => ({ select: vi.fn(() => ({ eq: vi.fn(() => ({ maybeSingle: mockMaybeSingle })) })) })),
  })),
}))
vi.mock('next/navigation', () => ({ redirect: mockRedirect }))
vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }))

import Page from '../page'

describe('TYT zor soru pilot sayfası', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
    mockMaybeSingle.mockResolvedValue({ data: null })
  })
  afterEach(() => {
    cleanup()
    delete process.env.TYT_HARD_PILOT_ENABLED
    delete process.env.TYT_HARD_PILOT_PDF_URL
  })

  it('girişsiz kullanıcıyı giriş sayfasına yollar', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(Page()).rejects.toThrow('NEXT_REDIRECT:/giris?redirect=/arena/pilot/tyt-zor')
  })

  it('bağlantı yokken kapalı mesajı gösterir', async () => {
    render(await Page())
    expect(screen.getByRole('heading', { name: 'Bu deneme şu an kapalı' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Soruları aç (PDF)' })).not.toBeInTheDocument()
  })

  it('açıkken PDF bağlantısını ve cevap formunu gösterir', async () => {
    process.env.TYT_HARD_PILOT_ENABLED = 'true'
    process.env.TYT_HARD_PILOT_PDF_URL = 'https://example.com/pilot.pdf'
    render(await Page())
    expect(screen.getByRole('link', { name: 'Soruları aç (PDF)' })).toHaveAttribute('href', 'https://example.com/pilot.pdf')
    expect(screen.getByRole('form', { name: 'Deneme cevapları' })).toBeInTheDocument()
  })

  it('daha önce gönderen öğrenciye teşekkür eder', async () => {
    process.env.TYT_HARD_PILOT_ENABLED = 'true'
    process.env.TYT_HARD_PILOT_PDF_URL = 'https://example.com/pilot.pdf'
    mockMaybeSingle.mockResolvedValue({ data: { user_id: 'u1' } })
    render(await Page())
    expect(screen.getByRole('status')).toHaveTextContent('Cevapların alındı')
    expect(screen.queryByRole('form', { name: 'Deneme cevapları' })).not.toBeInTheDocument()
  })
})
