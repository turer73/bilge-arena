import { describe, expect, it } from 'vitest'
import { readTytHardPilotPdfUrl, tytHardPilotSubmissionSchema } from '../tyt-hard-pilot'

const open = { TYT_HARD_PILOT_ENABLED: 'true', TYT_HARD_PILOT_PDF_URL: 'https://example.com/pilot.pdf' }

describe('readTytHardPilotPdfUrl', () => {
  it('returns the PDF link when the pilot is enabled', () => {
    expect(readTytHardPilotPdfUrl(open)).toBe('https://example.com/pilot.pdf')
  })

  it('is closed by default', () => {
    expect(readTytHardPilotPdfUrl({ ...open, TYT_HARD_PILOT_ENABLED: undefined })).toBeNull()
  })

  it('is closed when the link is missing or not https', () => {
    expect(readTytHardPilotPdfUrl({ ...open, TYT_HARD_PILOT_PDF_URL: undefined })).toBeNull()
    expect(readTytHardPilotPdfUrl({ ...open, TYT_HARD_PILOT_PDF_URL: 'http://example.com/pilot.pdf' })).toBeNull()
    expect(readTytHardPilotPdfUrl({ ...open, TYT_HARD_PILOT_PDF_URL: 'javascript:alert(1)' })).toBeNull()
    expect(readTytHardPilotPdfUrl({ ...open, TYT_HARD_PILOT_PDF_URL: 'not a url' })).toBeNull()
  })
})

describe('tytHardPilotSubmissionSchema', () => {
  const answer = { cevap: 'A', sure_dk: 4, zorluk: 4, tahmin: false, hatali: false }
  const feedback = { kiyas_deneme: null, kiyas_uzman: null, en_iyi: null, en_kotu: null, neden: '' }

  it('accepts 20 answers with a difficulty each', () => {
    const answers = Array.from({ length: 20 }, () => answer)
    expect(tytHardPilotSubmissionSchema.safeParse({ answers, feedback }).success).toBe(true)
  })

  it('rejects missing difficulty, extra keys, wrong counts and long reasons', () => {
    const many = (a: object) => Array.from({ length: 20 }, () => a)
    expect(tytHardPilotSubmissionSchema.safeParse({ answers: many({ ...answer, zorluk: null }), feedback }).success).toBe(false)
    expect(tytHardPilotSubmissionSchema.safeParse({ answers: many({ ...answer, ad: 'x' }), feedback }).success).toBe(false)
    expect(tytHardPilotSubmissionSchema.safeParse({ answers: many(answer).slice(2), feedback }).success).toBe(false)
    expect(tytHardPilotSubmissionSchema.safeParse({ answers: many(answer), feedback: { ...feedback, neden: 'x'.repeat(501) } }).success).toBe(false)
    expect(tytHardPilotSubmissionSchema.safeParse({ answers: many(answer), feedback: { ...feedback, en_iyi: 21 } }).success).toBe(false)
  })
})
