'use client'

import { useState } from 'react'
import {
  TYT_HARD_PILOT_API_PATH,
  TYT_HARD_PILOT_CHOICES,
  TYT_HARD_PILOT_QUESTION_COUNT,
  type TytHardPilotFeedback,
} from '@/lib/pilot/tyt-hard-pilot'

type Row = {
  cevap: string
  sure: string
  zorluk: string
  tahmin: boolean
  hatali: boolean
}

const emptyRow: Row = { cevap: '', sure: '', zorluk: '', tahmin: false, hatali: false }
const fieldClass = 'mt-1 block min-h-11 w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2 font-normal'
const DIFFICULTY_HELP = '1: hiç zorlamaz, 3: sıradan TYT sorusu, 5: TYT’nin en zorları kadar'

function toNumber(value: string): number | null {
  if (value.trim() === '') return null
  const n = Number(value)
  return Number.isInteger(n) ? n : null
}

export function TytHardPilotForm() {
  const [rows, setRows] = useState<Row[]>(() => Array.from({ length: TYT_HARD_PILOT_QUESTION_COUNT }, () => ({ ...emptyRow })))
  const [kiyasDeneme, setKiyasDeneme] = useState('')
  const [kiyasUzman, setKiyasUzman] = useState('')
  const [enIyi, setEnIyi] = useState('')
  const [enKotu, setEnKotu] = useState('')
  const [neden, setNeden] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [done, setDone] = useState(false)

  const update = (index: number, patch: Partial<Row>) =>
    setRows((current) => current.map((row, i) => (i === index ? { ...row, ...patch } : row)))

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const missing = rows.flatMap((row, i) => (row.zorluk === '' ? [i + 1] : []))
    if (missing.length > 0) {
      setError(`Şu soruların zorluğunu işaretle: ${missing.join(', ')}`)
      return
    }
    const feedback: TytHardPilotFeedback = {
      kiyas_deneme: (kiyasDeneme || null) as TytHardPilotFeedback['kiyas_deneme'],
      kiyas_uzman: (kiyasUzman || null) as TytHardPilotFeedback['kiyas_uzman'],
      en_iyi: toNumber(enIyi),
      en_kotu: toNumber(enKotu),
      neden,
    }
    const answers = rows.map((row) => ({
      cevap: row.cevap === '' ? null : row.cevap,
      sure_dk: toNumber(row.sure),
      zorluk: Number(row.zorluk),
      tahmin: row.tahmin,
      hatali: row.hatali,
    }))

    setBusy(true)
    setError(null)
    try {
      const res = await fetch(TYT_HARD_PILOT_API_PATH, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, feedback }),
      })
      if (res.ok || res.status === 409) {
        setDone(true)
        return
      }
      setError(res.status === 400
        ? 'Bazı alanlar geçersiz. Süreyi tam dakika olarak, soru numaralarını 1-20 arası yaz.'
        : 'Cevapların kaydedilemedi. Biraz sonra yeniden dene.')
    } catch {
      setError('Bağlantı kurulamadı. Biraz sonra yeniden dene.')
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return (
      <p role="status" className="rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-4 font-bold">
        Cevapların alındı. Katıldığın için teşekkürler.
      </p>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4" aria-label="Deneme cevapları">
      <p className="text-sm leading-6 text-[var(--text-sub)]">Zorluk: {DIFFICULTY_HELP}. Bilmediğin soruda cevabı Boş bırak.</p>
      {rows.map((row, i) => (
        <fieldset key={i} className="rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-3">
          <legend className="px-1 font-black">Soru {i + 1}</legend>
          <div className="grid grid-cols-3 gap-2 text-xs font-bold">
            <label>Cevap
              <select aria-label={`Soru ${i + 1} cevap`} value={row.cevap} onChange={(e) => update(i, { cevap: e.target.value })} className={fieldClass}>
                <option value="">Boş</option>
                {TYT_HARD_PILOT_CHOICES.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
              </select>
            </label>
            <label>Süre (dk)
              <input aria-label={`Soru ${i + 1} süre`} type="number" inputMode="numeric" min={0} max={180} value={row.sure} onChange={(e) => update(i, { sure: e.target.value })} className={fieldClass} />
            </label>
            <label>Zorluk
              <select aria-label={`Soru ${i + 1} zorluk`} value={row.zorluk} onChange={(e) => update(i, { zorluk: e.target.value })} className={fieldClass}>
                <option value="">Seç</option>
                {[1, 2, 3, 4, 5].map((level) => <option key={level} value={level}>{level}</option>)}
              </select>
            </label>
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-sm">
            <label className="inline-flex min-h-11 items-center gap-2">
              <input type="checkbox" aria-label={`Soru ${i + 1} tahmin`} checked={row.tahmin} onChange={(e) => update(i, { tahmin: e.target.checked })} />
              Tahmin ettim
            </label>
            <label className="inline-flex min-h-11 items-center gap-2">
              <input type="checkbox" aria-label={`Soru ${i + 1} hatalı`} checked={row.hatali} onChange={(e) => update(i, { hatali: e.target.checked })} />
              Hatalı ya da belirsiz
            </label>
          </div>
        </fieldset>
      ))}

      <fieldset className="space-y-3 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-3 text-sm font-bold">
        <legend className="px-1 font-black">Bitirince</legend>
        <label className="block">Dershanede veya denemelerde çözdüklerinle karşılaştırınca
          <select value={kiyasDeneme} onChange={(e) => setKiyasDeneme(e.target.value)} className={fieldClass}>
            <option value="">Seç</option>
            <option value="daha_kolay">Daha kolay</option>
            <option value="benzer">Benzer</option>
            <option value="daha_zor">Daha zor</option>
          </select>
        </label>
        <label className="block">Bilge Arena’daki “Uzman” sorularıyla karşılaştırınca
          <select value={kiyasUzman} onChange={(e) => setKiyasUzman(e.target.value)} className={fieldClass}>
            <option value="">Seç</option>
            <option value="daha_kolay">Daha kolay</option>
            <option value="benzer">Benzer</option>
            <option value="daha_zor">Daha zor</option>
            <option value="cozmedim">Onları çözmedim</option>
          </select>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <label>En iyi soru numarası
            <input type="number" inputMode="numeric" min={1} max={20} value={enIyi} onChange={(e) => setEnIyi(e.target.value)} className={fieldClass} />
          </label>
          <label>En kötü soru numarası
            <input type="number" inputMode="numeric" min={1} max={20} value={enKotu} onChange={(e) => setEnKotu(e.target.value)} className={fieldClass} />
          </label>
        </div>
        <label className="block">Nedeni (isteğe bağlı)
          <textarea maxLength={500} rows={3} value={neden} onChange={(e) => setNeden(e.target.value)} className={fieldClass} />
        </label>
      </fieldset>

      {error && <p role="alert" className="font-bold text-red-600">{error}</p>}
      <button type="submit" disabled={busy} className="inline-flex min-h-12 w-full items-center justify-center rounded-xl bg-[var(--app-accent)] px-4 py-3 font-bold text-white disabled:opacity-60">
        {busy ? 'Gönderiliyor…' : 'Cevaplarımı gönder'}
      </button>
    </form>
  )
}
