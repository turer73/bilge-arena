/**
 * TYT zor soru pilotu (Aşama A, docs/quality/tyt-difficulty-apply-plan.md).
 *
 * Pilot soruları ve cevap anahtarı herkese açık bu depoda tutulmaz. Sayfa yalnız
 * ortam değişkenlerindeki PDF ve sonuç formu bağlantılarını gösterir; ikisi de
 * geçerli bir https adresi değilse pilot kapalı sayılır.
 */
export type TytHardPilotLinks = { pdfUrl: string; formUrl: string }

function httpsUrl(value: string | undefined): string | null {
  if (!value) return null
  try {
    const url = new URL(value.trim())
    return url.protocol === 'https:' ? url.toString() : null
  } catch {
    return null
  }
}

export function readTytHardPilotLinks(
  env: Record<string, string | undefined> = process.env,
): TytHardPilotLinks | null {
  if (env.TYT_HARD_PILOT_ENABLED !== 'true') return null
  const pdfUrl = httpsUrl(env.TYT_HARD_PILOT_PDF_URL)
  const formUrl = httpsUrl(env.TYT_HARD_PILOT_FORM_URL)
  return pdfUrl && formUrl ? { pdfUrl, formUrl } : null
}

export const TYT_HARD_PILOT_PATH = '/arena/pilot/tyt-zor'
