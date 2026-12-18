import { NextResponse, type NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { createRateLimiter } from '@/lib/utils/rate-limit'
import { getClientIp } from '@/lib/utils/client-ip'
import { readTytHardPilotPdfUrl, tytHardPilotSubmissionSchema } from '@/lib/pilot/tyt-hard-pilot'

const ipLimiter = createRateLimiter('tyt-hard-pilot-ip', 20, 60_000)
const userLimiter = createRateLimiter('tyt-hard-pilot-user', 5, 60_000)

/**
 * POST /api/pilot/tyt-zor
 *
 * TYT zor soru pilotu cevaplarını kaydeder (kullanıcı başına tek kayıt).
 * Madde 9 proxy paterni: tablo client'a SELECT-only, yazma service-role ile
 * burada auth + doğrulama sonrasında yapılır. Pilot kapalıyken 404 döner.
 */
export async function POST(request: NextRequest) {
  if (!readTytHardPilotPdfUrl()) {
    return NextResponse.json({ error: 'Deneme kapalı' }, { status: 404 })
  }

  const ipRl = await ipLimiter.check(getClientIp(request.headers))
  if (!ipRl.success) {
    return NextResponse.json(
      { error: 'Cok fazla istek' },
      { status: 429, headers: { 'Retry-After': String(ipRl.retryAfter ?? 60) } },
    )
  }

  const cookieClient = await createClient()
  const { data: { user } } = await cookieClient.auth.getUser()
  if (!user) {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  }

  const userRl = await userLimiter.check(user.id)
  if (!userRl.success) {
    return NextResponse.json(
      { error: 'Cok hizli istek' },
      { status: 429, headers: { 'Retry-After': String(userRl.retryAfter ?? 60) } },
    )
  }

  let body: unknown
  try {
    body = await request.json()
  } catch {
    return NextResponse.json({ error: 'Gecersiz body' }, { status: 400 })
  }
  const parsed = tytHardPilotSubmissionSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Eksik veya gecersiz cevap' }, { status: 400 })
  }

  const admin = createServiceRoleClient()
  const { error } = await admin.from('tyt_hard_pilot_responses').insert({
    user_id: user.id,
    answers: parsed.data.answers,
    feedback: parsed.data.feedback,
  })
  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ error: 'Cevaplarin zaten alindi' }, { status: 409 })
    }
    return NextResponse.json({ error: 'Kaydedilemedi' }, { status: 500 })
  }

  return NextResponse.json({ ok: true }, { status: 201 })
}
