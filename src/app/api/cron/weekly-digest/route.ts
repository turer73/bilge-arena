import { NextResponse } from 'next/server'
import { sendEmail } from '@/lib/email/send'
import { unsubscribeUrl } from '@/lib/email/unsubscribe'
import { createServiceRoleClient } from '@/lib/supabase/service-role'
import { escapeHtml } from '@/lib/utils/security'
import { withCronMonitor } from '@/lib/observability/cron-monitor'

const CRON_SECRET = process.env.CRON_SECRET
const MAX_EMAILS_PER_RUN = 50
/** PostgREST tek yanitta en fazla bu kadar satir dondurur. */
const PAGE_SIZE = 1000

/**
 * GET /api/cron/weekly-digest
 * Haftalik ozet email gonderir. Vercel Cron tarafindan tetiklenir
 * (pazartesi 09:00 UTC, TR 12:00).
 * Guvenlik: CRON_SECRET header'i gerekli.
 *
 * Sorgu ya da gonderim hatasi 500 doner; withCronMonitor bunu Sentry'ye
 * bildirir. Hata "aktif kullanici yok" gibi gorunmemeli.
 */
async function sendWeeklyDigest(req: Request) {
  // Cron guvenlik kontrolu — CRON_SECRET zorunlu
  if (!CRON_SECRET) {
    return NextResponse.json({ error: 'CRON_SECRET ayarlanmamis' }, { status: 500 })
  }
  const authHeader = req.headers.get('authorization')
  if (authHeader !== `Bearer ${CRON_SECRET}`) {
    return NextResponse.json({ error: 'Yetkisiz' }, { status: 401 })
  }

  if (!process.env.RESEND_API_KEY) {
    return NextResponse.json({ error: 'RESEND_API_KEY ayarlanmamis' }, { status: 500 })
  }

  // Mig 049 prereq: cron user context'siz, hep service-role. auth.admin
  // cagrilari zaten service-role gerektiriyor.
  const supabase = createServiceRoleClient()

  const now = new Date()
  const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString()

  // Son 7 gunde test bitirenler. game_sessions tablosunda created_at yok;
  // zaman kolonlari started_at ve completed_at.
  const sessions = await readAllRows((from, to) => supabase
    .from('game_sessions')
    .select('user_id')
    .eq('status', 'completed')
    .gte('completed_at', oneWeekAgo)
    .order('id')
    .range(from, to))

  if (sessions.error) return queryFailed('game_sessions', sessions.error)

  const sessionCounts = new Map<string, number>()
  for (const s of sessions.rows) {
    sessionCounts.set(s.user_id, (sessionCounts.get(s.user_id) || 0) + 1)
  }

  if (sessionCounts.size === 0) {
    return NextResponse.json({ sent: 0, message: 'Aktif kullanici yok' })
  }

  const activeIds = Array.from(sessionCounts.keys())

  // Hesabini silenlere (deleted_at) ve haftalik emaili kapatanlara
  // (notifications = false, bkz. /e-posta-tercihi) email gitmez. Sinir bu
  // elemeden sonra uygulanir; kapatanlar baskasinin yerini tutmaz.
  const eligible = []
  let checkedCount = 0
  while (checkedCount < activeIds.length && eligible.length < MAX_EMAILS_PER_RUN) {
    const batch = activeIds.slice(checkedCount, checkedCount + MAX_EMAILS_PER_RUN)
    const { data, error } = await supabase.from('profiles')
      .select('id, display_name, total_xp, current_streak')
      .in('id', batch)
      .is('deleted_at', null)
      .eq('notifications', true)
    if (error) return queryFailed('profiles', error)
    eligible.push(...data)
    checkedCount += batch.length
  }
  const recipients = eligible.slice(0, MAX_EMAILS_PER_RUN)
  const overLimit = activeIds.length - checkedCount + eligible.length - recipients.length

  // XP'ler kullanici basina degil, toplu okunur (N+1 onleme).
  const xp = await readAllRows((from, to) => supabase
    .from('xp_log')
    .select('user_id, amount')
    .in('user_id', recipients.map((profile) => profile.id))
    .gte('created_at', oneWeekAgo)
    .order('id')
    .range(from, to))

  if (xp.error) return queryFailed('xp_log', xp.error)

  const xpTotals = new Map<string, number>()
  for (const x of xp.rows) {
    xpTotals.set(x.user_id, (xpTotals.get(x.user_id) || 0) + (x.amount || 0))
  }

  const runDate = now.toISOString().slice(0, 10)
  let sentCount = 0
  let failedCount = 0

  for (const profile of recipients) {
    // listUsers() yalniz ilk 50 kullaniciyi dondurur; hedefler tek tek okunur.
    const { data: userData, error: userError } = await supabase.auth.admin.getUserById(profile.id)
    if (userError || !userData.user) {
      console.error(`[Digest] ${profile.id} email adresi okunamadi:`, userError?.message)
      failedCount++
      continue
    }
    const email = userData.user.email
    if (!email) continue

    // Kapatma baglantisi uretilemiyorsa email gitmez.
    const optOutUrl = unsubscribeUrl(profile.id)
    if (!optOutUrl) {
      console.error(`[Digest] ${profile.id} kapatma baglantisi uretilemedi`)
      failedCount++
      continue
    }

    const weeklyXP = xpTotals.get(profile.id) || 0
    const name = escapeHtml(profile.display_name || 'Arenaci')

    const result = await sendEmail({
      to: email,
      subject: `${name}, bu hafta ${weeklyXP} XP kazandin!`,
      html: buildDigestHTML({
        name,
        weeklyXP,
        totalXP: profile.total_xp || 0,
        streak: profile.current_streak || 0,
        sessions: sessionCounts.get(profile.id) || 0,
        optOutUrl,
      }),
      template: 'weekly_digest',
      userId: profile.id,
      // Vercel ayni cron'u iki kez tetikleyebilir; ikinci email gitmesin.
      idempotencyKey: `weekly-digest/${runDate}/${profile.id}`,
    })

    if (result.ok) {
      sentCount++
    } else {
      console.error(`[Digest] ${profile.id} gonderilemedi:`, result.error)
      failedCount++
    }
  }

  return NextResponse.json(
    { sent: sentCount, failed: failedCount, overLimit },
    { status: failedCount > 0 ? 500 : 200 },
  )
}

type QueryError = { code: string; message: string }

/** Satir siniri hata vermeden yaniti keser; son sayfaya kadar okur. */
async function readAllRows<T>(
  readPage: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: QueryError | null }>,
): Promise<{ rows: T[]; error: QueryError | null }> {
  const rows: T[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await readPage(from, from + PAGE_SIZE - 1)
    if (error) return { rows, error }
    const page = data ?? []
    rows.push(...page)
    if (page.length < PAGE_SIZE) return { rows, error: null }
  }
}

function queryFailed(table: string, error: QueryError) {
  console.error(`[Digest] ${table} sorgusu basarisiz:`, error.code, error.message)
  return NextResponse.json({ error: `${table} sorgusu basarisiz` }, { status: 500 })
}

function buildDigestHTML(data: {
  name: string
  weeklyXP: number
  totalXP: number
  streak: number
  sessions: number
  optOutUrl: string
}) {
  return `
<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"></head>
<body style="margin:0;padding:0;background:#080C14;font-family:system-ui,sans-serif;">
  <div style="max-width:480px;margin:0 auto;padding:32px 20px;">
    <div style="text-align:center;margin-bottom:24px;">
      <h1 style="color:#2563EB;font-size:24px;margin:0;">Bilge Arena</h1>
      <p style="color:#8892A4;font-size:13px;margin:4px 0 0;">Haftalik Ozet</p>
    </div>
    <div style="background:#0F1420;border-radius:12px;padding:24px;border:1px solid #1E2433;">
      <p style="color:#E8ECF4;font-size:16px;margin:0 0 16px;">
        Merhaba <strong>${data.name}</strong>! Bu hafta neler yaptın:
      </p>
      <table style="width:100%;border-collapse:collapse;">
        <tr>
          <td style="padding:8px 0;color:#8892A4;font-size:13px;">Kazanilan XP</td>
          <td style="padding:8px 0;color:#FFB800;font-size:16px;font-weight:bold;text-align:right;">+${data.weeklyXP} XP</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8892A4;font-size:13px;">Oynanan Oyun</td>
          <td style="padding:8px 0;color:#E8ECF4;font-size:16px;font-weight:bold;text-align:right;">${data.sessions}</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8892A4;font-size:13px;">Mevcut Seri</td>
          <td style="padding:8px 0;color:#FF6B35;font-size:16px;font-weight:bold;text-align:right;">${data.streak} gun 🔥</td>
        </tr>
        <tr>
          <td style="padding:8px 0;color:#8892A4;font-size:13px;">Toplam XP</td>
          <td style="padding:8px 0;color:#E8ECF4;font-size:16px;font-weight:bold;text-align:right;">${data.totalXP.toLocaleString()}</td>
        </tr>
      </table>
    </div>
    <div style="text-align:center;margin-top:24px;">
      <a href="https://bilgearena.com/arena" style="display:inline-block;background:#2563EB;color:white;padding:12px 32px;border-radius:8px;font-weight:600;text-decoration:none;font-size:14px;">
        Arena'ya Don
      </a>
    </div>
    <p style="text-align:center;color:#565E6C;font-size:11px;margin-top:32px;">
      Bu e-postayı almak istemiyorsan <a href="${data.optOutUrl}" style="color:#8892A4;text-decoration:underline;">buradan kapatabilirsin</a>.
    </p>
  </div>
</body>
</html>`
}

export const GET = withCronMonitor('weekly-digest', '0 9 * * 1', sendWeeklyDigest)
