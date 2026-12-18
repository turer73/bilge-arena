import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { readTytHardPilotPdfUrl, TYT_HARD_PILOT_PATH } from '@/lib/pilot/tyt-hard-pilot'
import { TytHardPilotForm } from './tyt-hard-pilot-form'

export const metadata: Metadata = {
  title: 'Zor TYT matematik denemesi',
  robots: { index: false, follow: false },
}

export default async function Page() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/giris?redirect=${TYT_HARD_PILOT_PATH}`)

  const pdfUrl = readTytHardPilotPdfUrl()
  if (!pdfUrl) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-black">Bu deneme şu an kapalı</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-sub)]">Katılım süresi bitti ya da deneme henüz açılmadı.</p>
        <Link href="/arena" className="mt-5 inline-flex min-h-11 items-center rounded-xl px-4 font-bold text-[var(--focus-text)]">Arena’ya dön</Link>
      </div>
    )
  }

  const { data: existing } = await supabase
    .from('tyt_hard_pilot_responses')
    .select('user_id')
    .eq('user_id', user.id)
    .maybeSingle()

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pt-6 pb-32">
      <h1 className="text-2xl font-black">Zor TYT matematik denemesi</h1>
      {existing ? (
        <p role="status" className="rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-4 font-bold">
          Cevapların alındı. Katıldığın için teşekkürler.
        </p>
      ) : (
        <>
          <p className="leading-7">
            20 özgün matematik sorusu hazırladık: sayılar ve problemler. Gerçek öğrencilerde ne kadar zor olduklarını
            görmek istiyoruz. Puanın veya XP’n bu denemeden etkilenmez.
          </p>
          <ol className="list-decimal space-y-2 pl-5 leading-7">
            <li>Soruları aç ve kâğıt üzerinde çöz. Önerilen süre 50 dakika. Hesap makinesi ve yardım kullanma.</li>
            <li>Her soru için cevabını, yaklaşık süreni ve 1-5 arası zorluğunu not et.</li>
            <li>Aşağıdaki forma gir ve gönder. Cevapların hesabına bağlı kaydedilir, adını veya e-postanı sormuyoruz.</li>
          </ol>
          <a
            href={pdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--app-accent)] px-4 py-3 font-bold text-white"
          >
            Soruları aç (PDF)
          </a>
          <TytHardPilotForm />
        </>
      )}
    </div>
  )
}
