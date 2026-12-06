#!/usr/bin/env node
/**
 * Derecelendirme listesinden zorluk yeniden siniflamasi (migration 235).
 *
 * Varsayilan KURU CALISMADIR: canli satirlari okur, onizleme RPC'si ile engelleri listeler,
 * hicbir sey yazmaz. --apply yalniz kullanici onayindan sonra, parti parti calistirilir.
 *
 *   node database/reclassify-question-difficulty.mjs --grading <derecelendirme.csv> \
 *     --user-id <uuid> --game matematik --limit 20 [--env .env.local] [--out rapor.json] [--apply]
 *
 * Liste depo disindadir (canli sorularin cozumunu ele verir); rapor da depoya yazilmaz.
 * Kapsam disi/sinirda ve birebir tekrar grubundaki satirlar alinmaz: once ayri karar ister.
 */
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export const RUBRIC_VERSION = 'difficulty-rubric@1'
export const MAX_BATCH = 100
/** Veritabaninin tek soruyu reddettigi kodlar: islem geri alinmistir, parti surer. */
const REFUSALS = new Set(['22023', '23514'])
const MAX_REFUSALS = 5
const GAMES = ['matematik', 'turkce', 'fen', 'sosyal']
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const sha256 = (value) => createHash('sha256').update(value).digest('hex')

/** Noktali virgullu, cift tirnakli CSV; BOM'u atar. */
export function parseCsv(text) {
  const rows = []
  let row = []
  let cell = ''
  let quoted = false
  const source = text.replace(/^\uFEFF/, '')
  for (let i = 0; i < source.length; i += 1) {
    const ch = source[i]
    if (quoted) {
      if (ch !== '"') cell += ch
      else if (source[i + 1] === '"') { cell += '"'; i += 1 } else quoted = false
    } else if (ch === '"') quoted = true
    else if (ch === ';') { row.push(cell); cell = '' }
    else if (ch === '\n') { row.push(cell.replace(/\r$/, '')); rows.push(row); row = []; cell = '' }
    else cell += ch
  }
  if (quoted) throw new Error('CSV kapanmamis tirnak iceriyor')
  if (cell || row.length) { row.push(cell.replace(/\r$/, '')); rows.push(row) }
  const [header, ...body] = rows
  return body.map((values, index) => {
    if (values.length !== header.length) throw new Error(`CSV satir ${index + 2}: ${values.length} sutun, ${header.length} bekleniyordu`)
    return Object.fromEntries(header.map((name, i) => [name, values[i]]))
  })
}

export function selectCandidates(rows, game) {
  const seen = new Set()
  const candidates = []
  for (const row of rows) {
    const from = Number(row.eski_seviye)
    const to = Number(row.onerilen_seviye)
    if (!UUID.test(row.soru_id) || ![from, to].every((n) => Number.isInteger(n) && n >= 1 && n <= 5) || !row.gerekce?.trim()) {
      throw new Error(`Gecersiz derecelendirme satiri: ${row.soru_id}`)
    }
    if (seen.has(row.soru_id)) throw new Error(`Yinelenen soru: ${row.soru_id}`)
    seen.add(row.soru_id)
    if (row.ders !== game || row.kapsam !== 'ic' || row.tekrar_grubu || from === to) continue
    candidates.push({ questionId: row.soru_id, from, to, rationale: row.gerekce.trim().slice(0, 800) })
  }
  return candidates.sort((a, b) => a.questionId.localeCompare(b.questionId))
}

/** Liste hazirlandiktan sonra degismis soruyu eler. */
export function bindToLive(candidates, liveRows) {
  const live = new Map(liveRows.map((row) => [row.id, row]))
  return candidates.map((item) => {
    const row = live.get(item.questionId)
    if (!row || !row.is_active) return { ...item, blocker: 'inactive_or_missing' }
    if (row.difficulty !== item.from) return { ...item, blocker: `live_difficulty_${row.difficulty}` }
    if (!row.published_revision_id) return { ...item, blocker: 'no_published_revision' }
    return { ...item, baseRevisionId: row.published_revision_id, contentSha256: sha256(JSON.stringify(row.content)), blocker: null }
  })
}

/** Ayni liste ve taban icin sabit istek kimligi: yarida kalan parti guvenle tekrarlanir. */
export function requestIdFor(gradingSha256, item) {
  const hex = sha256(`235:${gradingSha256}:${item.questionId}:${item.baseRevisionId}:${item.to}`)
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-4${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`
}

const chunk = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size))

export async function runReclassification({ client, gradingText, game, userId, limit, apply = false, log = () => {} }) {
  if (!GAMES.includes(game)) throw new Error('game: matematik, turkce, fen veya sosyal olmali')
  if (!UUID.test(userId ?? '')) throw new Error('Gecerli --user-id gerekli')
  if (!Number.isInteger(limit) || limit < 1 || limit > MAX_BATCH) throw new Error(`limit 1-${MAX_BATCH} olmali`)
  const gradingSha256 = sha256(gradingText)
  const readLive = async (ids) => {
    const rows = []
    for (const part of chunk(ids, 50)) {
      const { data, error } = await client.from('questions')
        .select('id,difficulty,base_points,is_active,published_revision_id,content').in('id', part)
      if (error) throw new Error(`Canli okuma basarisiz: ${error.code}`)
      rows.push(...data)
    }
    return rows
  }

  const candidates = selectCandidates(parseCsv(gradingText), game)
  const items = bindToLive(candidates, await readLive(candidates.map((item) => item.questionId)))
  for (const part of chunk(items.filter((item) => !item.blocker), MAX_BATCH)) {
    const { data, error } = await client.rpc('preview_question_difficulty_reclassification', {
      p_user_id: userId,
      p_items: part.map((item) => ({ questionId: item.questionId, baseRevisionId: item.baseRevisionId, difficulty: item.to })),
    })
    if (error) {
      // Migration 235 canlida yoksa kuru calisma yalniz canli eslesmeyi raporlar.
      if (!apply && error.code === 'PGRST202') { for (const item of part) item.blocker = 'preview_unavailable'; continue }
      throw new Error(`Onizleme basarisiz: ${error.code}`)
    }
    const blockers = new Map(data.map((row) => [row.questionId, row.blocker]))
    for (const item of part) item.blocker = blockers.has(item.questionId) ? blockers.get(item.questionId) : 'preview_missing'
  }

  const batch = items.filter((item) => !item.blocker).slice(0, limit)
  const report = { mode: apply ? 'apply' : 'dry-run', game, gradingSha256, rubricVersion: RUBRIC_VERSION, candidates: items.length, batch, blocked: items.filter((item) => item.blocker), applied: [], refused: [], failed: null }
  if (!apply) return report

  for (const item of batch) {
    const { data, error } = await client.rpc('publish_question_difficulty_reclassification', {
      p_user_id: userId, p_question_id: item.questionId, p_base_revision_id: item.baseRevisionId,
      p_difficulty: item.to, p_rubric_version: RUBRIC_VERSION, p_grading_sha256: gradingSha256,
      p_rationale: item.rationale, p_request_id: requestIdFor(gradingSha256, item),
    })
    if (error && REFUSALS.has(error.code)) {
      report.refused.push({ questionId: item.questionId, code: error.code, message: error.message ?? null })
      if (report.refused.length < MAX_REFUSALS) continue
      report.failed = { questionId: item.questionId, code: 'too_many_refusals', message: `${MAX_REFUSALS} ret; parti durduruldu` }
      return report
    }
    if (error) {
      report.failed = { questionId: item.questionId, code: error.code ?? null, message: error.message ?? null }
      return report
    }
    const [row] = await readLive([item.questionId])
    const ok = row?.is_active && row.difficulty === item.to && row.base_points === item.to * 10
      && row.published_revision_id === data.revisionId && sha256(JSON.stringify(row.content)) === item.contentSha256
    if (!ok) {
      report.failed = { questionId: item.questionId, code: 'post_check', message: 'Yayin sonrasi canli satir beklenenle eslesmiyor' }
      return report
    }
    report.applied.push({ ...item, revisionId: data.revisionId, replayed: data.replayed })
    log(`${item.questionId} ${item.from} -> ${item.to}`)
  }
  return report
}

const isMain = process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])
if (isMain) {
  const argv = process.argv.slice(2)
  const opt = (name) => { const i = argv.indexOf(name); return i >= 0 && argv[i + 1] && !argv[i + 1].startsWith('--') ? argv[i + 1] : null }
  const grading = opt('--grading')
  if (!grading) { console.error('--grading <csv> gerekli'); process.exit(2) }
  for (const line of readFileSync(opt('--env') ?? '.env.local', 'utf8').split(/\r?\n/)) {
    const match = line.match(/^([A-Z_][A-Z0-9_]*)=(.*)$/)
    if (match && !process.env[match[1]]) process.env[match[1]] = match[2].replace(/^"(.*)"$/, '$1')
  }
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) { console.error('SUPABASE_URL ve SUPABASE_SERVICE_ROLE_KEY gerekli'); process.exit(2) }
  const { createClient } = await import('@supabase/supabase-js')
  const report = await runReclassification({
    client: createClient(url, key, { auth: { persistSession: false } }),
    gradingText: readFileSync(grading, 'utf8'),
    game: opt('--game'), userId: opt('--user-id'), limit: Number(opt('--limit') ?? 20),
    apply: argv.includes('--apply'), log: console.log,
  })
  const blockers = {}
  for (const item of report.blocked) blockers[item.blocker] = (blockers[item.blocker] ?? 0) + 1
  console.log(JSON.stringify({ mode: report.mode, game: report.game, aday: report.candidates, parti: report.batch.length, engel: blockers, uygulanan: report.applied.length, ret: report.refused, hata: report.failed }, null, 2))
  const out = opt('--out')
  if (out) writeFileSync(out, JSON.stringify(report, null, 2))
  if (report.failed) process.exit(1)
}
