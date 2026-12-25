import { NextResponse } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { EMAIL_PREFERENCE_PATH, verifyUnsubscribeToken } from '@/lib/email/unsubscribe'
import { createRateLimiter } from '@/lib/utils/rate-limit'
import { getClientIp } from '@/lib/utils/client-ip'

const ipLimiter = createRateLimiter('email-unsubscribe-ip', 20, 60_000)

function backToPage(query = '') {
  return new Response(null, {
    status: 303,
    headers: { Location: `${EMAIL_PREFERENCE_PATH}${query}`, 'Cache-Control': 'private, no-store' },
  })
}

/**
 * POST /api/email/unsubscribe — haftalık e-postayı kapatır ya da yeniden açar.
 *
 * Giriş istemez; yetki e-postadaki imzalı bağlantıdır. Değişiklik yalnız
 * POST ile yapılır: e-posta tarayıcıları bağlantıları kendiliğinden açar ve
 * GET ile kapatmak kullanıcının haberi olmadan tercihi değiştirirdi.
 */
export async function POST(request: Request) {
  const rl = await ipLimiter.check(getClientIp(request.headers))
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Çok fazla istek' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } },
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return backToPage()
  }

  const token = form.get('t')
  const choice = form.get('secim')
  const userId = verifyUnsubscribeToken(token)
  if (!userId || (choice !== 'kapat' && choice !== 'ac')) return backToPage()

  const { data, error } = await createServiceRoleClient()
    .from('profiles')
    .update({ notifications: choice === 'ac' })
    .eq('id', userId)
    .is('deleted_at', null)
    .select('id')
    .maybeSingle()

  if (error || !data) {
    console.error('[EmailUnsubscribe] tercih kaydedilemedi:', error?.code ?? 'profil yok')
    return backToPage(`?t=${token}&hata=1`)
  }
  return backToPage(`?t=${token}`)
}
