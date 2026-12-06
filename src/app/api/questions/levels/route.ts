import { NextResponse, type NextRequest } from 'next/server'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { createRateLimiter } from '@/lib/utils/rate-limit'
import { getClientIp } from '@/lib/utils/client-ip'
import { parseLevelScope } from '@/lib/questions/level-scope'
import { getOpenLevels } from '@/lib/questions/level-availability'

const ipLimiter = createRateLimiter('questions-levels-ip', 120, 60_000)

/**
 * GET /api/questions/levels?game=X[&examRef=TYT&category=Y]
 *
 * Yeterli tekrarsız sorusu olan zorluk seviyeleri: { levels: number[] }.
 * Misafir lobisi de kullanır; yanıt kişisel veri, soru içeriği veya sayı taşımaz.
 */
export async function GET(request: NextRequest) {
  const rl = await ipLimiter.check(getClientIp(request.headers))
  if (!rl.success) {
    return NextResponse.json(
      { error: 'Çok fazla istek' },
      { status: 429, headers: { 'Retry-After': String(rl.retryAfter ?? 60) } },
    )
  }

  const scope = parseLevelScope(new URL(request.url).searchParams)
  if (!scope) {
    return NextResponse.json({ error: 'Geçersiz kapsam' }, { status: 400 })
  }

  try {
    const levels = await getOpenLevels(createServiceRoleClient(), scope.game, scope)
    return NextResponse.json(
      { levels },
      { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=600, stale-while-revalidate=600' } },
    )
  } catch (error) {
    console.error('[/api/questions/levels]', error instanceof Error ? error.message : 'unknown')
    return NextResponse.json(
      { error: 'Seviye bilgisi okunamadı' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    )
  }
}
