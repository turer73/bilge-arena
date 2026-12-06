/**
 * Bilge Arena: QuizEngine yerleşim — açıklama paneli cevap sonrası
 * SORUNUN ÜSTÜNDE render olur ("Sonraki Soru" kaydırmasız erişilir).
 * Ağır çocuklar/hook'lar stub'lanır; yalnızca DOM sırası test edilir.
 */

import { StrictMode } from 'react'
import { afterEach, beforeEach, describe, test, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, within } from '@testing-library/react'
import * as autoPauseHook from '@/lib/hooks/use-game-auto-pause'

beforeEach(() => {
  vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
  Object.defineProperty(HTMLDialogElement.prototype, 'showModal', {
    configurable: true,
    value: function(this: HTMLDialogElement) { this.setAttribute('open', '') },
  })
})
afterEach(() => vi.restoreAllMocks())

function startDailyPlan() {
  fireEvent.click(screen.getByRole('button', { name: 'Günlük planın' }))
  fireEvent.click(screen.getByTestId('today-plan-start'))
}

// --- Stores ---
const quizStoreValue: Record<string, unknown> = {
  state: 'answered',
  currentIndex: 0,
  questions: [{ id: 'q1' }],
  answers: [{ questionId: 'q1', selectedOption: 2, isCorrect: true }],
  maxLives: 3,
  lives: 3,
  livesEnabled: true,
  streak: 1,
  maxStreak: 1,
  xpEarned: 10,
  lastXPResult: null,
  isLastQuestion: () => false,
  currentQuestion: () => ({
    id: 'q1',
    game: 'matematik',
    category: 'problemler',
    difficulty: 3,
    content: { question: 'Soru?', options: ['a', 'b', 'c', 'd'], answer: 2 },
  }),
}
vi.mock('@/stores/quiz-store', () => ({
  useQuizStore: Object.assign(() => quizStoreValue, { getState: () => quizStoreValue }),
}))
const gameStoreValue = vi.hoisted(() => ({
  selectedMode: 'klasik',
  setMode: vi.fn(),
  selectedCategory: 'problemler' as string | null,
  setCategory: vi.fn(),
  selectedDifficulty: 3 as number | null,
  setDifficulty: vi.fn(),
  selectedExamRef: 'TYT' as string | null,
  setExamRef: vi.fn(),
}))
vi.mock('@/stores/game-store', () => ({ useGameStore: () => gameStoreValue }))
const authStoreValue = vi.hoisted(() => ({ user: null as { id: string } | null, profile: null }))
vi.mock('@/stores/auth-store', () => ({ useAuthStore: () => authStoreValue }))

// --- Hooks ---
// Mutable (vi.hoisted) → testler isDeneme'yi çevirebilir (deneme panel kontrolü).
const quizGame = vi.hoisted(() => ({
  screen: 'game',
  attemptId: null as string | null,
  isDeneme: false,
  mode: { id: 'klasik', name: 'Klasik', questionCount: 10, timePerQuestion: 30, lives: 3 },
  timer: { seconds: 24, start: vi.fn(), pause: vi.fn() },
  denemeConfig: null,
  loadError: null,
  showBurst: false,
  showXPPopup: false,
  showLifeLost: false,
  showComments: false,
  setShowComments: vi.fn(),
  showReportModal: false,
  setShowReportModal: vi.fn(),
  setHelpPaused: vi.fn(),
  setReadingPaused: vi.fn(),
  answerStatus: 'idle' as 'idle' | 'pending' | 'failed',
  retryAnswer: vi.fn(),
  getOptionState: (_index?: number): 'idle' | 'selected' => 'idle',
  optionOrderFor: (_questionId: string, optionCount: number) => Array.from({ length: optionCount }, (_, i) => i),
  handleAnswer: vi.fn(),
  handleNext: vi.fn(),
  handleStart: vi.fn(),
  handleStartPlanned: vi.fn(),
  handleStartPreparedDeneme: vi.fn(),
  handleRestart: vi.fn(),
}))
vi.mock('@/lib/hooks/use-quiz-game', () => ({ useQuizGame: () => quizGame }))
vi.mock('@/lib/hooks/use-sidebar-data', () => ({
  useSidebarData: () => ({ leaderboard: [], myRank: null, topicData: [] }),
}))
const useSessionSaverMock = vi.hoisted(() => vi.fn())
vi.mock('@/lib/hooks/use-session-saver', () => ({ useSessionSaver: useSessionSaverMock }))
const quizLimitValue = vi.hoisted(() => ({ canPlay: true, remaining: 99, isPremium: false, isGuest: true }))
vi.mock('@/lib/hooks/use-quiz-limit', () => ({ useQuizLimit: () => quizLimitValue }))
vi.mock('@/lib/hooks/use-daily-quests', () => ({
  useDailyQuests: () => ({ quests: [], claimXP: vi.fn(), updateProgress: vi.fn() }),
}))
const todayPlanValue = vi.hoisted(() => ({
  plan: null as null | {
    planDate: string
    game: string
    examRef: string | null
    questions: Array<{ id: string }>
    completedIds: string[]
    attemptId: string
    expiresAt: string
  },
  loading: false,
  unavailableReason: null as string | null,
  markCompleted: vi.fn(),
}))
const useTodayPlanArgs = vi.hoisted(() => vi.fn())
vi.mock('@/lib/hooks/use-today-plan', () => ({
  useTodayPlan: (...args: unknown[]) => {
    useTodayPlanArgs(...args)
    return todayPlanValue
  },
}))
const personalizedMockValue = vi.hoisted(() => ({
  loading: false,
  error: null as string | null,
  generate: vi.fn(),
}))
const usePersonalizedMockArgs = vi.hoisted(() => vi.fn())
vi.mock('@/lib/hooks/use-personalized-mock', () => ({
  usePersonalizedMock: (...args: unknown[]) => {
    usePersonalizedMockArgs(...args)
    return personalizedMockValue
  },
}))
vi.mock('@/lib/hooks/use-mastery-map', () => ({
  useMasteryMap: () => ({ outcomes: [], loading: false, fetchMastery: vi.fn() }),
}))
vi.mock('@/lib/utils/plausible', () => ({ trackEvent: vi.fn() }))
const trackLearningEvent = vi.hoisted(() => vi.fn())
vi.mock('@/lib/analytics/learning-events', () => ({ trackLearningEvent }))
const strategyClient = vi.hoisted(() => ({
  enabled: false,
  start: vi.fn(),
  finalize: vi.fn(),
  fetchAnalysis: vi.fn(),
  exposure: vi.fn(),
}))
vi.mock('@/lib/mock-strategy/client', () => ({
  isMockStrategyUiEnabled: () => strategyClient.enabled,
  startMockStrategyAttempt: strategyClient.start,
  finalizeMockStrategyAttempt: strategyClient.finalize,
  fetchMockStrategyAnalysis: strategyClient.fetchAnalysis,
  recordMockStrategyExposure: strategyClient.exposure,
}))

// --- Ağır çocuk bileşenler: marker/null stub ---
vi.mock('../question-card', () => ({
  QuestionCard: ({ children, onReport, coachControl, coachTriggerRef }: {
    children?: React.ReactNode
    onReport?: () => void
    coachControl?: { open: boolean; id: string; onToggle: () => void }
    coachTriggerRef?: React.Ref<HTMLButtonElement>
  }) => (
    <div data-testid="question-card">
      <button data-testid="qc-report" onClick={onReport} />
      {coachControl && (
        <button ref={coachTriggerRef} type="button" aria-expanded={coachControl.open} aria-controls={coachControl.id} onClick={coachControl.onToggle}>Yardım</button>
      )}
      {children}
    </div>
  ),
}))
vi.mock('../explanation-panel', () => ({
  ExplanationPanel: () => <div data-testid="explanation-panel" />,
}))
vi.mock('../option-button', () => ({
  OptionButton: ({ index, state }: { index: number; state: string }) => (
    <button data-testid={`option-${index}`} data-quiz-option={state} />
  ),
}))
const levelAvailability = vi.hoisted(() => ({ open: null as number[] | null }))
vi.mock('@/lib/hooks/use-level-availability', () => ({ useLevelAvailability: () => levelAvailability.open }))
vi.mock('../lobby', () => ({
  Lobby: ({
    onStart,
    startBlocked,
    startBlockedLabel,
    startHref,
    startLabel,
    personalizedMockCard,
    dailyPlanAction,
    selectedExamRef,
    onSelectExamRef,
    onSelectDifficulty,
  }: {
    onSelectDifficulty: (difficulty: number | null) => void
    onStart: () => void
    startBlocked?: boolean
    startBlockedLabel?: string
    startHref?: string
    startLabel?: string
    personalizedMockCard?: React.ReactNode
    dailyPlanAction?: React.ReactNode
    selectedExamRef?: string | null
    onSelectExamRef: (examRef: string | null) => void
  }) => (
    <>
      {startHref ? (
        <a data-testid="normal-quiz-start" href={startHref}>{startLabel ?? 'Giriş yaparak başla'}</a>
      ) : (
        <button
          data-testid="normal-quiz-start"
          onClick={onStart}
          disabled={startBlocked}
          aria-label={startBlockedLabel ?? 'Başlat'}
        />
      )}
      <button data-testid="select-expert" onClick={() => onSelectDifficulty(5)} />
      <button data-testid="select-tyt" onClick={() => onSelectExamRef('TYT')} />
      <span data-testid="lobby-exam-ref">{selectedExamRef ?? 'null'}</span>
      {personalizedMockCard}
      {dailyPlanAction}
    </>
  ),
}))
vi.mock('../timer', () => ({ Timer: () => null }))
vi.mock('../deneme-timer', () => ({ DenemeTimer: () => null }))
vi.mock('../streak-badge', () => ({ StreakBadge: () => null }))
vi.mock('../sound-toggle', () => ({ SoundToggle: () => null }))
vi.mock('../xp-popup', () => ({ XPPopup: () => null }))
vi.mock('../mini-leaderboard', () => ({ MiniLeaderboard: () => null }))
vi.mock('../daily-quests', () => ({ DailyQuests: () => null }))
vi.mock('../today-plan-card', () => ({
  TodayPlanCard: ({ onStart }: { onStart: () => void }) => <button data-testid="today-plan-start" onClick={onStart} />,
}))
vi.mock('../personalized-mock-card', () => ({
  PersonalizedMockCard: ({ onStart }: { onStart: () => void }) => <button data-testid="personalized-mock-start" onClick={onStart} />,
}))
vi.mock('../mastery-map-card', () => ({ MasteryMapCard: () => <div data-testid="mastery-map-card" /> }))
vi.mock('../topics-panel', () => ({ TopicsPanel: () => <div data-testid="topics-band" /> }))
vi.mock('../life-lost-overlay', () => ({ LifeLostOverlay: () => null }))
vi.mock('@/components/ui/bilge-chan', () => ({ BilgeChan: () => null }))
vi.mock('../bilge-chan-companion', () => ({
  BilgeChanCompanion: ({ active }: { active?: boolean }) => <div data-testid="chan-companion" data-active={String(active)} />,
}))
vi.mock('@/components/premium/premium-gate-modal', () => ({
  PremiumGateModal: ({ isOpen }: { isOpen: boolean }) => isOpen ? <div data-testid="premium-modal" /> : null,
}))
vi.mock('@/components/ads/ad-banner', () => ({ AdBanner: () => null }))
vi.mock('@/components/ui/error-boundary', () => ({
  ComponentErrorBoundary: ({ children }: { children?: React.ReactNode }) => <>{children}</>,
}))
// Dynamic bileşenler null; AMA onClose alan (ErrorReportModal) bir kapat-butonu
// render etsin → modal kapatma akışı test edilebilir.
vi.mock('next/dynamic', () => ({
  default: () => (props: { onClose?: () => void; saveStatus?: string }) =>
    props?.saveStatus ? <output data-testid="saved-result-props">{JSON.stringify(props)}</output>
      : props?.onClose ? <button data-testid="report-close" onClick={props.onClose} /> : null,
}))

import { QuizEngine } from '../quiz-engine'

describe('QuizEngine yerleşim', () => {
  test.each(['pending', 'failed'] as const)('%s cevapta arka plana geçiş ikinci bir duraklatma penceresi açmaz', (status) => {
    const previousState = quizStoreValue.state
    try {
      quizStoreValue.state = 'playing'
      quizGame.answerStatus = status
      quizGame.timer.start.mockClear()
      quizGame.timer.pause.mockClear()
      render(<QuizEngine game="matematik" />)
      fireEvent(window, new Event('pagehide'))
      expect(screen.queryByRole('dialog', { name: 'Oyun duraklatıldı' })).not.toBeInTheDocument()
      expect(quizGame.timer.pause).not.toHaveBeenCalled()
      expect(quizGame.timer.start).not.toHaveBeenCalled()
    } finally {
      quizGame.answerStatus = 'idle'
      quizStoreValue.state = previousState
    }
  })

  test.each(['pending', 'failed'] as const)('%s cevapta kalan bir Devam Et eylemi sayacı başlatamaz', (status) => {
    const previousState = quizStoreValue.state
    const resume = vi.fn()
    vi.spyOn(autoPauseHook, 'useGameAutoPause').mockReturnValue({ autoPaused: true, resume })
    try {
      quizStoreValue.state = 'playing'
      quizGame.answerStatus = status
      quizGame.timer.start.mockClear()
      render(<QuizEngine game="matematik" />)
      fireEvent.click(screen.getByRole('button', { name: 'Devam Et' }))
      expect(resume).toHaveBeenCalledOnce()
      expect(quizGame.timer.start).not.toHaveBeenCalled()
    } finally {
      quizGame.answerStatus = 'idle'
      quizStoreValue.state = previousState
    }
  })

  test('cevap gönderilmemiş süreli oyunda arka plandan Devam Et sayacı başlatır', () => {
    const previousState = quizStoreValue.state
    try {
      quizStoreValue.state = 'playing'
      quizGame.answerStatus = 'idle'
      quizGame.timer.start.mockClear()
      quizGame.timer.pause.mockClear()
      render(<QuizEngine game="matematik" />)
      fireEvent(window, new Event('pagehide'))
      expect(quizGame.timer.pause).toHaveBeenCalledOnce()
      fireEvent.click(screen.getByRole('button', { name: 'Devam Et' }))
      expect(quizGame.timer.start).toHaveBeenCalledOnce()
      expect(screen.queryByRole('dialog', { name: 'Oyun duraklatıldı' })).not.toBeInTheDocument()
    } finally {
      quizStoreValue.state = previousState
    }
  })

  test('signed-in mobile progress follows the lobby start action', () => {
    const previousUser = authStoreValue.user
    const previousScreen = quizGame.screen
    try {
      authStoreValue.user = { id: 'u1' }
      quizGame.screen = 'lobby'
      const { container } = render(<QuizEngine game="matematik" />)
      const progress = container.querySelector('[data-mobile-mastery-map-card]')
      expect(progress).not.toBeNull()
      expect(screen.getByTestId('normal-quiz-start').compareDocumentPosition(progress!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
    } finally {
      authStoreValue.user = previousUser
      quizGame.screen = previousScreen
    }
  })

  test('pending and failed answers explain the state and offer an explicit retry', () => {
    const previousOptionState = quizGame.getOptionState
    quizGame.getOptionState = (index?: number) => index === 0 ? 'selected' : 'idle'
    try {
      quizGame.answerStatus = 'pending'
      const { rerender } = render(<QuizEngine game="matematik" />)
      expect(screen.getByRole('status')).toHaveTextContent('Cevabın doğrulanıyor')
      quizGame.answerStatus = 'failed'
      rerender(<QuizEngine game="matematik" />)
      expect(screen.getByRole('alert')).toHaveTextContent('Seçimin korunuyor')
      const selected = screen.getByTestId('option-0')
      selected.scrollIntoView = vi.fn()
      fireEvent.click(screen.getByRole('button', { name: 'Aynı cevabı tekrar gönder' }))
      expect(selected.scrollIntoView).toHaveBeenCalledWith({ block: 'center' })
      expect(quizGame.retryAnswer).toHaveBeenCalledTimes(1)
    } finally {
      quizGame.getOptionState = previousOptionState
      quizGame.answerStatus = 'idle'
    }
  })

  test('yeni soruda kaydırmayı sıfırlar, cevap geri bildiriminde yerini korur', () => {
    const initialState = quizStoreValue.state
    const { rerender } = render(<QuizEngine game="matematik" />)
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
    vi.mocked(window.scrollTo).mockClear()
    try {
      quizStoreValue.state = 'playing'
      rerender(<QuizEngine game="matematik" />)
      expect(window.scrollTo).not.toHaveBeenCalled()
      quizStoreValue.currentIndex = 1
      rerender(<QuizEngine game="matematik" />)
      expect(window.scrollTo).toHaveBeenCalledTimes(1)
    } finally {
      quizStoreValue.currentIndex = 0
      quizStoreValue.state = initialState
    }
  })
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_TYT_SOCIAL_V2_ENABLED', 'true'))
  afterEach(() => vi.unstubAllEnvs())

  test('result wires save status and canonical score values from the saver, never local XP', () => {
    quizGame.screen = 'result'
    useSessionSaverMock.mockReturnValue({ saveStatus: 'pending', savedSession: null })
    try {
      const { rerender } = render(<QuizEngine game="matematik" />)
      expect(JSON.parse(screen.getByTestId('saved-result-props').textContent!)).toEqual({
        coinsEarned: null, xpCapped: false, repeatQuestions: 0, saveStatus: 'pending', savedTotalXP: null, savedCorrectCount: null, savedWrongCount: null, savedMaxStreak: null,
      })
      useSessionSaverMock.mockReturnValue({
        saveStatus: 'saved', savedSession: { totalXP: 360, correctCount: 14, wrongCount: 1, maxStreak: 8, coinsEarned: 0, xpCapped: true, repeatQuestions: 2 },
      })
      rerender(<QuizEngine game="matematik" />)
      expect(JSON.parse(screen.getByTestId('saved-result-props').textContent!)).toEqual({
        coinsEarned: 0, xpCapped: true, repeatQuestions: 2, saveStatus: 'saved', savedTotalXP: 360, savedCorrectCount: 14, savedWrongCount: 1, savedMaxStreak: 8,
      })
    } finally {
      quizGame.screen = 'game'
      useSessionSaverMock.mockReset()
    }
  })

  test('sınav değişince yeni kapsamda geçersiz kalan kategoriyi temizler', () => {
    quizGame.screen = 'lobby'
    gameStoreValue.selectedExamRef = 'AYT-SOZ'
    gameStoreValue.selectedCategory = 'edebiyat'
    gameStoreValue.setCategory.mockClear()
    gameStoreValue.setExamRef.mockClear()

    try {
      render(<QuizEngine game="turkce" />)
      fireEvent.click(screen.getByTestId('select-tyt'))

      expect(gameStoreValue.setCategory).toHaveBeenCalledWith(null)
      expect(gameStoreValue.setExamRef).toHaveBeenCalledWith('TYT')
    } finally {
      gameStoreValue.selectedExamRef = 'TYT'
      gameStoreValue.selectedCategory = 'problemler'
      quizGame.screen = 'game'
    }
  })

  test('büyük günlük plan kartını üstten kaldırır, mobil Keşif kartını korur', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }

    try {
      const { container } = render(<QuizEngine game="matematik" />)
      expect(container.querySelector('[data-desktop-learning-cards]')).toBeNull()
      expect(screen.queryByTestId('today-plan-start')).not.toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Günlük planın' })).toHaveAttribute('aria-haspopup', 'dialog')
      expect(container.querySelector('[data-mobile-mastery-map-card]')).toHaveClass('md:hidden')
      expect(container.querySelector('[data-mobile-mastery-map-card] [data-testid="mastery-map-card"]')).toBeInTheDocument()
    } finally {
      authStoreValue.user = null
      quizGame.screen = 'game'
    }
  })

  test('mobil odak kabuğu ilerleme, süre, can, seri ve çıkış eylemini tek başlıkta toplar', () => {
    render(<QuizEngine game="matematik" />)

    expect(document.body).toHaveClass('mobile-quiz-active')
    expect(screen.getByRole('button', { name: 'Oyundan çık' })).toBeInTheDocument()
    expect(screen.getByRole('progressbar', { name: 'Oyun ilerlemesi' })).toHaveAttribute('aria-valuenow', '1')
    expect(screen.getByLabelText('Kalan süre: 24 saniye')).toBeInTheDocument()
    // Mobilde can ilerleme satirinda kalir; seri, XP ve ses satiri yalniz genis ekranda gorunur.
    const header = document.querySelector('header')!
    const compactLives = header.querySelector('[data-quiz-progress-label] [data-quiz-lives-compact]')
    expect(compactLives).toHaveAttribute('aria-label', '3 can')
    expect(compactLives).toHaveClass('md:hidden')
    const resources = header.querySelector('[data-quiz-resources]')!
    expect(within(resources as HTMLElement).getByLabelText('3 can')).toBeInTheDocument()
    expect(within(resources as HTMLElement).getByLabelText('1 seri')).toBeInTheDocument()
    expect(within(resources as HTMLElement).getByLabelText('10 oturum XP')).toBeInTheDocument()
  })

  test('Aa menüsü yazı boyutunu soru kabuğuna uygular ve saklar', () => {
    window.localStorage.removeItem('bilge-quiz-font-size')
    const { container } = render(<QuizEngine game="matematik" />)
    const shell = container.querySelector('[data-responsive-quiz-shell]') as HTMLElement
    expect(shell).toHaveAttribute('data-quiz-font-size', 'normal')
    expect(shell.style.getPropertyValue('--quiz-font-scale')).toBe('1')

    fireEvent.click(screen.getByRole('button', { name: 'Yazı boyutu ve ses ayarları' }))
    const dialog = screen.getByRole('dialog', { name: 'Okuma ayarları' })
    fireEvent.click(within(dialog).getByRole('radio', { name: /Büyük/ }))

    expect(shell).toHaveAttribute('data-quiz-font-size', 'large')
    expect(shell.style.getPropertyValue('--quiz-font-scale')).toBe('1.12')
    expect(window.localStorage.getItem('bilge-quiz-font-size')).toBe('large')
    expect(within(dialog).getByText('Bu oturum: 1 seri · 10 XP')).toBeInTheDocument()
    window.localStorage.removeItem('bilge-quiz-font-size')
  })

  test('mobilde Bilge Çan kapalı başlar, Yardım ile açılır ve yalnız açıkken süreyi durdurabilir', () => {
    const { container } = render(<QuizEngine game="matematik" />)
    const aside = container.querySelector('aside[data-mobile-open]') as HTMLElement
    const toggle = screen.getByRole('button', { name: 'Yardım' })
    expect(aside).toHaveAttribute('data-mobile-open', 'false')
    expect(toggle).toHaveAttribute('aria-controls', aside.id)
    expect(screen.getByTestId('chan-companion')).toHaveAttribute('data-active', 'false')

    fireEvent.click(toggle)
    expect(aside).toHaveAttribute('data-mobile-open', 'true')
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    expect(screen.getByTestId('chan-companion')).toHaveAttribute('data-active', 'true')
    expect(screen.getByRole('button', { name: 'Yardımı kapat ve soruya dön' })).toHaveFocus()

    fireEvent.click(screen.getByRole('button', { name: 'Yardımı kapat ve soruya dön' }))
    expect(aside).toHaveAttribute('data-mobile-open', 'false')
    expect(toggle).toHaveFocus()
  })

  test('uygulama kabugu CSS mobil ve tablette uygulanir (bilgisayarda navbar kalir)', () => {
    const { container } = render(<QuizEngine game="matematik" />)

    const shellStyle = Array.from(container.querySelectorAll('style'))
      .map((node) => node.textContent ?? '')
      .find((text) => text.includes('mobile-quiz-active'))

    expect(shellStyle).toBeDefined()
    expect(shellStyle).toContain('@media (max-width: 1023px)')
    // Medya sorgusu, navbar'i gizleyen kuraldan ONCE gelmeli
    expect(shellStyle!.indexOf('@media (max-width: 1023px)'))
      .toBeLessThan(shellStyle!.indexOf('[data-app-navbar]'))
  })

  test('gorunmeyen masaustu sidebar kaldirildi: koc bileseni tek kopya', () => {
    render(<QuizEngine game="matematik" />)
    // Ikinci (gizli) BilgeChanCompanion her soruda remount olup
    // /api/assistance-policy istegini bosa tekrarliyordu.
    expect(screen.getAllByTestId('chan-companion')).toHaveLength(1)
  })

  test('aktif oyun tablette genisler, bilgisayarda soru ve yardim paneline ayrilir', () => {
    const { container } = render(<QuizEngine game="matematik" />)
    const shell = container.querySelector('[data-responsive-quiz-shell]')
    const companionAside = screen.getByTestId('chan-companion').closest('aside')
    const topicsAside = screen.getByTestId('topics-band').closest('aside')

    expect(shell).toHaveClass('md:max-w-[720px]', 'lg:max-w-[1120px]')
    expect(companionAside).toHaveClass('lg:col-start-2', 'lg:row-start-1')
    expect(topicsAside).toHaveClass('lg:col-start-2', 'lg:row-start-2')
  })

  test('answered: açıklama paneli soru kartının ÜSTÜNDE', () => {
    render(<QuizEngine game="matematik" />)
    const panel = screen.getByTestId('explanation-panel')
    const card = screen.getByTestId('question-card')
    // panel, karttan ÖNCE gelmeli (DOCUMENT_POSITION_FOLLOWING: card panel'i takip eder)
    expect(panel.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test('answered: şıklar panelden SONRA (panel + soru + şıklar sırası)', () => {
    render(<QuizEngine game="matematik" />)
    const panel = screen.getByTestId('explanation-panel')
    const firstOption = screen.getByTestId('option-0')
    expect(panel.compareDocumentPosition(firstOption) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })

  test('answered: yorumlar açılınca bölüm görünüme getirilir (mobilde sonuç paneli altta sabit)', () => {
    const scrollIntoView = vi.fn()
    Element.prototype.scrollIntoView = scrollIntoView
    quizGame.showComments = true
    try {
      render(<QuizEngine game="matematik" />)
      expect(scrollIntoView).toHaveBeenCalledWith({ block: 'start', behavior: 'smooth' })
      expect(scrollIntoView.mock.contexts.some((el) => (el as HTMLElement).classList?.contains('scroll-mt-24'))).toBe(true)
    } finally {
      quizGame.showComments = false
    }
  })

  test('üst bar arkasında opak zemin taşır (kaydırılan soru metni görünmez)', () => {
    render(<QuizEngine game="matematik" />)
    expect(document.querySelector('header')?.getAttribute('style')).toContain('var(--app-bg)')
  })

  test('playing: panel render edilmez', () => {
    quizStoreValue.state = 'playing'
    render(<QuizEngine game="matematik" />)
    expect(screen.queryByTestId('explanation-panel')).not.toBeInTheDocument()
    quizStoreValue.state = 'answered'
  })

  test('deneme answered: açıklama paneli render edilir (otomatik geçiş yok, butonla)', () => {
    // Ensar 06-16: deneme'de cevap sonrası otomatik geçmek yerine kullanıcı
    // açıklamayı/yanlışını okuyup "Sonraki Soru" butonuyla geçer. Panel deneme'de
    // de görünmeli (eski kod `!isDeneme` ile gizliyordu → bu test onu engeller).
    quizGame.isDeneme = true
    try {
      render(<QuizEngine game="matematik" />)
      expect(screen.getByTestId('explanation-panel')).toBeInTheDocument()
    } finally {
      quizGame.isDeneme = false
    }
  })

  test('rapor: QuestionCard "Bildir" modalı açar, kapat modalı kapatır (oyun sırasında)', () => {
    quizGame.setShowReportModal = vi.fn()
    render(<QuizEngine game="matematik" />)
    fireEvent.click(screen.getByTestId('qc-report'))
    expect(quizGame.setShowReportModal).toHaveBeenCalledWith(true)
    fireEvent.click(screen.getByTestId('report-close'))
    expect(quizGame.setShowReportModal).toHaveBeenCalledWith(false)
  })

  test('Konu Gücü DOM sırasında şıklardan sonra kalır', () => {
    render(<QuizEngine game="matematik" />)
    const band = screen.getByTestId('topics-band')
    const lastOption = screen.getByTestId('option-3')
    expect(lastOption.compareDocumentPosition(band) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy()
  })
})

describe("QuizEngine — Bugünün Planı başlangıcı", () => {
  test('limit doluysa plan başlamaz ve premium modal açılır', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    todayPlanValue.plan = {
      planDate: '2026-07-21',
      game: 'matematik',
      examRef: 'TYT',
      questions: [{ id: 'q-plan' }],
      completedIds: [],
      attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    quizLimitValue.canPlay = false
    quizGame.handleStartPlanned.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      startDailyPlan()
      expect(quizGame.handleStartPlanned).not.toHaveBeenCalled()
      expect(screen.getByTestId('premium-modal')).toBeInTheDocument()
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    } finally {
      quizLimitValue.canPlay = true
      authStoreValue.user = null
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })

  test('plan başlarken eski kategori/zorluk temizlenir ve practice mode kullanılır', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    const questions = [{ id: 'q-plan' }]
    todayPlanValue.plan = {
      planDate: '2026-07-21',
      game: 'matematik',
      examRef: 'TYT',
      questions,
      completedIds: [],
      attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    gameStoreValue.setMode.mockClear()
    gameStoreValue.setCategory.mockClear()
    gameStoreValue.setDifficulty.mockClear()
    quizGame.handleStartPlanned.mockClear()
    trackLearningEvent.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      startDailyPlan()
      expect(gameStoreValue.setMode).toHaveBeenCalledWith('practice')
      expect(gameStoreValue.setCategory).toHaveBeenCalledWith(null)
      expect(gameStoreValue.setDifficulty).toHaveBeenCalledWith(null)
      expect(quizGame.handleStartPlanned).toHaveBeenCalledWith(
        questions,
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      )
      expect(trackLearningEvent).toHaveBeenCalledWith('LearningPlanStarted', {
        game: 'matematik',
        planSize: 1,
        completedBefore: 0,
        examRef: 'TYT',
      })
    } finally {
      authStoreValue.user = null
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })

  test('Wordquest plan ve deneme alt akislarinda null soru kapsami kullanir, store tercihini korur', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    todayPlanValue.plan = {
      planDate: '2026-07-21',
      game: 'wordquest',
      examRef: null,
      questions: [{ id: 'q-wordquest' }],
      completedIds: [],
      attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    gameStoreValue.selectedExamRef = 'AYT-SAY'
    gameStoreValue.setExamRef.mockClear()
    useTodayPlanArgs.mockClear()
    usePersonalizedMockArgs.mockClear()
    trackLearningEvent.mockClear()

    try {
      render(<QuizEngine game="wordquest" />)

      expect(useTodayPlanArgs).toHaveBeenLastCalledWith('wordquest', 'u1', null, 'problemler', null)
      expect(usePersonalizedMockArgs).toHaveBeenLastCalledWith('wordquest', 'u1', null)
      expect(screen.getByTestId('lobby-exam-ref')).toHaveTextContent('null')

      startDailyPlan()
      expect(gameStoreValue.setExamRef).not.toHaveBeenCalled()
      expect(trackLearningEvent).toHaveBeenCalledWith('LearningPlanStarted', {
        game: 'wordquest',
        planSize: 1,
        completedBefore: 0,
        examRef: null,
      })
    } finally {
      gameStoreValue.selectedExamRef = 'TYT'
      authStoreValue.user = null
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })

  test('kısmi planda Devam Et yalnız tamamlanmamış soruları başlatır', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    const questions = [{ id: 'q-done' }, { id: 'q-left-1' }, { id: 'q-left-2' }]
    todayPlanValue.plan = {
      planDate: '2026-07-21',
      game: 'matematik',
      examRef: 'TYT',
      questions,
      completedIds: ['q-done'],
      attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    quizGame.handleStartPlanned.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      startDailyPlan()
      expect(quizGame.handleStartPlanned).toHaveBeenCalledWith(
        [{ id: 'q-left-1' }, { id: 'q-left-2' }],
        'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      )
    } finally {
      authStoreValue.user = null
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })

  test('Ders Çalış niyetini plan yüklendikten sonra bir kez tüketip doğrudan başlatır', async () => {
    window.history.replaceState({}, '', '/arena/matematik?start=today-plan')
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    todayPlanValue.plan = {
      planDate: '2026-07-21',
      game: 'matematik',
      examRef: 'TYT',
      questions: [{ id: 'q-plan' }],
      completedIds: [],
      attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    quizGame.handleStartPlanned.mockClear()
    gameStoreValue.setExamRef.mockClear()
    gameStoreValue.selectedExamRef = 'AYT-SAY'

    try {
      const { rerender } = render(
        <StrictMode>
          <QuizEngine game="matematik" />
        </StrictMode>,
      )
      await waitFor(() => expect(quizGame.handleStartPlanned).toHaveBeenCalledOnce())
      expect(gameStoreValue.setExamRef).toHaveBeenCalledWith('TYT')
      expect(window.location.search).toBe('')
      rerender(
        <StrictMode>
          <QuizEngine game="matematik" />
        </StrictMode>,
      )
      expect(quizGame.handleStartPlanned).toHaveBeenCalledOnce()
    } finally {
      window.history.replaceState({}, '', '/')
      gameStoreValue.selectedExamRef = 'TYT'
      authStoreValue.user = null
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })

  test('doğrudan başlangıç niyeti loading bitip plan hazır olana kadar bekler', async () => {
    window.history.replaceState({}, '', '/arena/matematik?start=today-plan')
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    todayPlanValue.loading = true
    todayPlanValue.plan = null
    quizGame.handleStartPlanned.mockClear()

    try {
      const { rerender } = render(<QuizEngine game="matematik" />)
      expect(quizGame.handleStartPlanned).not.toHaveBeenCalled()
      expect(window.location.search).toBe('?start=today-plan')

      todayPlanValue.loading = false
      todayPlanValue.plan = {
        planDate: '2026-07-21',
        game: 'matematik',
        examRef: 'TYT',
        questions: [{ id: 'q-ready' }],
        completedIds: [],
        attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
        expiresAt: '2099-01-01T00:00:00.000Z',
      }
      rerender(<QuizEngine game="matematik" />)

      await waitFor(() => expect(quizGame.handleStartPlanned).toHaveBeenCalledOnce())
      expect(window.location.search).toBe('')
    } finally {
      window.history.replaceState({}, '', '/')
      todayPlanValue.loading = false
      todayPlanValue.plan = null
      authStoreValue.user = null
      quizGame.screen = 'game'
    }
  })

  test('kullanılamayan plan doğrudan başlangıç niyetini tüketir ve quiz başlatmaz', async () => {
    window.history.replaceState({}, '', '/arena/matematik?start=today-plan&exam_ref=LGS')
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    gameStoreValue.selectedExamRef = 'LGS'
    todayPlanValue.loading = false
    todayPlanValue.plan = null
    todayPlanValue.unavailableReason = 'daily_plan_content_unavailable'
    quizGame.handleStartPlanned.mockClear()
    quizGame.handleStart.mockClear()

    try {
      const { rerender } = render(<StrictMode><QuizEngine game="matematik" /></StrictMode>)
      await waitFor(() => expect(window.location.search).toBe('?exam_ref=LGS'))
      expect(quizGame.handleStartPlanned).not.toHaveBeenCalled()
      expect(quizGame.handleStart).not.toHaveBeenCalled()
      expect(screen.getByRole('status')).toHaveTextContent(/Planındaki bir soru şu anda kullanılamıyor/i)
      rerender(<StrictMode><QuizEngine game="matematik" /></StrictMode>)
      expect(quizGame.handleStartPlanned).not.toHaveBeenCalled()
      expect(todayPlanValue.markCompleted).not.toHaveBeenCalled()
    } finally {
      window.history.replaceState({}, '', '/')
      todayPlanValue.unavailableReason = null
      gameStoreValue.selectedExamRef = 'TYT'
      authStoreValue.user = null
      quizGame.screen = 'game'
    }
  })

  test('plan yalnizca dogrulanmis oturum kaydi basarili olunca tamamlanir', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    todayPlanValue.plan = {
      planDate: '2026-07-21',
      game: 'matematik',
      examRef: 'TYT',
      questions: [{ id: 'q1' }],
      completedIds: [],
      attemptId: 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    todayPlanValue.markCompleted.mockClear()
    useSessionSaverMock.mockClear()
    trackLearningEvent.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      startDailyPlan()

      expect(todayPlanValue.markCompleted).not.toHaveBeenCalled()

      const latestOptions = useSessionSaverMock.mock.calls.at(-1)?.[0] as {
        onSessionSaved?: (result: {
          correctAnswers: number
          totalQuestions: number
          maxStreak: number
          accuracy: number
          game: string
        }) => void
      }
      latestOptions.onSessionSaved?.({
        correctAnswers: 1,
        totalQuestions: 1,
        maxStreak: 1,
        accuracy: 100,
        game: 'matematik',
      })

      expect(todayPlanValue.markCompleted).toHaveBeenCalledOnce()
      expect(todayPlanValue.markCompleted).toHaveBeenCalledWith(['q1'])
      expect(trackLearningEvent).toHaveBeenCalledWith('LearningPlanCompleted', {
        game: 'matematik',
        answeredCount: 1,
        correctCount: 1,
        accuracyPercent: 100,
      })
    } finally {
      authStoreValue.user = null
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })
})

describe('QuizEngine — Akıllı Deneme başlangıcı', () => {
  test('kişisel set hazırlanırken normal quiz aynı anda başlatılamaz', () => {
    quizGame.screen = 'lobby'
    personalizedMockValue.loading = true
    quizGame.handleStart.mockClear()
    try {
      render(<QuizEngine game="matematik" />)
      fireEvent.click(screen.getByTestId('normal-quiz-start'))
      expect(quizGame.handleStart).not.toHaveBeenCalled()
    } finally {
      personalizedMockValue.loading = false
      quizGame.screen = 'game'
    }
  })

  test('limit doluysa üretim çağrılmaz ve premium modal açılır', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    quizLimitValue.canPlay = false
    personalizedMockValue.generate.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      fireEvent.click(screen.getByTestId('personalized-mock-start'))
      expect(personalizedMockValue.generate).not.toHaveBeenCalled()
      expect(screen.getByTestId('premium-modal')).toBeInTheDocument()
    } finally {
      quizLimitValue.canPlay = true
      authStoreValue.user = null
      quizGame.screen = 'game'
    }
  })

  test('kişisel set gerçek deneme modunda başlatılır ve filtreler temizlenir', async () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    const questions = [{ id: 'smart-1' }, { id: 'smart-2' }]
    personalizedMockValue.generate.mockResolvedValueOnce({
      generatedFor: '2026-07-29',
      game: 'matematik',
      examRef: 'TYT',
      questions,
      attemptId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      expiresAt: '2099-01-01T00:00:00.000Z',
      breakdown: { wrong: 1, weak: 1, coverage: 0, weakCategories: ['problemler'] },
    })
    gameStoreValue.setMode.mockClear()
    gameStoreValue.setCategory.mockClear()
    gameStoreValue.setDifficulty.mockClear()
    quizGame.handleStartPreparedDeneme.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      fireEvent.click(screen.getByTestId('personalized-mock-start'))

      await waitFor(() => expect(gameStoreValue.setMode).toHaveBeenCalledWith('deneme'))
      expect(gameStoreValue.setCategory).toHaveBeenCalledWith(null)
      expect(gameStoreValue.setDifficulty).toHaveBeenCalledWith(null)
      expect(quizGame.handleStartPreparedDeneme).toHaveBeenCalledWith(
        questions,
        'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      )
    } finally {
      authStoreValue.user = null
      quizGame.screen = 'game'
    }
  })

  test('strateji pilotu sunucu start onayı gelmeden oyunu açmaz', async () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    strategyClient.enabled = true
    strategyClient.start.mockResolvedValueOnce(null)
    personalizedMockValue.generate.mockResolvedValueOnce({
      generatedFor: '2026-08-08',
      game: 'matematik',
      examRef: 'TYT',
      questions: [{ id: 'smart-1' }],
      attemptId: 'bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',
      expiresAt: '2099-01-01T00:00:00.000Z',
      strategyEligible: true,
      blueprintVersion: 'personalized-mock-v1',
      breakdown: { wrong: 0, weak: 0, coverage: 1, weakCategories: [] },
    })
    quizGame.handleStartPreparedDeneme.mockClear()
    gameStoreValue.setMode.mockClear()

    try {
      render(<QuizEngine game="matematik" />)
      fireEvent.click(screen.getByTestId('personalized-mock-start'))
      await waitFor(() => expect(strategyClient.start).toHaveBeenCalled())
      expect(quizGame.handleStartPreparedDeneme).not.toHaveBeenCalled()
      expect(gameStoreValue.setMode).not.toHaveBeenCalledWith('deneme')
    } finally {
      strategyClient.enabled = false
      authStoreValue.user = null
      quizGame.screen = 'game'
    }
  })
})

describe('QuizEngine — TYT Sosyal cevaplama düzeni', () => {
  beforeEach(() => vi.stubEnv('NEXT_PUBLIC_TYT_SOCIAL_V2_ENABLED', 'true'))
  afterEach(() => vi.unstubAllEnvs())

  test('misafiri çalışan bir quiz vaat etmek yerine girişe yönlendirir', () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = null
    gameStoreValue.selectedExamRef = 'TYT'
    quizGame.handleStart.mockClear()

    try {
      render(<QuizEngine game="sosyal" />)
      const startLink = screen.getByTestId('normal-quiz-start')
      expect(startLink).toHaveAccessibleName('Giriş yaparak başla')
      expect(startLink).toHaveAttribute(
        'href',
        '/giris?redirect=%2Farena%2Fsosyal%3Fexam_ref%3DTYT',
      )
      expect(quizGame.handleStart).not.toHaveBeenCalled()
    } finally {
      gameStoreValue.selectedExamRef = 'TYT'
      quizGame.screen = 'game'
    }
  })

  test('resmî bölüm kapsamına stale filtreleri taşımadan girer ve session metadata filtresiz kalır', async () => {
    quizGame.screen = 'lobby'
    quizGame.isDeneme = true
    authStoreValue.user = { id: 'u1' }
    gameStoreValue.selectedMode = 'deneme'
    gameStoreValue.selectedExamRef = 'TYT'
    gameStoreValue.selectedCategory = 'stale-category'
    gameStoreValue.selectedDifficulty = 4
    gameStoreValue.setCategory.mockClear()
    gameStoreValue.setDifficulty.mockClear()
    useSessionSaverMock.mockClear()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'active',
        policyVersion: 'tyt-social-2026-v1',
        variant: 'questions_16_20',
        effectiveAt: '2026-08-31T08:00:00+00:00',
        appliesTo: 'new_artifacts_only',
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    try {
      render(<QuizEngine game="sosyal" />)
      await waitFor(() => expect(fetchMock).toHaveBeenCalled())
      expect(gameStoreValue.setCategory).toHaveBeenCalledWith(null)
      expect(gameStoreValue.setDifficulty).toHaveBeenCalledWith(null)
      expect(useSessionSaverMock).toHaveBeenLastCalledWith(expect.objectContaining({
        game: 'sosyal',
        selectedMode: 'deneme',
        selectedCategory: null,
        selectedDifficulty: null,
      }))
    } finally {
      vi.unstubAllGlobals()
      quizGame.isDeneme = false
      authStoreValue.user = null
      gameStoreValue.selectedMode = 'klasik'
      gameStoreValue.selectedExamRef = 'TYT'
      gameStoreValue.selectedCategory = 'problemler'
      gameStoreValue.selectedDifficulty = 3
      quizGame.screen = 'game'
    }
  })

  test('setup_required iken normal Social başlangıcını fail-closed engeller', async () => {
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    gameStoreValue.selectedExamRef = 'TYT'
    quizGame.handleStart.mockClear()
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        status: 'setup_required',
        policyVersion: 'tyt-social-2026-v1',
        rulesSha256: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
        appliesTo: 'new_artifacts_only',
      }),
    })
    vi.stubGlobal('fetch', fetchMock)

    try {
      render(<QuizEngine game="sosyal" />)
      await waitFor(() => expect(fetchMock).toHaveBeenCalled())
      const startButton = screen.getByTestId('normal-quiz-start')
      expect(startButton).toBeDisabled()
      expect(startButton).toHaveAccessibleName('Cevaplama düzenini seç')
      fireEvent.click(startButton)
      expect(quizGame.handleStart).not.toHaveBeenCalled()
      expect(screen.getByText('TYT Sosyal cevaplama düzeni')).toBeInTheDocument()
      expect(useTodayPlanArgs).toHaveBeenLastCalledWith('sosyal', undefined, 'TYT', 'problemler', null)
    } finally {
      vi.unstubAllGlobals()
      authStoreValue.user = null
      gameStoreValue.selectedExamRef = 'TYT'
      quizGame.screen = 'game'
    }
  })

  test('TYT Sosyal doğrudan plan niyetini politika aktif olana kadar korur', async () => {
    window.history.replaceState({}, '', '/arena/sosyal?start=today-plan&exam_ref=TYT')
    quizGame.screen = 'lobby'
    authStoreValue.user = { id: 'u1' }
    gameStoreValue.selectedExamRef = 'TYT'
    todayPlanValue.plan = {
      planDate: '2026-09-06',
      game: 'sosyal',
      examRef: 'TYT',
      questions: [{ id: 'q-social-plan' }],
      completedIds: [],
      attemptId: 'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      expiresAt: '2099-01-01T00:00:00.000Z',
    }
    quizGame.handleStartPlanned.mockClear()
    const fetchMock = vi.fn((input: RequestInfo | URL, init?: RequestInit) => {
      if (init?.method === 'PUT') {
        return Promise.resolve({
          ok: true,
          json: async () => ({
            status: 'active',
            policyVersion: 'tyt-social-2026-v1',
            variant: 'questions_16_20',
            effectiveAt: '2026-09-06T08:00:00+00:00',
            appliesTo: 'new_artifacts_only',
            replayed: false,
          }),
        })
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({
          status: 'setup_required',
          policyVersion: 'tyt-social-2026-v1',
          rulesSha256: 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',
          appliesTo: 'new_artifacts_only',
        }),
      })
    })
    vi.stubGlobal('fetch', fetchMock)

    try {
      render(<QuizEngine game="sosyal" />)
      await waitFor(() => expect(fetchMock).toHaveBeenCalled())
      expect(quizGame.handleStartPlanned).not.toHaveBeenCalled()
      expect(window.location.search).toBe('?start=today-plan&exam_ref=TYT')

      fireEvent.click(screen.getByLabelText('16–20 Din Kültürü ve Ahlak Bilgisi soruları'))
      fireEvent.click(screen.getByRole('button', { name: 'Seçimi kaydet' }))

      await waitFor(() => expect(quizGame.handleStartPlanned).toHaveBeenCalledOnce())
      expect(window.location.search).toBe('?exam_ref=TYT')
      expect(quizGame.handleStartPlanned).toHaveBeenCalledWith(
        [{ id: 'q-social-plan' }],
        'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
      )
    } finally {
      vi.unstubAllGlobals()
      window.history.replaceState({}, '', '/')
      authStoreValue.user = null
      gameStoreValue.selectedExamRef = 'TYT'
      todayPlanValue.plan = null
      quizGame.screen = 'game'
    }
  })
})

describe('QuizEngine kapalı zorluk seviyesi', () => {
  const previous = { screen: quizGame.screen, difficulty: gameStoreValue.selectedDifficulty }
  beforeEach(() => {
    quizGame.screen = 'lobby'
    gameStoreValue.setDifficulty.mockClear()
  })
  afterEach(() => {
    quizGame.screen = previous.screen
    gameStoreValue.selectedDifficulty = previous.difficulty
    levelAvailability.open = null
  })

  test('kapalı seviye hangi lobiden gelirse gelsin seçilmez', () => {
    gameStoreValue.selectedDifficulty = null
    levelAvailability.open = [1, 2, 3]
    render(<QuizEngine game="matematik" />)
    fireEvent.click(screen.getByTestId('select-expert'))
    expect(gameStoreValue.setDifficulty).not.toHaveBeenCalled()
  })

  test('açık seviye ve bilinmeyen müsaitlik seçimi engellemez', () => {
    gameStoreValue.selectedDifficulty = null
    const { rerender } = render(<QuizEngine game="matematik" />)
    fireEvent.click(screen.getByTestId('select-expert'))
    levelAvailability.open = [5]
    rerender(<QuizEngine game="matematik" />)
    fireEvent.click(screen.getByTestId('select-expert'))
    expect(gameStoreValue.setDifficulty.mock.calls).toEqual([[5], [5]])
  })

  test('kapsam değişince kapanan seçim karmaya döner, oyun sırasında dokunulmaz', () => {
    gameStoreValue.selectedDifficulty = 5
    levelAvailability.open = [2]
    quizGame.screen = 'game'
    const { rerender } = render(<QuizEngine game="matematik" />)
    expect(gameStoreValue.setDifficulty).not.toHaveBeenCalled()
    quizGame.screen = 'lobby'
    rerender(<QuizEngine game="matematik" />)
    expect(gameStoreValue.setDifficulty).toHaveBeenCalledWith(null)
  })
})
