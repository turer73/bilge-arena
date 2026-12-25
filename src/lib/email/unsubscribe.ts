import 'server-only'
import { createHmac, timingSafeEqual } from 'node:crypto'

/**
 * Haftalık e-postadaki kapatma bağlantısı.
 *
 * Bağlantı giriş istemeden çalışmalı, ama başkasının kimliğini deneyerek
 * tercihi değiştirmek mümkün olmamalı; bu yüzden kullanıcı kimliği imzalanır.
 * Süre sınırı yok: aylar önceki e-postadaki bağlantı da kapatabilmeli.
 */
const SIGNING_DOMAIN = 'email-unsubscribe.v1'
const TOKEN_FORMAT = /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.([A-Za-z0-9_-]{43})$/

export const EMAIL_PREFERENCE_PATH = '/e-posta-tercihi'

function signingSecret(): string | null {
  const candidates = [
    process.env.QUESTION_GRADING_SECRET,
    process.env.ACTIVATION_REWARD_SECRET,
    process.env.SUPABASE_SERVICE_KEY,
    process.env.SUPABASE_SERVICE_ROLE_KEY,
  ]
  const configured = candidates.find((value) => value?.trim().length && value.trim().length >= 32)
  if (configured) return configured.trim()
  if (process.env.NODE_ENV !== 'production') return 'bilge-arena-local-email-unsubscribe-secret'
  return null
}

/** Alan etiketi, aynı gizli anahtarı paylaşan diğer token'larla takası önler. */
function mac(secret: string, userId: string): Buffer {
  return createHmac('sha256', secret).update(`${SIGNING_DOMAIN}|${userId}`).digest()
}

export function signUnsubscribeToken(userId: string): string | null {
  const secret = signingSecret()
  return secret ? `${userId}.${mac(secret, userId).toString('base64url')}` : null
}

/** İmza tutuyorsa kullanıcı kimliğini, tutmuyorsa null döndürür. */
export function verifyUnsubscribeToken(raw: unknown): string | null {
  const secret = signingSecret()
  const parsed = typeof raw === 'string' ? TOKEN_FORMAT.exec(raw) : null
  if (!secret || !parsed) return null
  const userId = parsed[1]!
  const supplied = Buffer.from(parsed[2]!, 'base64url')
  const expected = mac(secret, userId)
  return supplied.length === expected.length && timingSafeEqual(supplied, expected) ? userId : null
}

export function unsubscribeUrl(userId: string): string | null {
  const token = signUnsubscribeToken(userId)
  if (!token) return null
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'https://bilgearena.com').trim()
  return `${siteUrl}${EMAIL_PREFERENCE_PATH}?t=${token}`
}
