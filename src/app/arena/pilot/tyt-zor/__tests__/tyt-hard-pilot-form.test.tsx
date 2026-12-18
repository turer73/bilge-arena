import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { TytHardPilotForm } from '../tyt-hard-pilot-form'

const fetchMock = vi.fn()

async function fillDifficulty(user: ReturnType<typeof userEvent.setup>, skip?: number) {
  for (let i = 1; i <= 20; i += 1) {
    if (i === skip) continue
    await user.selectOptions(screen.getByLabelText(`Soru ${i} zorluk`), '4')
  }
}

describe('TytHardPilotForm', () => {
  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })
  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('zorluğu boş soruları sayar ve göndermez', async () => {
    const user = userEvent.setup()
    render(<TytHardPilotForm />)
    await fillDifficulty(user, 7)
    await user.click(screen.getByRole('button', { name: 'Cevaplarımı gönder' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Şu soruların zorluğunu işaretle: 7')
    expect(fetchMock).not.toHaveBeenCalled()
  })

  it('cevapları gönderir ve teşekkür eder', async () => {
    fetchMock.mockResolvedValue({ ok: true, status: 201 })
    const user = userEvent.setup()
    render(<TytHardPilotForm />)
    await fillDifficulty(user)
    await user.selectOptions(screen.getByLabelText('Soru 1 cevap'), 'C')
    await user.type(screen.getByLabelText('Soru 1 süre'), '6')
    await user.click(screen.getByLabelText('Soru 2 tahmin'))
    await user.click(screen.getByLabelText('Soru 3 hatalı'))
    await user.selectOptions(screen.getByLabelText(/Dershanede/), 'daha_zor')
    await user.selectOptions(screen.getByLabelText(/Uzman/), 'cozmedim')
    await user.type(screen.getByLabelText('En iyi soru numarası'), '12')
    await user.type(screen.getByLabelText('En kötü soru numarası'), '5')
    await user.type(screen.getByLabelText('Nedeni (isteğe bağlı)'), 'uzun')
    await user.click(screen.getByRole('button', { name: 'Cevaplarımı gönder' }))

    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('Cevapların alındı'))
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe('/api/pilot/tyt-zor')
    const body = JSON.parse(init.body)
    expect(body.answers).toHaveLength(20)
    expect(body.answers[0]).toEqual({ cevap: 'C', sure_dk: 6, zorluk: 4, tahmin: false, hatali: false })
    expect(body.answers[1]).toMatchObject({ cevap: null, sure_dk: null, tahmin: true })
    expect(body.answers[2]).toMatchObject({ hatali: true })
    expect(body.feedback).toEqual({ kiyas_deneme: 'daha_zor', kiyas_uzman: 'cozmedim', en_iyi: 12, en_kotu: 5, neden: 'uzun' })
  })

  it('daha önce gönderildiyse de teşekkür eder', async () => {
    fetchMock.mockResolvedValue({ ok: false, status: 409 })
    const user = userEvent.setup()
    render(<TytHardPilotForm />)
    await fillDifficulty(user)
    await user.click(screen.getByRole('button', { name: 'Cevaplarımı gönder' }))
    await waitFor(() => expect(screen.getByRole('status')).toBeInTheDocument())
  })

  it('geçersiz, sunucu ve bağlantı hatalarını gösterir', async () => {
    const user = userEvent.setup()
    render(<TytHardPilotForm />)
    await fillDifficulty(user)
    const send = screen.getByRole('button', { name: 'Cevaplarımı gönder' })

    fetchMock.mockResolvedValueOnce({ ok: false, status: 400 })
    await user.click(send)
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Bazı alanlar geçersiz'))

    fetchMock.mockResolvedValueOnce({ ok: false, status: 500 })
    await user.click(send)
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('kaydedilemedi'))

    fetchMock.mockRejectedValueOnce(new Error('offline'))
    await user.click(send)
    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Bağlantı kurulamadı'))
  })
})
