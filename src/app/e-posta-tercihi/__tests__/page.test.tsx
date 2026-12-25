import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'

const { verify, maybeSingle } = vi.hoisted(() => ({ verify: vi.fn(), maybeSingle: vi.fn() }))

vi.mock('@/lib/email/unsubscribe', () => ({ verifyUnsubscribeToken: verify }))
vi.mock('@/lib/supabase/service-role', () => ({
  createServiceRoleClient: () => ({
    from: () => ({ select: () => ({ eq: () => ({ is: () => ({ maybeSingle }) }) }) }),
  }),
}))

import Page from '../page'

const show = async (params: { t?: string; hata?: string }) =>
  render(await Page({ searchParams: Promise.resolve(params) }))

const field = (name: string) => document.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value

describe('e-posta tercihi sayfası', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.spyOn(console, 'error').mockImplementation(() => {})
    verify.mockReturnValue('user-1')
  })
  afterEach(cleanup)

  it('açıkken kapatma düğmesini gösterir, açılışta bir şey değiştirmez', async () => {
    maybeSingle.mockResolvedValue({ data: { notifications: true }, error: null })
    await show({ t: 'token' })
    expect(screen.getByRole('button', { name: 'E-postaları kapat' })).toBeInTheDocument()
    expect(document.querySelector('form')).toHaveAttribute('action', '/api/email/unsubscribe')
    expect(document.querySelector('form')).toHaveAttribute('method', 'post')
    expect([field('t'), field('secim')]).toEqual(['token', 'kapat'])
  })

  it('kapalıyken durumu söyler ve yeniden açmayı sunar', async () => {
    maybeSingle.mockResolvedValue({ data: { notifications: false }, error: null })
    await show({ t: 'token' })
    expect(screen.getByRole('heading', { name: 'Haftalık özet e-postası kapalı' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Yeniden aç' })).toBeInTheDocument()
    expect(field('secim')).toBe('ac')
  })

  it('kayıt başarısızsa kapandı demez', async () => {
    maybeSingle.mockResolvedValue({ data: { notifications: true }, error: null })
    await show({ t: 'token', hata: '1' })
    expect(screen.getByRole('alert')).toHaveTextContent('kaydedilemedi')
    expect(screen.getByRole('button', { name: 'E-postaları kapat' })).toBeInTheDocument()
  })

  it('geçersiz bağlantıda veritabanına sormaz ve düğme göstermez', async () => {
    verify.mockReturnValue(null)
    await show({ t: 'bozuk' })
    expect(screen.getByRole('heading', { name: 'Bu bağlantı geçerli değil' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
    expect(maybeSingle).not.toHaveBeenCalled()
  })

  it('okuma hatasında düğme göstermez', async () => {
    maybeSingle.mockResolvedValue({ data: null, error: { code: '57014' } })
    await show({ t: 'token' })
    expect(screen.getByRole('heading', { name: 'Tercihin şu an okunamıyor' })).toBeInTheDocument()
    expect(screen.queryByRole('button')).not.toBeInTheDocument()
  })
})
