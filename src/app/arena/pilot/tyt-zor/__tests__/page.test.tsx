import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

const { mockGetUser, mockRedirect } = vi.hoisted(() => ({
  mockGetUser: vi.fn(),
  mockRedirect: vi.fn((path: string) => {
    throw new Error(`NEXT_REDIRECT:${path}`)
  }),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: vi.fn(async () => ({ auth: { getUser: mockGetUser } })),
}))
vi.mock('next/navigation', () => ({ redirect: mockRedirect }))
vi.mock('next/server', () => ({ connection: vi.fn(async () => undefined) }))

import Page from '../page'

const ENV_KEYS = ['TYT_HARD_PILOT_ENABLED', 'TYT_HARD_PILOT_PDF_URL', 'TYT_HARD_PILOT_FORM_URL'] as const

describe('TYT zor soru pilot sayfası', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockGetUser.mockResolvedValue({ data: { user: { id: 'u1' } } })
  })
  afterEach(() => {
    cleanup()
    for (const key of ENV_KEYS) delete process.env[key]
  })

  it('girişsiz kullanıcıyı giriş sayfasına yollar', async () => {
    mockGetUser.mockResolvedValue({ data: { user: null } })
    await expect(Page()).rejects.toThrow('NEXT_REDIRECT:/giris?redirect=/arena/pilot/tyt-zor')
  })

  it('bağlantılar yokken kapalı mesajı gösterir', async () => {
    render(await Page())
    expect(screen.getByRole('heading', { name: 'Bu deneme şu an kapalı' })).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Soruları aç (PDF)' })).not.toBeInTheDocument()
  })

  it('açıkken PDF ve form bağlantılarını gösterir', async () => {
    process.env.TYT_HARD_PILOT_ENABLED = 'true'
    process.env.TYT_HARD_PILOT_PDF_URL = 'https://example.com/pilot.pdf'
    process.env.TYT_HARD_PILOT_FORM_URL = 'https://example.com/form'
    render(await Page())
    expect(screen.getByRole('link', { name: 'Soruları aç (PDF)' })).toHaveAttribute('href', 'https://example.com/pilot.pdf')
    expect(screen.getByRole('link', { name: 'Sonuç formunu doldur' })).toHaveAttribute('href', 'https://example.com/form')
  })
})
