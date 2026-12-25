import type { Metadata } from 'next'
import { Button } from '@/components/ui/button'
import { verifyUnsubscribeToken } from '@/lib/email/unsubscribe'
import { createServiceRoleClient } from '@/lib/supabase/service-role'

export const metadata: Metadata = {
  title: 'E-posta Tercihi',
  robots: { index: false, follow: false },
}

type Preference = 'open' | 'closed' | 'unavailable' | 'invalid'

async function readPreference(token: unknown): Promise<Preference> {
  const userId = verifyUnsubscribeToken(token)
  if (!userId) return 'invalid'
  const { data, error } = await createServiceRoleClient()
    .from('profiles')
    .select('notifications')
    .eq('id', userId)
    .is('deleted_at', null)
    .maybeSingle()
  if (error) {
    console.error('[EmailPreference] tercih okunamadı:', error.code)
    return 'unavailable'
  }
  if (!data) return 'invalid'
  return data.notifications ? 'open' : 'closed'
}

const COPY: Record<Preference, { title: string; body: string }> = {
  open: {
    title: 'Haftalık özet e-postası açık',
    body: 'Test çözdüğün haftaların özetini pazartesi günleri gönderiyoruz. İstemiyorsan buradan kapatabilirsin.',
  },
  closed: {
    title: 'Haftalık özet e-postası kapalı',
    body: 'Sana artık haftalık özet göndermeyeceğiz. Fikrini değiştirirsen yeniden açabilirsin.',
  },
  unavailable: {
    title: 'Tercihin şu an okunamıyor',
    body: 'Biraz sonra bağlantıyı yeniden aç. Sorun sürerse iletisim@bilgearena.com adresine yaz, biz kapatalım.',
  },
  invalid: {
    title: 'Bu bağlantı geçerli değil',
    body: 'E-postadaki bağlantıyı eksiksiz açtığından emin ol. Sorun sürerse iletisim@bilgearena.com adresine yaz, biz kapatalım.',
  },
}

/**
 * Haftalık e-postadaki kapatma bağlantısının sayfası. Giriş istemez ve
 * bağlantı iletilmiş olabileceği için ad ya da e-posta adresi göstermez.
 */
export default async function EmailPreferencePage({
  searchParams,
}: {
  searchParams: Promise<{ t?: string | string[]; hata?: string | string[] }>
}) {
  const { t: token, hata } = await searchParams
  const preference = await readPreference(token)
  const { title, body } = COPY[preference]
  const canChange = preference === 'open' || preference === 'closed'

  return (
    <main className="flex min-h-screen items-center justify-center p-6">
      <div className="w-full max-w-sm text-center">
        <h1 className="mb-2 font-display text-2xl font-black">{title}</h1>
        <p className="mb-6 text-sm text-[var(--text-sub)]">{body}</p>

        {canChange && hata && (
          <p role="alert" className="mb-4 text-sm text-[var(--urgency-text)]">
            Tercihin kaydedilemedi. Lütfen yeniden dene.
          </p>
        )}

        {canChange && (
          <form method="post" action="/api/email/unsubscribe">
            <input type="hidden" name="t" value={token} />
            <input type="hidden" name="secim" value={preference === 'open' ? 'kapat' : 'ac'} />
            <Button type="submit" size="lg" className="w-full">
              {preference === 'open' ? 'E-postaları kapat' : 'Yeniden aç'}
            </Button>
          </form>
        )}
      </div>
    </main>
  )
}
