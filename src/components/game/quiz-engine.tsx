'use client'

import { useState, useEffect, useRef, useCallback, useId, type CSSProperties } from 'react'
import { useQuizStore } from '@/stores/quiz-store'
import { useGameStore } from '@/stores/game-store'
import { useAuthStore } from '@/stores/auth-store'
import { GAMES, getCategoriesForExam, type GameSlug } from '@/lib/constants/games'
import { useQuizGame } from '@/lib/hooks/use-quiz-game'
import { useSidebarData } from '@/lib/hooks/use-sidebar-data'
import { submitQuestionReport } from '@/lib/questions/submit-report'
import { useSessionSaver } from '@/lib/hooks/use-session-saver'
import { useQuizLimit } from '@/lib/hooks/use-quiz-limit'
import { defaultExamRefForType, questionExamRefForGame } from '@/lib/constants/exam-types'
import { trackLearningEvent } from '@/lib/analytics/learning-events'
import { trackEvent } from '@/lib/utils/plausible'
import { trUpper } from '@/lib/utils/tr-text'
import { isMockStrategyUiEnabled, startMockStrategyAttempt } from '@/lib/mock-strategy/client'
import { isPaperModeUiEnabled, paperPackCreateHref } from '@/lib/paper-mode/client'
import { useMockStrategyResult } from '@/lib/hooks/use-mock-strategy-result'
import { toast } from '@/stores/toast-store'
import { Clock3, Flame, Heart, Pause, Play, Sparkles, X } from 'lucide-react'
import { useGameAutoPause } from '@/lib/hooks/use-game-auto-pause'
import { useQuizReading } from '@/lib/hooks/use-quiz-reading'
import { useWideStudy } from '@/lib/hooks/use-wide-study'
import { useLevelAvailability } from '@/lib/hooks/use-level-availability'

import { useDailyQuests } from '@/lib/hooks/use-daily-quests'
import { useTodayPlan } from '@/lib/hooks/use-today-plan'
import { usePersonalizedMock } from '@/lib/hooks/use-personalized-mock'
import { useMasteryMap } from '@/lib/hooks/use-mastery-map'
import { useTytSocialExamPolicy } from '@/lib/hooks/use-tyt-social-exam-policy'
import { isTytSocialV2ClientEnabled } from '@/lib/feature-flags/tyt-social-v2-client'

import { Lobby } from './lobby'
import { DenemeTimer } from './deneme-timer'
import { QuestionCard } from './question-card'
import { OptionButton } from './option-button'
import { SoundToggle } from './sound-toggle'
import { XPPopup } from './xp-popup'
import { ExplanationPanel } from './explanation-panel'
import { BilgeChan } from '@/components/ui/bilge-chan'
import { BilgeChanCompanion } from './bilge-chan-companion'
import { QuizReadingSettings } from './quiz-reading-settings'
import quizStyles from './academy-quiz.module.css'

const BurstParticles = dynamic(
  () => import('./burst-particles').then(m => ({ default: m.BurstParticles })),
  { ssr: false },
)
const ResultScreen = dynamic(
  () => import('./result-screen').then(m => ({ default: m.ResultScreen })),
  { ssr: false },
)
const DenemeResult = dynamic(
  () => import('./deneme-result').then(m => ({ default: m.DenemeResult })),
  { ssr: false },
)
import { LobbyDailyPlan } from './lobby-daily-plan'
import { PersonalizedMockCard } from './personalized-mock-card'
import { MasteryMapCard } from './mastery-map-card'
import { TytSocialExamPolicyCardView } from '@/components/study/tyt-social-exam-policy-card'
import { TopicsPanel } from './topics-panel'
import { LifeLostOverlay } from './life-lost-overlay'
import { GuestPreviewResult } from './guest-preview-result'
import { PremiumGateModal } from '@/components/premium/premium-gate-modal'
import { AdBanner } from '@/components/ads/ad-banner'
import dynamic from 'next/dynamic'
import { ComponentErrorBoundary } from '@/components/ui/error-boundary'
import { TODAY_PLAN_CONTENT_UNAVAILABLE_MESSAGE } from '@/lib/study/today-plan-contract'

const CommentSection = dynamic(
  () => import('@/components/social/comment-section').then(m => ({ default: m.CommentSection })),
  { ssr: false },
)
const ErrorReportModal = dynamic(
  () => import('@/components/social/error-report-modal').then(m => ({ default: m.ErrorReportModal })),
  { ssr: false },
)

interface QuizEngineProps {
  game: GameSlug
}

export function QuizEngine({ game }: QuizEngineProps) {
  const gameDef = GAMES[game]
  const quizStore = useQuizStore()
  const gameStore = useGameStore()
  const { user, profile } = useAuthStore()
  const tytSocialV2Enabled = isTytSocialV2ClientEnabled()
  const questionExamRef = questionExamRefForGame(game, gameStore.selectedExamRef, tytSocialV2Enabled)
  const tytSocialPolicy = useTytSocialExamPolicy({ game, examRef: questionExamRef })
  const tytSocialPolicyEpoch = tytSocialPolicy.selectionEpoch
  const tytSocialStartBlocked = Boolean(
    user
    && game === 'sosyal'
    && questionExamRef === 'TYT'
    && tytSocialPolicy.eligible
    && tytSocialPolicy.status !== 'active',
  )
  const tytSocialGuestLoginRequired = tytSocialV2Enabled
    && !user && game === 'sosyal' && questionExamRef === 'TYT'
  const tytSocialGuestLoginHref = tytSocialGuestLoginRequired
    ? `/giris?redirect=${encodeURIComponent('/arena/sosyal?exam_ref=TYT')}`
    : undefined
  const [showPremiumModal, setShowPremiumModal] = useState(false)
  const [verifiedExamAttemptId, setVerifiedExamAttemptId] = useState<string | null>(null)
  const { fontSize, fontScale, setFontSize } = useQuizReading()
  const wideQuiz = useWideStudy()
  const coachRegionId = useId()
  const coachTriggerRef = useRef<HTMLButtonElement>(null)
  const [openCoachQuestionId, setOpenCoachQuestionId] = useState<string | null>(null)
  const coachRegionRef = useRef<HTMLElement>(null)
  // Mobilde acilan yardim sorunun ustunde belirir; gorunume getir ve odagi kapatma dugmesine ver.
  useEffect(() => {
    if (!openCoachQuestionId || wideQuiz) return
    const region = coachRegionRef.current
    region?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
    region?.querySelector<HTMLButtonElement>('[data-mobile-coach-close]')?.focus({ preventScroll: true })
  }, [openCoachQuestionId, wideQuiz])
  // "Bugunun 15'i" plani oynanirken true. Plan, yalnizca dogrulanmis oturum
  // basariyla kaydedilince tamamlanir; lobby'ye donunce sifirlanir.
  const planActiveRef = useRef(false)
  const directPlanStartConsumedRef = useRef(false)

  // --- Custom hooks ---
  // Do not create/read learning artifacts while a choice is unsettled. A null
  // epoch alone invalidates the cache but would still start a new request.
  const learningUserId = tytSocialStartBlocked ? undefined : user?.id
  const quizLimit = useQuizLimit()
  const quiz = useQuizGame(game, user?.id)
  const retryAnswerRef = useRef<HTMLButtonElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const handleRetryAnswer = () => {
    optionsRef.current?.querySelector<HTMLElement>('[data-quiz-option="selected"]')?.scrollIntoView?.({ block: 'center' })
    quiz.retryAnswer()
  }
  useEffect(() => {
    if (quiz.answerStatus === 'failed') retryAnswerRef.current?.scrollIntoView?.({ block: 'nearest' })
  }, [quiz.answerStatus])
  // Yorumlar soru kartinin ustunde acilir; mobilde sonuc paneli altta sabit
  // durdugu icin acilan bolumu gorunume getir.
  const commentsRef = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (quiz.showComments) commentsRef.current?.scrollIntoView?.({ block: 'start', behavior: 'smooth' })
  }, [quiz.showComments])
  const isExactTytSocialSection = tytSocialV2Enabled && game === 'sosyal'
    && questionExamRef === 'TYT'
    && quiz.isDeneme
  const sidebar = useSidebarData({ userId: user?.id, game, gameDef, examRef: questionExamRef })
  const dailyQuests = useDailyQuests(user?.id)
  const todayPlan = useTodayPlan(
    game,
    learningUserId,
    questionExamRef,
    gameStore.selectedCategory,
    tytSocialPolicyEpoch,
  )
  const personalizedMock = usePersonalizedMock(game, user?.id, questionExamRef)
  const masteryMap = useMasteryMap(game, learningUserId, questionExamRef, tytSocialPolicyEpoch)
  const selectExamRef = useCallback((examRef: string | null) => {
    const nextExamRef = game === 'sosyal' && tytSocialV2Enabled ? examRef ?? 'TYT' : examRef
    const validCategories = getCategoriesForExam(game, nextExamRef)
    if (gameStore.selectedCategory && !validCategories.includes(gameStore.selectedCategory)) {
      gameStore.setCategory(null)
    }
    gameStore.setExamRef(nextExamRef)
  }, [game, gameStore, tytSocialV2Enabled])
  const selectedCategoryForScope = gameStore.selectedCategory
  const selectedDifficultyForScope = gameStore.selectedDifficulty
  const setCategoryForScope = gameStore.setCategory
  const setDifficultyForScope = gameStore.setDifficulty
  useEffect(() => {
    if (!isExactTytSocialSection) return
    if (selectedCategoryForScope !== null) setCategoryForScope(null)
    if (selectedDifficultyForScope !== null) setDifficultyForScope(null)
  }, [
    isExactTytSocialSection,
    selectedCategoryForScope,
    selectedDifficultyForScope,
    setCategoryForScope,
    setDifficultyForScope,
  ])
  const openLevels = useLevelAvailability(game, questionExamRef, selectedCategoryForScope)
  // Geniş ekran lobisi seviyeyi kendi listesinden seçtirir; kapalı seviye burada da durdurulur.
  const selectDifficulty = useCallback((difficulty: number | null) => {
    if (difficulty !== null && openLevels && !openLevels.includes(difficulty)) {
      toast.info('Bu seviye hazırlanıyor. Şimdilik başka bir seviye seç.')
      return
    }
    setDifficultyForScope(difficulty)
  }, [openLevels, setDifficultyForScope])
  // Sınav veya konu değişince önceden seçilmiş seviye kapanabilir.
  useEffect(() => {
    if (quiz.screen !== 'lobby' || isExactTytSocialSection) return
    if (selectedDifficultyForScope === null || !openLevels || openLevels.includes(selectedDifficultyForScope)) return
    setDifficultyForScope(null)
    toast.info('Seçtiğin seviye bu kapsamda hazırlanıyor; karma seviyeye geçildi.')
  }, [isExactTytSocialSection, openLevels, quiz.screen, selectedDifficultyForScope, setDifficultyForScope])
  const autoPauseSessionKey = quiz.attemptId ?? quizStore.questions[0]?.id ?? null
  const autoPauseActive = quiz.screen === 'game' && !quiz.isDeneme && quizStore.state === 'playing'
    && !quiz.helpOpen && quiz.answerStatus === 'idle'
  const { autoPaused, resume: clearAutoPause } = useGameAutoPause({
    active: autoPauseActive,
    sessionKey: autoPauseSessionKey,
    onPause: quiz.timer.pause,
  })
  const resumeAutoPausedGame = useCallback(() => {
    clearAutoPause()
    if (!quiz.helpOpen && quiz.answerStatus === 'idle' && quiz.mode.timePerQuestion > 0 && useQuizStore.getState().state === 'playing') {
      quiz.timer.start()
    }
  }, [clearAutoPause, quiz.helpOpen, quiz.answerStatus, quiz.mode.timePerQuestion, quiz.timer])
  const sessionSaver = useSessionSaver({
    screen: quiz.screen,
    userId: user?.id,
    attemptId: quiz.attemptId,
    game,
    selectedMode: gameStore.selectedMode,
    selectedCategory: isExactTytSocialSection ? null : gameStore.selectedCategory,
    selectedDifficulty: isExactTytSocialSection ? null : gameStore.selectedDifficulty,
    onSessionSaved: (result) => {
      dailyQuests.updateProgress(result)
      void masteryMap.fetchMastery()
      if (planActiveRef.current) {
        const activePlan = todayPlan.plan
        const answeredIds = [
          ...new Set(
            useQuizStore
              .getState()
              .answers.map((answer) => answer.questionId)
              .filter((questionId): questionId is string => Boolean(questionId)),
          ),
        ]
        if (answeredIds.length > 0) void todayPlan.markCompleted(answeredIds)

        // This event means every assigned plan question is covered by a
        // server-verified session or earlier persisted progress. Question IDs
        // remain local; analytics receives aggregate counts only.
        if (activePlan) {
          const planIds = new Set(activePlan.questions.map((question) => question.id))
          const completedAfter = new Set(
            [...activePlan.completedIds, ...answeredIds].filter((id) => planIds.has(id)),
          )
          if (planIds.size > 0 && completedAfter.size === planIds.size) {
            trackLearningEvent('LearningPlanCompleted', {
              game,
              answeredCount: result.totalQuestions,
              correctCount: result.correctAnswers,
              accuracyPercent: result.accuracy,
            })
          }
        }
      }
    },
  })
  const strategyResult = useMockStrategyResult({
    enabled: verifiedExamAttemptId === quiz.attemptId && isMockStrategyUiEnabled(),
    analysisEnabled: quiz.strategyTracked === true,
    attemptId: quiz.attemptId,
    sessionId: sessionSaver?.savedSession?.sessionId ?? null,
    plannedCount: quizStore.questions.length,
  })

  const startTodayPlan = useCallback(() => {
    if (tytSocialStartBlocked) {
      toast.error('TYT Sosyal seçimini tamamla', 'Çalışma turunu başlatmadan önce cevaplama düzenini seçmelisin.')
      return false
    }
    if (personalizedMock.loading) return false
    const plan = todayPlan.plan
    if (!plan || plan.questions.length === 0) return false
    if (!quizLimit.canPlay) {
      setShowPremiumModal(true)
      return true
    }

    const completedIds = new Set(plan.completedIds)
    const remainingQuestions = plan.questions.filter((question) => !completedIds.has(question.id))
    // Tamamlanan planda "Tekrar Çöz" tüm seti; kısmi planda "Devam Et" yalnız kalanı açar.
    const questionsToStart = remainingQuestions.length > 0 ? remainingQuestions : plan.questions
    const planExamRef = questionExamRefForGame(
      game,
      plan.examRef ?? gameStore.selectedExamRef ?? defaultExamRefForType(profile?.exam_type),
      tytSocialV2Enabled,
    )

    trackEvent('UserQuizStart', {
      props: {
        game,
        mode: 'practice',
        category: 'all',
        difficulty: 'all',
        exam_ref: planExamRef ?? 'all',
      },
    })
    trackLearningEvent('LearningPlanStarted', {
      game,
      planSize: plan.questions.length,
      completedBefore: plan.completedIds.length,
      examRef: planExamRef,
    })
    gameStore.setMode('practice')
    gameStore.setCategory(null)
    gameStore.setDifficulty(null)
    if (game !== 'wordquest') gameStore.setExamRef(planExamRef)
    planActiveRef.current = true
    setVerifiedExamAttemptId(null)
    quiz.handleStartPlanned(questionsToStart, plan.attemptId)
    return true
  }, [
    game,
    gameStore,
    personalizedMock.loading,
    profile?.exam_type,
    quiz,
    quizLimit.canPlay,
    tytSocialV2Enabled,
    todayPlan.plan,
    tytSocialStartBlocked,
  ])

  const handleTytSocialStartBlocked = useCallback(() => {
    if (!tytSocialStartBlocked) return false
    toast.error(
      tytSocialPolicy.status === 'loading' ? 'TYT Sosyal seçimi yükleniyor' : 'TYT Sosyal seçimini tamamla',
      tytSocialPolicy.status === 'loading'
        ? 'Cevaplama düzeni okunana kadar başlayamazsın.'
        : 'Çalışmaya başlamadan önce cevaplama düzenini seçmelisin.',
    )
    return true
  }, [tytSocialPolicy.status, tytSocialStartBlocked])

  // Ders Çalış CTA'sından gelen tek-kullanımlık niyeti, doğrulanmış plan bileti
  // yüklendikten sonra mevcut güvenli başlatma yoluna bağla. URL hemen temizlenir;
  // geri/yenile ve StrictMode aynı planı ikinci kez başlatamaz.
  useEffect(() => {
    if (
      directPlanStartConsumedRef.current
      || quiz.screen !== 'lobby'
      || todayPlan.loading
      || personalizedMock.loading
      || tytSocialStartBlocked
      || typeof window === 'undefined'
    ) return

    const url = new URL(window.location.href)
    if (url.searchParams.get('start') !== 'today-plan') return

    directPlanStartConsumedRef.current = true
    url.searchParams.delete('start')
    window.history.replaceState(
      window.history.state,
      '',
      `${url.pathname}${url.search}${url.hash}`,
    )

    if (todayPlan.unavailableReason) {
      toast.error('Bugünkü plan şu anda başlatılamıyor', TODAY_PLAN_CONTENT_UNAVAILABLE_MESSAGE)
      return
    }
    if (!todayPlan.plan || todayPlan.plan.questions.length === 0) {
      toast.error('Bugünün planı yüklenemedi. Ders lobisinden tekrar deneyebilirsin.')
      return
    }
    // Effect gövdesindeki senkron React state güncellemesini ertele. Bu iş kasıtlı
    // olarak cleanup'ta iptal edilmez: StrictMode'un ilk deneme cleanup'ı URL
    // niyetini tükettiği için ikinci effect aynı başlangıcı yeniden planlayamaz.
    queueMicrotask(() => startTodayPlan())
  }, [
    personalizedMock.loading,
    quiz.screen,
    startTodayPlan,
    todayPlan.loading,
    todayPlan.unavailableReason,
    todayPlan.plan,
    tytSocialStartBlocked,
  ])

  // Lobiye donulunce plan-aktif bayragini sifirla (handleRestart'in TUM
  // cagri-noktalarini (result/deneme-result/misafir-CTA) tek tek sarmalamak
  // yerine screen-gecisine bagli -- use-session-saver'daki savedRef reset
  // deseniyle ayni yaklasim).
  useEffect(() => {
    if (quiz.screen === 'lobby') {
      planActiveRef.current = false
    }
  }, [quiz.screen])

  // Mobil lobi ve aktif oyunda masaustu ust navigasyonu yerine ekrana ozel,
  // dikkat dagitmayan uygulama kabugunu kullan. Cleanup rota/ekran degisiminde
  // global gezinmeyi geri getirir.
  useEffect(() => {
    if (typeof document === 'undefined') return
    const shellClass = quiz.screen === 'game'
      ? 'mobile-quiz-active'
      : quiz.screen === 'lobby'
        ? 'mobile-quiz-lobby'
        : quiz.screen === 'loading'
          ? 'mobile-quiz-loading'
          : quiz.screen === 'result'
            ? 'mobile-quiz-result'
        : null
    if (!shellClass) return
    document.body.classList.add(shellClass)
    return () => document.body.classList.remove(shellClass)
  }, [quiz.screen])

  // Lobby and long explanations can leave the document scrolled below the
  // question. A new question/result is a new reading surface; answer feedback
  // alone must not move the learner's viewport.
  useEffect(() => {
    if (quiz.screen === 'game' || quiz.screen === 'result') {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
    }
  }, [quiz.screen, quizStore.currentIndex])

  // Kullanicinin gercek XP ve streak degerleri
  const userXP = profile?.total_xp ?? 0
  const userStreak = profile?.current_streak ?? 0

  // --- LOBBY ---
  if (quiz.screen === 'lobby') {
    return (
      <>
        <style>{`
          /* Mobil ve tablette uygulama kabugu; bilgisayarda global navigasyon. */
          @media (max-width: 1023px) {
            body.mobile-quiz-lobby [data-app-navbar] { display: none !important; }
            body.mobile-quiz-lobby [data-arena-main] {
              padding-top: 0 !important;
              background: var(--app-bg);
            }
          }
        `}</style>
        {user && !masteryMap.loading && masteryMap.outcomes.length > 0 && (
          <div data-desktop-learning-cards className="mx-auto hidden w-full max-w-[720px] gap-3 px-4 pt-4 md:grid md:grid-cols-2 md:px-5 lg:max-w-[1180px] lg:px-6 lg:pt-6">
            <MasteryMapCard
              outcomes={masteryMap.outcomes}
              discovery={masteryMap.discovery}
              diagnosticAvailable={masteryMap.coverage?.diagnosticAvailable ?? false}
              loading={masteryMap.loading}
            />
          </div>
        )}
        {user && todayPlan.unavailableReason && (
          <p
            role="status"
            data-today-plan-unavailable
            className="mx-auto w-full max-w-[720px] px-3 pt-3 text-sm font-semibold text-[var(--app-text-sub)] md:hidden"
          >
            {TODAY_PLAN_CONTENT_UNAVAILABLE_MESSAGE}
          </p>
        )}
        {user && <div className="mx-auto w-full max-w-[720px] px-3 pt-3 md:px-5 lg:max-w-[1180px] lg:px-6"><TytSocialExamPolicyCardView policy={tytSocialPolicy} /></div>}
        <Lobby
          game={game}
          dailyPlanAction={user ? (
            <LobbyDailyPlan
              plan={todayPlan.plan}
              loading={todayPlan.loading}
              unavailableReason={todayPlan.unavailableReason}
              paperHref={isPaperModeUiEnabled() && todayPlan.plan
                ? paperPackCreateHref(
                    game,
                    questionExamRefForGame(game, todayPlan.plan.examRef ?? questionExamRef, tytSocialV2Enabled),
                  )
                : null}
              onStart={startTodayPlan}
            />
          ) : null}
          selectedMode={gameStore.selectedMode}
          onSelectMode={(m) => {
            gameStore.setMode(m.id)
            if (tytSocialV2Enabled && game === 'sosyal' && questionExamRef === 'TYT' && m.id === 'deneme') {
              gameStore.setCategory(null)
              gameStore.setDifficulty(null)
            }
          }}
          personalizedMockCard={user ? (
            <PersonalizedMockCard
              loading={personalizedMock.loading}
              error={personalizedMock.error}
              onStart={async () => {
                if (handleTytSocialStartBlocked()) return
                if (!quizLimit.canPlay) {
                  setShowPremiumModal(true)
                  return
                }

                const plan = await personalizedMock.generate()
                if (!plan) return

                let strategyTracked = false
                let shouldFinalizeVerifiedExam = false
                if (plan.strategyEligible === true && isMockStrategyUiEnabled()) {
                  const started = await startMockStrategyAttempt(plan.attemptId, crypto.randomUUID())
                  if (!started) {
                    toast.error(
                      'Deneme başlatılamadı',
                      'Doğrulanmış deneme başlangıcı kaydedilemedi. Lütfen tekrar dene.',
                    )
                    return
                  }
                  shouldFinalizeVerifiedExam = true
                  strategyTracked = started.trackingEnabled
                }

                trackEvent('UserQuizStart', {
                  props: {
                    game,
                    mode: 'deneme',
                    source: 'personalized_mock',
                    category: 'all',
                    difficulty: 'all',
                    exam_ref: questionExamRefForGame(game, plan.examRef, tytSocialV2Enabled) ?? 'all',
                    wrong_count: plan.breakdown.wrong,
                    weak_count: plan.breakdown.weak,
                  },
                })
                gameStore.setMode('deneme')
                gameStore.setCategory(null)
                gameStore.setDifficulty(null)
                planActiveRef.current = false
                setVerifiedExamAttemptId(shouldFinalizeVerifiedExam ? plan.attemptId : null)
                if (strategyTracked) {
                  quiz.handleStartPreparedDeneme(plan.questions, plan.attemptId, true)
                } else {
                  quiz.handleStartPreparedDeneme(plan.questions, plan.attemptId)
                }
              }}
            />
          ) : null}
          onStart={() => {
            if (handleTytSocialStartBlocked()) return
            if (personalizedMock.loading) return
            setVerifiedExamAttemptId(null)
            trackEvent(user ? 'UserQuizStart' : 'GuestQuizStart', {
              props: {
                game,
                mode: gameStore.selectedMode,
                category: isExactTytSocialSection ? 'all' : gameStore.selectedCategory ?? 'all',
                difficulty: isExactTytSocialSection ? 'all' : gameStore.selectedDifficulty ?? 'all',
                exam_ref: questionExamRef ?? 'all',
              },
            })
            quiz.handleStart()
          }}
          startBlocked={tytSocialStartBlocked}
          startBlockedLabel={tytSocialPolicy.status === 'loading'
            ? 'Cevaplama düzeni yükleniyor'
            : 'Cevaplama düzenini seç'}
          startHref={tytSocialGuestLoginHref}
          startLabel={tytSocialGuestLoginRequired ? 'Giriş yaparak başla' : undefined}
          onLimitReached={() => setShowPremiumModal(true)}
          userXP={userXP}
          userStreak={userStreak}
          selectedCategory={gameStore.selectedCategory}
          onSelectCategory={gameStore.setCategory}
          selectedDifficulty={gameStore.selectedDifficulty}
          onSelectDifficulty={selectDifficulty}
          openLevels={openLevels}
          selectedExamRef={questionExamRef}
          onSelectExamRef={selectExamRef}
          quizLimit={{
            canPlay: quizLimit.canPlay,
            remaining: quizLimit.remaining,
            isPremium: quizLimit.isPremium,
            isGuest: quizLimit.isGuest,
          }}
          loadError={quiz.loadError}
        />
        {user && (
          <div data-mobile-mastery-map-card className="mx-auto w-full max-w-[720px] px-3 pb-4 md:hidden">
            <MasteryMapCard
              outcomes={masteryMap.outcomes}
              discovery={masteryMap.discovery}
              diagnosticAvailable={masteryMap.coverage?.diagnosticAvailable ?? false}
              loading={masteryMap.loading}
            />
          </div>
        )}
        <PremiumGateModal
          isOpen={showPremiumModal}
          onClose={() => setShowPremiumModal(false)}
          reason="quiz_limit"
        />
      </>
    )
  }

  // --- LOADING ---
  if (quiz.screen === 'loading') {
    return (
      <>
        <style>{`
          /* Mobil ve tablette uygulama kabugu; bilgisayarda global navigasyon. */
          @media (max-width: 1023px) {
            body.mobile-quiz-loading [data-app-navbar],
            body.mobile-quiz-loading [data-bottom-nav] { display: none !important; }
            body.mobile-quiz-loading [data-arena-main] {
              padding: 0 !important;
              background: var(--app-bg);
            }
          }
        `}</style>
        <div className="mx-auto flex min-h-[100dvh] max-w-[720px] flex-col items-center justify-center gap-5 bg-[var(--app-bg)] p-5 text-center text-[var(--app-text)]">
          <div className="relative flex h-48 w-full max-w-[340px] items-center justify-center overflow-hidden rounded-[28px] border-2 border-[var(--app-accent-border)] bg-[var(--app-card)] shadow-[0_6px_0_var(--app-shadow-accent)]">
            <div className="absolute -right-8 -top-12 h-32 w-32 rounded-full border-[22px] border-[var(--app-accent)]/5" />
            <div className="absolute left-5 top-5 flex items-center gap-1.5 rounded-xl bg-[var(--app-accent-tint)] px-2.5 py-1.5 text-[10px] font-black uppercase tracking-[0.12em] text-[var(--app-accent-text)]">
              <Sparkles size={13} fill="currentColor" /> Bilge Çan hazırlıyor
            </div>
            <BilgeChan pose="reading" height={128} className="mt-8 animate-float" priority />
          </div>
          <div>
            <h1 className="text-xl font-black">Sorular hazırlanıyor</h1>
            <p className="mt-1 text-xs font-semibold text-[var(--app-text-sub)]">Seçtiğin moda uygun soruları getiriyoruz.</p>
          </div>
          <div aria-label="Sorular yükleniyor" role="progressbar" className="flex w-full max-w-[280px] gap-2">
            {[0, 1, 2].map((step) => (
              <span
                key={step}
                className="h-2 flex-1 animate-pulse rounded-full bg-[var(--app-accent)]"
                style={{ animationDelay: `${step * 180}ms`, opacity: 1 - step * 0.22 }}
              />
            ))}
          </div>
        </div>
      </>
    )
  }

  // --- RESULT ---
  if (quiz.screen === 'result') {
    const resultShellStyle = (
      <style>{`
        /* Mobil ve tablette uygulama kabugu; bilgisayarda global navigasyon. */
        @media (max-width: 1023px) {
          body.mobile-quiz-result [data-app-navbar],
          body.mobile-quiz-result [data-bottom-nav] { display: none !important; }
          body.mobile-quiz-result [data-arena-main] {
            padding: 0 !important;
            background: var(--app-bg);
          }
        }
      `}</style>
    )
    // Misafir önizleme: 1 soru sonrası kayıt CTA
    if (quiz.isGuestMode) {
      return (
        <>
          {resultShellStyle}
          <GuestPreviewResult game={game} onRestart={quiz.handleRestart} />
        </>
      )
    }

    if (quiz.isDeneme && quiz.denemeConfig) {
      return (
        <>
          {resultShellStyle}
          <div data-game={game} className={game === 'wordquest' ? quizStyles.wordQuestTheme : undefined}>
            <DenemeResult
              gameName={gameDef.name}
              totalTime={quiz.denemeConfig.totalTime}
              elapsedTime={quiz.elapsed.getElapsed()}
              strategyAnalysis={strategyResult.result?.analysis ?? null}
              onRestart={quiz.handleRestart}
              onExit={quiz.handleRestart}
            />
          </div>
        </>
      )
    }
    return (
      <>
        {resultShellStyle}
        <div data-game={game} className={game === 'wordquest' ? quizStyles.wordQuestTheme : undefined}>
          <ResultScreen
            onRestart={quiz.handleRestart}
            onExit={quiz.handleRestart}
            coinsEarned={sessionSaver.savedSession?.coinsEarned ?? null}
            xpCapped={sessionSaver.savedSession?.xpCapped ?? false}
            repeatQuestions={sessionSaver.savedSession?.repeatQuestions ?? 0}
            saveStatus={sessionSaver.saveStatus}
            savedTotalXP={sessionSaver.savedSession?.totalXP ?? null}
            savedMaxStreak={sessionSaver.savedSession?.maxStreak ?? null}
            savedCorrectCount={sessionSaver.savedSession?.correctCount ?? null}
            savedWrongCount={sessionSaver.savedSession?.wrongCount ?? null}
          />
          <ComponentErrorBoundary label="Reklam" variant="minimal">
            <div className="mx-auto max-w-[728px] px-4 pb-6">
              <AdBanner slot="result" />
            </div>
          </ComponentErrorBoundary>
        </div>
      </>
    )
  }

  // --- GAME ---
  const question = quizStore.currentQuestion()
  if (!question) return null

  const lastAnswer = quizStore.answers[quizStore.answers.length - 1]
  const coachOpen = openCoachQuestionId === question.id
  const closeCoach = () => {
    setOpenCoachQuestionId(null)
    coachTriggerRef.current?.focus()
  }
  const questionProgress = ((quizStore.currentIndex + 1) / Math.max(1, quizStore.questions.length)) * 100


  // Konu gucu: gercek veri varsa onu kullan, yoksa kategorileri %0 goster
  const hasBranchAwareTopicStrengths = !(tytSocialV2Enabled && game === 'sosyal' && questionExamRef === 'TYT')
  const sidebarTopics = !hasBranchAwareTopicStrengths
    ? []
    : sidebar.topicData.length > 0
      ? sidebar.topicData
      : getCategoriesForExam(game, questionExamRef).map((cat) => ({
          label: cat.charAt(0).toUpperCase() + cat.slice(1).replace(/_/g, ' '),
          percentage: 0,
        }))

  return (
    <>
    <style>{`
      /* Mobil ve tablette uygulama kabugu; bilgisayarda global navigasyon. */
      @media (max-width: 1023px) {
        body.mobile-quiz-active [data-app-navbar],
        body.mobile-quiz-active [data-bottom-nav] { display: none !important; }
        body.mobile-quiz-active [data-arena-main] {
          padding-top: 0 !important;
          padding-bottom: 0 !important;
          background: var(--app-bg);
        }
      }
      .game-auto-paused *, .game-auto-paused *::before, .game-auto-paused *::after {
        animation-play-state: paused !important;
      }
    `}</style>
    {/* Can kaybi kirmizi flash */}
    {quiz.showLifeLost && <LifeLostOverlay />}

    <div data-responsive-quiz-shell data-quiz-design="academy" data-game={game} data-quiz-font-size={fontSize} data-quiz-mode={quiz.isDeneme ? 'exam' : 'practice'} style={{ '--quiz-color': gameDef.colorHex, '--quiz-font-scale': fontScale } as CSSProperties} className={`${quizStyles.root} relative mx-auto min-h-[100dvh] w-full max-w-[440px] bg-[var(--app-bg)] p-3 text-[var(--app-text)] md:max-w-[720px] md:p-5 lg:my-6 lg:min-h-0 lg:max-w-[1120px] lg:rounded-[32px] lg:border-2 lg:border-[var(--app-border)] lg:shadow-[0_8px_0_var(--app-shadow)] ${autoPaused ? 'game-auto-paused' : ''}`}>
      {autoPaused && (
        <div className="fixed inset-0 z-[180] flex items-center justify-center bg-[var(--app-overlay)] px-5 backdrop-blur-sm" role="dialog" aria-modal="true" aria-labelledby="auto-pause-title">
          <section className="w-full max-w-sm rounded-[26px] border-2 border-[var(--app-border)] bg-[var(--app-card)] p-5 text-center shadow-[0_8px_0_rgba(15,23,42,.18)]">
            <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[20px] bg-[var(--app-accent-tint)] text-[var(--app-accent-text)]"><Pause size={28} fill="currentColor" /></span>
            <p className="mt-4 text-[10px] font-black uppercase tracking-[0.15em] text-[var(--app-accent-text)]">Pil koruması</p>
            <h2 id="auto-pause-title" className="mt-1 text-xl font-black text-[var(--app-text)]">Oyun duraklatıldı</h2>
            <p className="mt-2 text-xs font-semibold leading-5 text-[var(--app-text-sub)]">Sekme arka plana geçti veya bir süredir işlem yapılmadı. Süre ve hareketler sen dönene kadar durdu.</p>
            <button type="button" onClick={resumeAutoPausedGame} className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl bg-[var(--app-accent)] text-sm font-black text-white shadow-[0_5px_0_var(--app-accent-strong)] active:translate-y-1 active:shadow-none">
              <Play size={17} fill="currentColor" /> Devam Et
            </button>
          </section>
        </div>
      )}
      {/* Mobil odak modu: ilerleme, süre ve oturum kaynakları tek bakışta. */}
      <header
        className={`${quizStyles.header} sticky top-0 z-30 -mx-3 -mt-3 mb-3 overflow-hidden rounded-b-[24px] px-3 pb-2.5 pt-[max(8px,env(safe-area-inset-top))] text-white shadow-[0_5px_0_rgba(29,78,216,.28)] md:-mx-5 md:-mt-5 md:px-5 md:pt-4 lg:top-[var(--navbar-h)] lg:rounded-t-[30px]`}
        style={{ background: `var(--quiz-header-background, linear-gradient(135deg, ${gameDef.colorHex}, ${gameDef.colorHex}d9)), var(--app-bg)` }}
      >
        <div className="pointer-events-none absolute -right-8 -top-12 h-28 w-28 rounded-full border-[20px] border-white/10" />
        <div className={`${quizStyles.wideOnly} ${quizStyles.heading}`}>
          <p>{quiz.isDeneme ? 'SINAV ZAMANI' : 'BİLGİNİ OYUNA TAŞI'}</p>
          <h1>{gameDef.name} <span> / {quiz.mode.name}</span></h1>
        </div>
        <div data-quiz-header-main className="flex min-h-12 items-center gap-2.5">
          <button
            type="button"
            onClick={quiz.handleRestart}
            aria-label="Oyundan çık"
            data-quiz-exit
            className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border-2 border-white/30 bg-white/15 text-white shadow-[0_3px_0_rgba(15,23,42,.14)] active:translate-y-0.5"
          >
            <X size={20} strokeWidth={3} />
          </button>

          <div className="min-w-0 flex-1">
            <div data-quiz-progress-label className="mb-1.5 flex items-center justify-between gap-2 text-[10px] font-black uppercase tracking-[0.1em]">
              <span className="truncate text-white">{gameDef.name} · {quiz.mode.name}</span>
              <span className="flex shrink-0 items-center gap-2 text-white/80">
                {!quiz.isDeneme && quizStore.livesEnabled && (
                  <span data-quiz-lives-compact aria-label={`${quizStore.lives} can`} className="flex items-center gap-0.5 text-white md:hidden">
                    <Heart size={11} fill="currentColor" aria-hidden="true" />{quizStore.lives}
                  </span>
                )}
                {quizStore.currentIndex + 1} / {quizStore.questions.length}
              </span>
            </div>
            <div
              role="progressbar"
              aria-label="Oyun ilerlemesi"
              aria-valuemin={1}
              aria-valuemax={quizStore.questions.length}
              aria-valuenow={quizStore.currentIndex + 1}
              className="h-3 overflow-hidden rounded-full bg-black/15 p-[2px]"
            >
              <div
                className="h-full rounded-full transition-[width] duration-500"
                style={{ width: `${questionProgress}%`, background: '#ffffff' }}
              />
            </div>
          </div>

          {!quiz.isDeneme && quiz.mode.timePerQuestion > 0 && (
            <div
              aria-label={`Kalan süre: ${quiz.timer.seconds} saniye`}
              data-quiz-timer
              data-urgent={quiz.timer.seconds <= 5}
              className="relative flex h-11 min-w-12 shrink-0 flex-col items-center justify-center rounded-2xl border-2 border-white/30 bg-white/15 px-2 text-white shadow-[0_3px_0_rgba(15,23,42,.14)]"
            >
              <span className="flex items-center gap-1 text-[9px] font-black uppercase"><Clock3 size={11} /> sn</span>
              <span className="text-sm font-black tabular-nums">{quiz.timer.seconds}</span>
            </div>
          )}
          <QuizReadingSettings fontSize={fontSize} onChange={setFontSize} showSound={!quiz.isDeneme}
            onOpenChange={quiz.setReadingPaused}
            timerBehavior={quiz.isDeneme ? 'continues' : quiz.mode.timePerQuestion > 0 ? 'paused' : undefined}
            stats={!quiz.isDeneme ? { streak: quizStore.streak, xp: quizStore.xpEarned } : undefined} />
        </div>

        {!quiz.isDeneme && (
          <div data-quiz-resources className="relative mt-1 flex items-center justify-between rounded-2xl bg-black/10 px-3 py-1.5 text-[11px] font-black">
            <div className="flex items-center gap-3">
              {quizStore.livesEnabled && (
                <span data-quiz-lives aria-label={`${quizStore.lives} can`} className="flex items-center gap-1 text-white">
                  <Heart size={15} fill="currentColor" />{quizStore.lives}
                </span>
              )}
              <span data-quiz-streak aria-label={`${quizStore.streak} seri`} className="flex items-center gap-1 text-[var(--app-warn-border)]">
                <Flame size={15} fill="currentColor" />{quizStore.streak}
              </span>
              <span data-quiz-xp aria-label={`${quizStore.xpEarned} oturum XP`} className="flex items-center gap-1 text-[var(--wisdom-bg)]">
                <Sparkles size={15} fill="currentColor" />+{quizStore.xpEarned} XP
              </span>
            </div>
            <SoundToggle />
          </div>
        )}
      </header>

      <div className={`${quizStyles.columns} ${quiz.isDeneme ? quizStyles.examColumns : ''} grid grid-cols-1 gap-3 ${!quiz.isDeneme ? 'lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-5' : ''}`}>
        {/* Mobilde sorudan once, bilgisayarda sag yardim panelinde. */}
        {!quiz.isDeneme && (
          <aside ref={coachRegionRef} id={coachRegionId} data-mobile-open={coachOpen} className={`${quizStyles.coachSlot} order-first lg:col-start-2 lg:row-start-1`}>
            <button type="button" data-mobile-coach-close className={quizStyles.mobileCoachClose} onClick={closeCoach}>Yardımı kapat ve soruya dön</button>
            <BilgeChanCompanion
              key={`m-${quizStore.currentIndex}`}
              attemptId={quiz.attemptId}
              quizState={quizStore.state}
              lastIsCorrect={lastAnswer?.isCorrect ?? null}
              question={question}
              optionOrder={quiz.optionOrderFor(question.id, question.content.options.length)}
              correctOption={lastAnswer?.correctOption ?? null}
              onHelpToggle={quiz.setHelpPaused}
              active={wideQuiz || coachOpen}
              compact
              appearance="academy"
              height={108}
            />
          </aside>
        )}

      {/* Ana soru sutunu */}
      <div className={`${quizStyles.main} flex flex-col gap-3 lg:col-start-1 lg:row-start-1 lg:row-span-2`}>
        {/* Deneme timer */}
        {quiz.isDeneme && quiz.denemeConfig && (
          <div data-quiz-exam-timer className="animate-fadeUp rounded-[20px] border-2 border-[var(--app-accent-border)] bg-[var(--app-card)] p-3 text-[var(--app-text)] shadow-[0_4px_0_var(--app-shadow-accent)]">
            <div className="mb-1 flex items-center justify-between">
              <span className="text-xs font-bold tracking-widest text-[var(--text-sub)]">
                DENEME SINAVI — {trUpper(gameDef.name)}
              </span>
              <span className="text-xs font-bold text-[var(--text-sub)]">
                {quizStore.currentIndex + 1}/{quizStore.questions.length}
              </span>
            </div>
            <DenemeTimer
              totalTime={quiz.denemeConfig.totalTime}
              onTimeUp={quiz.handleDenemeTimeUp}
              isPaused={quiz.screen !== 'game'}
            />
          </div>
        )}

        {/* Aciklama paneli — cevap sonrasi sorunun USTUNDE: "Sonraki Soru"
            kaydirmadan erisilebilir (mobil/desktop). Deneme'de de gosterilir:
            otomatik ilerleme kaldirildi, kullanici butonla gecer (Ensar 06-16). */}
        {quizStore.state === 'answered' && lastAnswer && (
          <>
            <ExplanationPanel
              question={question}
              attemptId={quiz.attemptId}
              optionOrder={quiz.optionOrderFor(question.id, question.content.options.length)}
              selectedOption={lastAnswer.selectedOption}
              isCorrect={lastAnswer.isCorrect}
              correctOption={lastAnswer.correctOption}
              solution={lastAnswer.solution}
              isLastQuestion={quizStore.isLastQuestion() || quizStore.livesExhausted}
              onNext={quiz.handleNext}
              onOpenComments={() => quiz.setShowComments(!quiz.showComments)}
            />

            {quiz.showComments && (
              <div ref={commentsRef} className="scroll-mt-24">
                <ComponentErrorBoundary label="Yorumlar" variant="inline">
                  <CommentSection questionId={question.id} isLoggedIn={!!user} />
                </ComponentErrorBoundary>
              </div>
            )}
          </>
        )}

        {/* Hata bildirimi — oyun boyunca mount (cevaptan BAĞIMSIZ raporlama:
            QuestionCard'daki tek "Bildir" butonu tetikler).
            Önceden yalnız answered'da mount'tu → denemede cevaplamadan rapor
            atılamıyordu (Ensar 06-16). */}
        <ComponentErrorBoundary label="Hata Bildirimi" variant="minimal">
          <ErrorReportModal
            questionId={question.id}
            isOpen={quiz.showReportModal}
            hasAnswered={quizStore.state === 'answered' && lastAnswer?.questionId === question.id}
            optionCount={question.content.options.length}
            onClose={() => quiz.setShowReportModal(false)}
            // #379 + P1 fix (Codex PR#242): AWAIT'li gönderim, res.ok'a göre {ok,error}
            // → modal sahte başarı göstermez. Mantık test-edilebilir helper'a çıkarıldı.
            onSubmit={(data) => submitQuestionReport(
              question.id,
              data,
              { attemptId: quiz.attemptId },
            )}
          />
        </ComponentErrorBoundary>

        {/* Soru + Timer */}
          <div className="flex flex-col-reverse gap-3 animate-fadeUp" style={{ animationDelay: '0.08s', animationFillMode: 'both' }}>
          <div className="flex-1">
            <QuestionCard
              question={question}
              currentIndex={quizStore.currentIndex}
              totalQuestions={quizStore.questions.length}
              onReport={() => quiz.setShowReportModal(true)}
              coachControl={!quiz.isDeneme ? {
                open: coachOpen,
                id: coachRegionId,
                onToggle: () => setOpenCoachQuestionId(coachOpen ? null : question.id),
              } : undefined}
              coachTriggerRef={coachTriggerRef}
            >
              {quiz.showBurst && <BurstParticles />}
            </QuestionCard>
          </div>

        </div>

        {/* Secenekler */}
        <div ref={optionsRef} className={`${quizStyles.options} flex flex-col gap-2`}>
          {question.content.options.map((opt, idx) => (
            <OptionButton
              key={`${quizStore.currentIndex}-${idx}`}
              index={idx}
              text={opt}
              state={quiz.getOptionState(idx)}
              disabled={quiz.answerStatus === 'pending' || quiz.answerStatus === 'failed'}
              pending={quiz.answerStatus === 'pending' && quiz.getOptionState(idx) === 'selected'}
              onClick={() => quiz.handleAnswer(idx)}
              delay={idx * 55}
            />
          ))}
        </div>

        {quiz.answerStatus === 'pending' && (
          <p role="status" className="mt-3 rounded-2xl border border-[var(--app-accent)] bg-[var(--app-accent-tint)] px-4 py-3 text-sm font-semibold text-[var(--app-accent-ink)]">
            Cevabın doğrulanıyor…
          </p>
        )}
        {quiz.answerStatus === 'failed' && (
          <div role="alert" className="mt-3 rounded-2xl border border-[var(--app-danger)] bg-[var(--app-card)] p-4 text-sm text-[var(--app-text)]">
            <p>Cevabın doğrulanamadı. Seçimin korunuyor; bağlantını kontrol edip tekrar deneyebilirsin.</p>
            {quiz.isDeneme && <p className="mt-2">Sınav süresi devam ediyor.</p>}
            <button ref={retryAnswerRef} type="button" onClick={handleRetryAnswer}
              className="mt-3 min-h-12 rounded-xl bg-[var(--app-accent)] px-4 font-bold text-white">
              Aynı cevabı tekrar gönder
            </button>
          </div>
        )}

        {/* XP popup */}
        {!quiz.isDeneme && quiz.showXPPopup && quizStore.lastXPResult && (
          <div className="relative h-0 overflow-visible">
            <div className="absolute right-4 -top-10">
              <XPPopup
                total={quizStore.lastXPResult.total}
                hasBonus={quizStore.lastXPResult.hasBonus}
                streak={quizStore.streak}
              />
            </div>
          </div>
        )}

      </div>

        {/* DOM order stays unchanged for mobile and assistive technology. */}
        {!quiz.isDeneme && hasBranchAwareTopicStrengths && (
          <aside className={`${quizStyles.topicsSlot} order-last lg:col-start-2 lg:row-start-2`}>
            <ComponentErrorBoundary label="Konu Gücü" variant="inline">
              <TopicsPanel topics={sidebarTopics} />
            </ComponentErrorBoundary>
          </aside>
        )}
      </div>
    </div>
    </>
  )
}
