import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  MIN_CATEGORY_LEVEL_POOL,
  MIN_LEVEL_POOL,
  clearLevelPoolCacheForTest,
  getOpenLevels,
  highestOpenLevel,
} from '../level-availability'

type Row = Record<string, unknown>
let rows: Row[] = []
let failure: { code: string } | null = null
const range = vi.fn(async (from: number, to: number) => failure
  ? { data: null, error: failure }
  : { data: rows.slice(from, to + 1), error: null })
const chain: Record<string, unknown> = { range }
for (const method of ['select', 'eq', 'order']) chain[method] = () => chain
const client = { from: () => chain } as unknown as Parameters<typeof getOpenLevels>[0]

let serial = 0
const make = (count: number, over: Row = {}): Row[] => Array.from({ length: count }, () => ({
  category: 'sayilar', exam_ref: 'TYT', difficulty: 5, question: `Soru ${serial++}`, sentence: null, passage: null,
  options: ['1', '2', '3', '4', '5'], ...over,
}))
const TYT = { examRef: 'TYT', category: null }

describe('seviye müsaitliği', () => {
  beforeEach(() => { rows = []; failure = null; range.mockClear(); clearLevelPoolCacheForTest() })

  it('eşik sınırında açılır, bir eksikte kapalı kalır', async () => {
    rows = [...make(MIN_LEVEL_POOL, { difficulty: 4 }), ...make(MIN_LEVEL_POOL - 1)]
    expect(await getOpenLevels(client, 'matematik', TYT)).toEqual([4])
  })

  it('birebir tekrarları tek sayar; şık sırası ve büyük harf tekrarı gizlemez', async () => {
    rows = [
      ...make(MIN_LEVEL_POOL - 1),
      ...make(1, { question: 'İKİ sayı', options: ['a', 'b'] }),
      ...make(5, { question: 'iki  sayı', options: ['B', 'a'] }),
    ]
    expect(await getOpenLevels(client, 'matematik', TYT)).toEqual([5])
    clearLevelPoolCacheForTest()
    rows = rows.slice(1)
    expect(await getOpenLevels(client, 'matematik', TYT)).toEqual([])
  })

  it('aynı kökü paylaşan farklı parçalar tekrar sayılmaz', async () => {
    rows = make(MIN_LEVEL_POOL).map((row, i) => ({ ...row, question: 'Hangileri doğrudur?', passage: `Parça ${i}` }))
    expect(await getOpenLevels(client, 'fen', TYT)).toEqual([5])
  })

  it('başka sınavın soruları seviyeyi açmaz; sınav seçilmemişse hepsi sayılır', async () => {
    rows = [...make(20), ...make(20, { exam_ref: 'AYT-SAY' })]
    expect(await getOpenLevels(client, 'matematik', TYT)).toEqual([])
    expect(await getOpenLevels(client, 'matematik', { examRef: null, category: null })).toEqual([5])
  })

  it('konu seçiliyken yalnız o konunun havuzunu ve konu eşiğini kullanır', async () => {
    rows = [...make(MIN_CATEGORY_LEVEL_POOL), ...make(MIN_CATEGORY_LEVEL_POOL - 1, { category: 'problemler' })]
    expect(await getOpenLevels(client, 'matematik', { examRef: 'TYT', category: 'sayilar' })).toEqual([5])
    expect(await getOpenLevels(client, 'matematik', { examRef: 'TYT', category: 'problemler' })).toEqual([])
  })

  it('1000 satırlık sayfa sınırından sonrasını da okur', async () => {
    rows = [...make(1000, { difficulty: 1 }), ...make(MIN_LEVEL_POOL)]
    expect(await getOpenLevels(client, 'matematik', TYT)).toEqual([1, 5])
    expect(range).toHaveBeenCalledTimes(2)
  })

  it('havuzu önbelleğe alır ama hatayı önbelleğe almaz', async () => {
    failure = { code: '57014' }
    await expect(getOpenLevels(client, 'matematik', TYT)).rejects.toThrow('57014')
    failure = null
    rows = make(MIN_LEVEL_POOL)
    expect(await getOpenLevels(client, 'matematik', TYT)).toEqual([5])
    await getOpenLevels(client, 'matematik', { examRef: 'TYT', category: 'sayilar' })
    expect(range).toHaveBeenCalledTimes(2)
  })

  it('öneri hedefi aşmayan en yüksek açık seviyedir', () => {
    expect(highestOpenLevel(5, [1, 2, 3])).toBe(3)
    expect(highestOpenLevel(2, [2])).toBe(2)
    expect(highestOpenLevel(1, [2])).toBeNull()
    expect(highestOpenLevel(5, [])).toBeNull()
  })
})
