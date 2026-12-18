import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { connection } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { readTytHardPilotLinks, TYT_HARD_PILOT_PATH } from '@/lib/pilot/tyt-hard-pilot'

export const metadata: Metadata = {
  title: 'Zor TYT matematik denemesi',
  robots: { index: false, follow: false },
}

const linkClass =
  'inline-flex min-h-12 items-center justify-center rounded-xl bg-[var(--app-accent)] px-4 py-3 font-bold text-white'

export default async function Page() {
  await connection()
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect(`/giris?redirect=${TYT_HARD_PILOT_PATH}`)

  const links = readTytHardPilotLinks()
  if (!links) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <h1 className="text-xl font-black">Bu deneme şu an kapalı</h1>
        <p className="mt-2 text-sm leading-6 text-[var(--text-sub)]">Katılım süresi bitti ya da deneme henüz açılmadı.</p>
        <Link href="/arena" className="mt-5 inline-flex min-h-11 items-center rounded-xl px-4 font-bold text-[var(--focus-text)]">Arena’ya dön</Link>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-5 px-4 pt-6 pb-32">
      <h1 className="text-2xl font-black">Zor TYT matematik denemesi</h1>
      <p className="leading-7">
        20 özgün matematik sorusu hazırladık: 10 sayılar, 10 problem. Gerçek öğrencilerde ne kadar zor olduklarını
        görmek istiyoruz. Puanın veya XP’n bu denemeden etkilenmez.
      </p>
      <ol className="list-decimal space-y-2 pl-5 leading-7">
        <li>PDF’i aç ve soruları kâğıt üzerinde çöz. Hesap makinesi ve yardım kullanma.</li>
        <li>Her soru için cevabını, yaklaşık süreni ve 1-5 arası zorluğunu not et. 3 sıradan bir TYT sorusu, 5 TYT’nin en zorları demek. Boş bırakmak serbest.</li>
        <li>Sonuç formunu doldur. Formun sonundaki 10 soruluk kısa listeye yalnız zorluk puanı ver.</li>
      </ol>
      <p className="text-sm leading-6 text-[var(--text-sub)]">
        Formda adını veya e-postanı sormuyoruz; yalnız Bilge Arena kullanıcı adını istiyoruz.
      </p>
      <div className="flex flex-col gap-3 sm:flex-row">
        <a href={links.pdfUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>Soruları aç (PDF)</a>
        <a href={links.formUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>Sonuç formunu doldur</a>
      </div>
    </div>
  )
}
