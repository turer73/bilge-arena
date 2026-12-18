import { z } from 'zod'

/**
 * TYT zor soru pilotu (Aşama A, docs/quality/tyt-difficulty-apply-plan.md).
 *
 * Pilot soruları ve cevap anahtarı herkese açık bu depoda tutulmaz. Sayfa
 * soruları ortam değişkenindeki PDF bağlantısından gösterir ve öğrencinin
 * cevaplarını site içi formla toplar (tablo: tyt_hard_pilot_responses).
 * Bağlantı geçerli bir https adresi değilse pilot kapalı sayılır.
 */
export const TYT_HARD_PILOT_PATH = '/arena/pilot/tyt-zor'
export const TYT_HARD_PILOT_API_PATH = '/api/pilot/tyt-zor'
export const TYT_HARD_PILOT_QUESTION_COUNT = 20

function httpsUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

/** Pilot açıksa öğrenci kitapçığının https bağlantısı, değilse null. */
export function readTytHardPilotPdfUrl(
  env: Record<string, string | undefined> = process.env,
): string | null {
  if (env.TYT_HARD_PILOT_ENABLED !== 'true') return null
  return httpsUrl(env.TYT_HARD_PILOT_PDF_URL)
}

export const TYT_HARD_PILOT_CHOICES = ['A', 'B', 'C', 'D', 'E'] as const

const answerSchema = z.object({
  cevap: z.enum(TYT_HARD_PILOT_CHOICES).nullable(),
  sure_dk: z.number().int().min(0).max(180).nullable(),
  zorluk: z.number().int().min(1).max(5),
  tahmin: z.boolean(),
  hatali: z.boolean(),
}).strict()

const questionNumber = z.number().int().min(1).max(TYT_HARD_PILOT_QUESTION_COUNT).nullable()

const feedbackSchema = z.object({
  kiyas_deneme: z.enum(['daha_kolay', 'benzer', 'daha_zor']).nullable(),
  kiyas_uzman: z.enum(['daha_kolay', 'benzer', 'daha_zor', 'cozmedim']).nullable(),
  en_iyi: questionNumber,
  en_kotu: questionNumber,
  neden: z.string().trim().max(500),
}).strict()

export const tytHardPilotSubmissionSchema = z.object({
  answers: z.array(answerSchema).length(TYT_HARD_PILOT_QUESTION_COUNT),
  feedback: feedbackSchema,
}).strict()

export type TytHardPilotAnswer = z.infer<typeof answerSchema>
export type TytHardPilotFeedback = z.infer<typeof feedbackSchema>
export type TytHardPilotSubmission = z.infer<typeof tytHardPilotSubmissionSchema>
