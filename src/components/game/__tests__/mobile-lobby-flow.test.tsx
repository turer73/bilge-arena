import { useState } from 'react'
import { act, fireEvent, render, screen, within } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { MobileLobbyFlow } from '../mobile-lobby-flow'
import { MODES, type QuizMode } from '@/lib/constants/modes'

function FlowHarness({
  initialCategory = null,
  initialDifficulty = null,
  initialMode = 'classic',
  onStart = vi.fn(),
  startBlocked = false,
  startBlockedLabel,
  startHref,
  startLabel,
  openLevels,
}: {
  openLevels?: readonly number[] | null
  initialCategory?: string | null
  initialDifficulty?: number | null
  initialMode?: string
  onStart?: () => void
  startBlocked?: boolean
  startBlockedLabel?: string
  startHref?: string
  startLabel?: string
}) {
  const [mode, setMode] = useState<QuizMode>(MODES.find((item) => item.id === initialMode) ?? MODES[0])
  const [category, setCategory] = useState<string | null>(initialCategory)
  const [difficulty, setDifficulty] = useState<number | null>(initialDifficulty)
  const [examRef, setExamRef] = useState<string | null>('TYT')

  return (
    <MobileLobbyFlow
      game="matematik"
      selectedMode={mode.id}
      onSelectMode={setMode}
      selectedCategory={category}
      onSelectCategory={setCategory}
      selectedDifficulty={difficulty}
      onSelectDifficulty={setDifficulty}
      selectedExamRef={examRef}
      onSelectExamRef={setExamRef}
      onStart={onStart}
      startBlocked={startBlocked}
      startBlockedLabel={startBlockedLabel}
      startHref={startHref}
      startLabel={startLabel}
      openLevels={openLevels}
    />
  )
}

describe('MobileLobbyFlow', () => {
  it('hazırlanan seviyeyi kapalı gösterir, karma seçimi açık bırakır', () => {
    render(<FlowHarness openLevels={[2]} />)
    fireEvent.click(within(screen.getByTestId('mobile-lobby-flow')).getByRole('button', { name: 'Seviye seç: Karma' }))
    const dialog = within(screen.getByRole('dialog', { name: 'Zorluk' }))
    expect(dialog.getByRole('button', { name: /Uzman.*Hazırlanıyor/ })).toBeDisabled()
    expect(dialog.getByRole('button', { name: /Orta/ })).toBeEnabled()
    expect(dialog.getByRole('button', { name: /Karma/ })).toBeEnabled()
  })

  it('offers reading settings before starting and shows the selected scope beside the start action', () => {
    Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
      configurable: true,
      value: function(this: HTMLDialogElement) { this.setAttribute('open', '') },
    })
    render(<FlowHarness initialCategory="sayilar" />)
    const start = screen.getByRole('button', { name: 'Başla · 10 soru' })
    const scope = screen.getByRole('button', { name: 'Kapsam seç: TYT' })
    expect(start.compareDocumentPosition(scope) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    expect(start.parentElement).toHaveTextContent('TYT')
    expect(start.parentElement).toHaveTextContent('Sayılar')
    fireEvent.click(screen.getByRole('button', { name: 'Yazı boyutu ayarları' }))
    expect(screen.getByRole('dialog', { name: 'Okuma ayarları' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Hazırlığa dön' })).toBeInTheDocument()
  })
  it('başlatmadan önce seçili modun soru, süre ve can kurallarını gösterir', () => {
    render(<FlowHarness />)
    expect(screen.getByLabelText('Tur kuralları')).toHaveTextContent('10 soru · 30 sn / soru · 3 can')

    fireEvent.click(screen.getByRole('button', { name: 'Pratik: Zamansız' }))
    expect(screen.getByLabelText('Tur kuralları')).toHaveTextContent('10 soru · Zamansız · Sınırsız can')

    fireEvent.click(screen.getByRole('button', { name: 'Deneme: 40 soru' }))
    expect(screen.getByLabelText('Tur kuralları')).toHaveTextContent('40 soru · 45 dk toplam · Sınırsız can')

    fireEvent.click(screen.getByRole('button', { name: 'Diğer modlar' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Diğer oyun modları' })).getByRole('button', { name: /Blitz/ }))
    expect(screen.getByLabelText('Tur kuralları')).toHaveTextContent('5 soru · 15 sn / soru · 2 can')
  })

  it('misafir önizlemesinde tam deneme uzunluğu veya süresi vaat etmez', () => {
    render(<MobileLobbyFlow
      game="matematik" selectedMode="deneme" onSelectMode={vi.fn()}
      selectedCategory={null} onSelectCategory={vi.fn()}
      selectedDifficulty={null} onSelectDifficulty={vi.fn()}
      selectedExamRef="TYT" onSelectExamRef={vi.fn()} onStart={vi.fn()}
      quizLimit={{ canPlay: true, remaining: 1, isPremium: false, isGuest: true }}
    />)
    expect(screen.getByLabelText('Tur kuralları')).toHaveTextContent('1 soru · Zamansız · Sınırsız can')
    expect(screen.getByLabelText('Tur kuralları')).not.toHaveTextContent('45 dk')
    expect(screen.getByRole('button', { name: 'Önizlemeyi başlat · 1 soru' })).toBeInTheDocument()
  })

  it('adım sihirbazı yerine tek ekran ve tek ana CTA gösterir', () => {
    render(<FlowHarness />)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))

    expect(flow.getByRole('heading', { name: 'Hemen başla' })).toBeInTheDocument()
    expect(flow.getByRole('group', { name: 'Başlangıç türü' })).toBeInTheDocument()
    expect(flow.getByRole('button', { name: 'Başla · 10 soru' })).toBeInTheDocument()
    expect(flow.queryByRole('button', { name: /Devam Et/ })).not.toBeInTheDocument()
    expect(flow.queryByText(/\/ 4 adım/)).not.toBeInTheDocument()
  })

  it('konuyu sayfayı uzatmadan tek seçimlik alt panelde değiştirir', () => {
    render(<FlowHarness />)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))

    fireEvent.click(flow.getByRole('button', { name: 'Konu seç: Tüm konular' }))
    const dialog = screen.getByRole('dialog', { name: 'Konu seç' })
    fireEvent.click(within(dialog).getByRole('button', { name: /Problemler/ }))

    expect(screen.queryByRole('dialog', { name: 'Konu seç' })).not.toBeInTheDocument()
    expect(flow.getByRole('button', { name: 'Konu seç: Problemler' })).toBeInTheDocument()
  })

  it('sınav kapsamını ve seviyeyi bağımsız alt panellerden seçer', () => {
    render(<FlowHarness />)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))

    fireEvent.click(flow.getByRole('button', { name: 'Kapsam seç: TYT' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Sınav kapsamını seç' })).getByRole('button', { name: /AYT Eşit Ağırlık/ }))
    expect(flow.getByRole('button', { name: 'Kapsam seç: AYT Eşit Ağırlık' })).toBeInTheDocument()

    fireEvent.click(flow.getByRole('button', { name: 'Seviye seç: Karma' }))
    fireEvent.click(within(screen.getByRole('dialog', { name: 'Zorluk' })).getByRole('button', { name: /Orta/ }))
    expect(flow.getByRole('button', { name: 'Seviye seç: Orta' })).toBeInTheDocument()
  })

  it('denemede gereksiz konu ve seviye ayarlarını kaldırır', () => {
    render(<FlowHarness />)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))

    fireEvent.click(flow.getByRole('button', { name: 'Deneme: 40 soru' }))

    expect(flow.getByRole('heading', { name: 'Hemen başla' })).toBeInTheDocument()
    expect(flow.queryByRole('button', { name: /Konu seç:/ })).not.toBeInTheDocument()
    expect(flow.queryByRole('button', { name: /Seviye seç:/ })).not.toBeInTheDocument()
    expect(flow.getByRole('button', { name: 'Denemeyi başlat · 40 soru' })).toBeInTheDocument()
    expect(flow.queryByText('Tur')).not.toBeInTheDocument()
  })

  it('ileri oyun modlarını ana yüzeyi kalabalıklaştırmadan korur', () => {
    render(<FlowHarness />)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))

    fireEvent.click(flow.getByRole('button', { name: 'Diğer modlar' }))
    const dialog = screen.getByRole('dialog', { name: 'Diğer oyun modları' })
    fireEvent.click(within(dialog).getByRole('button', { name: /Blitz/ }))

    expect(flow.getByRole('heading', { name: 'Hemen başla' })).toBeInTheDocument()
    expect(flow.getByRole('button', { name: /Seçili: Blitz/ })).toBeInTheDocument()
    expect(flow.getByRole('button', { name: 'Başla · 5 soru' })).toBeInTheDocument()
  })

  it('tek ana CTA oyunu doğrudan başlatır', () => {
    const onStart = vi.fn()
    render(<FlowHarness onStart={onStart} />)

    fireEvent.click(within(screen.getByTestId('mobile-lobby-flow')).getByRole('button', { name: 'Başla · 10 soru' }))
    expect(onStart).toHaveBeenCalledOnce()
  })

  it('politika beklenirken ana CTA durumunu açıklar ve tıklamayı engeller', () => {
    const onStart = vi.fn()
    render(
      <FlowHarness
        onStart={onStart}
        startBlocked
        startBlockedLabel="Cevaplama düzeni yükleniyor"
      />,
    )

    const button = within(screen.getByTestId('mobile-lobby-flow'))
      .getByRole('button', { name: 'Cevaplama düzeni yükleniyor' })
    expect(button).toBeDisabled()
    fireEvent.click(button)
    expect(onStart).not.toHaveBeenCalled()
  })

  it('misafire hata üreten başlangıç yerine giriş bağlantısı gösterir', () => {
    render(
      <FlowHarness
        startHref="/giris?redirect=%2Farena%2Fsosyal%3Fexam_ref%3DTYT"
        startLabel="Giriş yaparak başla"
      />,
    )

    expect(within(screen.getByTestId('mobile-lobby-flow'))
      .getByRole('link', { name: 'Giriş yaparak başla' }))
      .toHaveAttribute('href', '/giris?redirect=%2Farena%2Fsosyal%3Fexam_ref%3DTYT')
  })

  it('başka dersten kalan geçersiz konuyu temizler', () => {
    const onSelectCategory = vi.fn()
    render(
      <MobileLobbyFlow
        game="turkce"
        selectedMode="classic"
        onSelectMode={vi.fn()}
        selectedCategory="geometri"
        onSelectCategory={onSelectCategory}
        selectedDifficulty={2}
        onSelectDifficulty={vi.fn()}
        selectedExamRef="TYT"
        onSelectExamRef={vi.fn()}
        onStart={vi.fn()}
      />
    )

    expect(onSelectCategory).toHaveBeenCalledWith(null)
    expect(within(screen.getByTestId('mobile-lobby-flow')).getByRole('button', { name: 'Konu seç: Tüm konular' })).toBeInTheDocument()
  })

  it('TYT Türkçe kapsamında AYT edebiyat seçimini temizler ve gizler', () => {
    const onSelectCategory = vi.fn()
    render(
      <MobileLobbyFlow
        game="turkce"
        selectedMode="classic"
        onSelectMode={vi.fn()}
        selectedCategory="edebiyat"
        onSelectCategory={onSelectCategory}
        selectedDifficulty={null}
        onSelectDifficulty={vi.fn()}
        selectedExamRef="TYT"
        onSelectExamRef={vi.fn()}
        onStart={vi.fn()}
      />
    )

    expect(onSelectCategory).toHaveBeenCalledWith(null)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))
    fireEvent.click(flow.getByRole('button', { name: 'Konu seç: Tüm konular' }))
    const dialog = screen.getByRole('dialog', { name: 'Konu seç' })
    expect(within(dialog).queryByRole('button', { name: /Edebiyat/ })).not.toBeInTheDocument()
  })

  it('alt paneli Escape ile kapatır', () => {
    render(<FlowHarness />)
    const flow = within(screen.getByTestId('mobile-lobby-flow'))

    fireEvent.click(flow.getByRole('button', { name: 'Konu seç: Tüm konular' }))
    fireEvent.keyDown(window, { key: 'Escape' })

    expect(screen.queryByRole('dialog', { name: 'Konu seç' })).not.toBeInTheDocument()
  })

  it('alt panel açılınca odağı içine alır, Tab döngüsünü sınırlar ve odağı geri verir', () => {
    render(<FlowHarness />)
    const trigger = within(screen.getByTestId('mobile-lobby-flow')).getByRole('button', { name: 'Konu seç: Tüm konular' })
    trigger.focus()
    fireEvent.click(trigger)

    const dialog = screen.getByRole('dialog', { name: 'Konu seç' })
    const closeButton = within(dialog).getByRole('button', { name: 'Kapat' })
    const dialogButtons = within(dialog).getAllByRole('button')
    const lastButton = dialogButtons.at(-1)

    expect(closeButton).toHaveFocus()
    lastButton?.focus()
    fireEvent.keyDown(window, { key: 'Tab' })
    expect(closeButton).toHaveFocus()

    fireEvent.keyDown(window, { key: 'Escape' })
    expect(trigger).toHaveFocus()
    expect(document.body.style.overflow).toBe('')
  })

  it('masaüstü kırılımına geçince görünmeyen paneli kapatır ve scroll kilidini kaldırır', () => {
    let changeListener: ((event: MediaQueryListEvent) => void) | undefined
    vi.stubGlobal('matchMedia', vi.fn().mockReturnValue({
      matches: false,
      addEventListener: (_event: string, listener: (event: MediaQueryListEvent) => void) => { changeListener = listener },
      removeEventListener: vi.fn(),
    }))

    try {
      render(<FlowHarness />)
      const trigger = within(screen.getByTestId('mobile-lobby-flow')).getByRole('button', { name: 'Seviye seç: Karma' })
      fireEvent.click(trigger)
      expect(document.body.style.overflow).toBe('hidden')

      act(() => changeListener?.({ matches: true } as MediaQueryListEvent))

      expect(screen.queryByRole('dialog', { name: 'Zorluk' })).not.toBeInTheDocument()
      expect(document.body.style.overflow).toBe('')
      expect(trigger).toHaveFocus()
    } finally {
      vi.unstubAllGlobals()
    }
  })
})
