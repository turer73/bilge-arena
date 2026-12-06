import { describe, expect, it, vi } from 'vitest'
import { bindToLive, parseCsv, requestIdFor, runReclassification, selectCandidates } from '../reclassify-question-difficulty.mjs'

const id = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`
const HEADER = 'soru_id;ders;kategori;eski_seviye;onerilen_seviye;kapsam;gerekce;tekrar_grubu'
const line = (n, over = {}) => {
  const row = { ders: 'matematik', from: 5, to: 2, kapsam: 'ic', gerekce: 'tek formül', tekrar: '', ...over }
  return [id(n), row.ders, 'sayilar', row.from, row.to, row.kapsam, row.gerekce, row.tekrar].join(';')
}
const csv = (...lines) => `\uFEFF${[HEADER, ...lines].join('\r\n')}\r\n`

function fakeClient(numbers, { blockers = {}, previewError = null, publish = null, corrupt = false } = {}) {
  const rows = new Map(numbers.map((n) => [id(n), { id: id(n), difficulty: 5, base_points: 50, is_active: true, published_revision_id: id(900 + n), content: { question: `s${n}` } }]))
  const rpc = vi.fn(async (name, args) => {
    if (name.startsWith('preview')) {
      return previewError ? { data: null, error: previewError }
        : { data: args.p_items.map((item) => ({ questionId: item.questionId, blocker: blockers[item.questionId] ?? null })), error: null }
    }
    const failure = publish?.(args)
    if (failure) return { data: null, error: failure }
    const row = rows.get(args.p_question_id)
    Object.assign(row, { difficulty: args.p_difficulty, base_points: args.p_difficulty * 10, published_revision_id: id(1) })
    if (corrupt) row.content = { question: 'başka' }
    return { data: { revisionId: id(1), replayed: false }, error: null }
  })
  return { rows, rpc, from: () => ({ select: () => ({ in: async (_c, ids) => ({ data: ids.flatMap((key) => rows.has(key) ? [structuredClone(rows.get(key))] : []), error: null }) }) }) }
}
const run = (client, gradingText, over = {}) => runReclassification({ client, gradingText, game: 'matematik', userId: id(77), limit: 20, ...over })
const publishCalls = (client) => client.rpc.mock.calls.filter(([name]) => name.startsWith('publish'))

describe('zorluk yeniden sınıflama betiği', () => {
  it('tırnaklı CSV hücresini, BOM ve CRLF satır sonunu okur', () => {
    expect(parseCsv('\uFEFFa;b\r\n"x;""y""\nz";2\r\n')).toEqual([{ a: 'x;"y"\nz', b: '2' }])
    expect(() => parseCsv('a;b\n1\n')).toThrow('satir 2')
  })

  it('yalnız kapsam içi, tekrarsız, seviyesi değişen ve seçilen dersin sorularını alır', () => {
    const rows = parseCsv(csv(line(1), line(2, { kapsam: 'sinirda' }), line(3, { tekrar: 'T001' }), line(4, { to: 5 }), line(5, { ders: 'fen' })))
    expect(selectCandidates(rows, 'matematik').map((item) => item.questionId)).toEqual([id(1)])
    expect(() => selectCandidates(parseCsv(csv(line(1), line(1))), 'matematik')).toThrow('Yinelenen')
    expect(() => selectCandidates(parseCsv(csv(line(1, { to: 9 }))), 'matematik')).toThrow('Gecersiz')
  })

  it('liste hazırlandıktan sonra değişen soruyu eler', () => {
    const item = { questionId: id(1), from: 5, to: 2 }
    const live = { id: id(1), is_active: true, difficulty: 5, published_revision_id: id(9), content: {} }
    expect(bindToLive([item], [live])[0].blocker).toBeNull()
    expect(bindToLive([item], [{ ...live, difficulty: 4 }])[0].blocker).toBe('live_difficulty_4')
    expect(bindToLive([item], [{ ...live, is_active: false }])[0].blocker).toBe('inactive_or_missing')
    expect(bindToLive([item], [])[0].blocker).toBe('inactive_or_missing')
  })

  it('varsayılan kuru çalışma yayın RPC çağrısı yapmaz', async () => {
    const client = fakeClient([1, 2], { blockers: { [id(2)]: 'open_draft' } })
    const report = await run(client, csv(line(1), line(2)))
    expect(report.batch.map((item) => item.questionId)).toEqual([id(1)])
    expect(report.blocked[0].blocker).toBe('open_draft')
    expect(publishCalls(client)).toHaveLength(0)
  })

  it('migration canlıda yoksa kuru çalışma uyarır, uygulama durur', async () => {
    const missing = { previewError: { code: 'PGRST202' } }
    expect((await run(fakeClient([1], missing), csv(line(1)))).blocked[0].blocker).toBe('preview_unavailable')
    await expect(run(fakeClient([1], missing), csv(line(1)), { apply: true })).rejects.toThrow('PGRST202')
  })

  it('uygularken sınırı, sabit istek kimliğini ve yayın sonrası denetimi kullanır', async () => {
    const client = fakeClient([1, 2, 3])
    const report = await run(client, csv(line(1), line(2), line(3)), { apply: true, limit: 2 })
    expect(report.applied).toHaveLength(2)
    expect(client.rows.get(id(3)).difficulty).toBe(5)
    const [, args] = publishCalls(client)[0]
    expect(args).toMatchObject({ p_difficulty: 2, p_rubric_version: 'difficulty-rubric@1', p_base_revision_id: id(901) })
    expect(args.p_request_id).toBe(requestIdFor(report.gradingSha256, report.batch[0]))
    expect(args.p_request_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-8[0-9a-f]{3}-[0-9a-f]{12}$/)
  })

  it('tek soruluk reddi kaydedip sürer, beşinci rette durur', async () => {
    const refusal = { code: '22023', message: 'blocked: stale_base' }
    const one = fakeClient([1, 2], { publish: (args) => args.p_question_id === id(1) ? refusal : null })
    const report = await run(one, csv(line(1), line(2)), { apply: true })
    expect(report).toMatchObject({ failed: null, refused: [{ questionId: id(1), code: '22023' }] })
    expect(report.applied.map((item) => item.questionId)).toEqual([id(2)])
    const numbers = [1, 2, 3, 4, 5, 6]
    const all = fakeClient(numbers, { publish: () => refusal })
    expect((await run(all, csv(...numbers.map((n) => line(n))), { apply: true })).failed.code).toBe('too_many_refusals')
    expect(publishCalls(all)).toHaveLength(5)
  })

  it('beklenmeyen hatada veya içerik değişmişse partiyi hemen durdurur', async () => {
    const failing = fakeClient([1, 2], { publish: () => ({ code: '57014', message: 'timeout' }) })
    expect((await run(failing, csv(line(1), line(2)), { apply: true })).failed).toMatchObject({ questionId: id(1), code: '57014' })
    expect(publishCalls(failing)).toHaveLength(1)
    const corrupt = fakeClient([1, 2], { corrupt: true })
    expect((await run(corrupt, csv(line(1), line(2)), { apply: true })).failed.code).toBe('post_check')
    expect(publishCalls(corrupt)).toHaveLength(1)
  })

  it('geçersiz ders, kullanıcı ve sınırı reddeder', async () => {
    for (const over of [{ game: 'wordquest' }, { userId: 'x' }, { limit: 101 }, { limit: 0 }]) {
      await expect(run(fakeClient([1]), csv(line(1)), over)).rejects.toThrow()
    }
  })
})
