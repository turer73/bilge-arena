import 'server-only'
import { z } from 'zod'
import type { GameSlug } from '@/lib/constants/games'
import type { createServiceRoleClient } from '@/lib/supabase/service-role'

/**
 * Hangi zorluk seviyesi oynanabilir? Seviye seçicisi (/api/questions/levels) ile
 * otomatik öneri (/api/profile/difficulty) aynı sayımı kullanır; iki yüzey ayrı
 * sayarsa biri kapalı seviyeyi önerir.
 */

/** Konu seçilmemişken: 10 soruluk üç tekrarsız tur. */
export const MIN_LEVEL_POOL = 30
/** Konu seçiliyken: en az bir tam tur. */
export const MIN_CATEGORY_LEVEL_POOL = 10

const LEVELS = [1, 2, 3, 4, 5] as const
const PAGE_SIZE = 1000
const TTL_MS = 10 * 60_000

type ServiceClient = ReturnType<typeof createServiceRoleClient>

const rowsSchema = z.array(z.object({
  category: z.string(),
  exam_ref: z.string().nullable(),
  difficulty: z.number().int(),
  question: z.string().nullable(),
  sentence: z.string().nullable(),
  passage: z.string().nullable(),
  options: z.array(z.unknown()).nullable(),
}))

type PoolRow = { category: string; examRef: string | null; difficulty: number; fingerprint: string }
export type LevelScope = { examRef: string | null; category: string | null }

const normalize = (value: unknown) =>
  String(value ?? '').toLocaleLowerCase('tr').replace(/\s+/g, ' ').trim()

async function fetchPool(client: ServiceClient, game: GameSlug): Promise<PoolRow[]> {
  const pool: PoolRow[] = []
  for (let from = 0; ; from += PAGE_SIZE) {
    const { data, error } = await client
      .from('questions')
      .select('category,exam_ref,difficulty,question:content->>question,sentence:content->>sentence,passage:content->>passage,options:content->options')
      .eq('game', game)
      .eq('is_active', true)
      .order('id')
      .range(from, from + PAGE_SIZE - 1)
    if (error) throw new Error(`level_pool_query_failed:${error.code}`)
    const rows = rowsSchema.parse(data)
    for (const row of rows) {
      pool.push({
        category: row.category,
        examRef: row.exam_ref,
        difficulty: row.difficulty,
        // Parça dahil: "Yukarıdakilerden hangileri doğrudur?" kökünü paylaşan farklı sorular tekrar değildir.
        fingerprint: JSON.stringify([
          normalize(row.passage),
          normalize(row.question ?? row.sentence),
          (row.options ?? []).map(normalize).sort(),
        ]),
      })
    }
    if (rows.length < PAGE_SIZE) return pool
  }
}

const cache = new Map<GameSlug, { expiresAt: number; pool: Promise<PoolRow[]> }>()

function loadPool(client: ServiceClient, game: GameSlug): Promise<PoolRow[]> {
  const cached = cache.get(game)
  if (cached && cached.expiresAt > Date.now()) return cached.pool
  const entry = { expiresAt: Date.now() + TTL_MS, pool: fetchPool(client, game) }
  cache.set(game, entry)
  // Hata 10 dakika önbellekte kalmasın.
  entry.pool.catch(() => { if (cache.get(game) === entry) cache.delete(game) })
  return entry.pool
}

/** Kapsamdaki tekrarsız aktif soru sayısı eşiği geçen seviyeler, küçükten büyüğe. */
export async function getOpenLevels(
  client: ServiceClient,
  game: GameSlug,
  { examRef, category }: LevelScope,
): Promise<number[]> {
  const distinct = new Map<number, Set<string>>(LEVELS.map((level) => [level, new Set<string>()]))
  for (const row of await loadPool(client, game)) {
    if (examRef && row.examRef !== examRef) continue
    if (category && row.category !== category) continue
    distinct.get(row.difficulty)?.add(row.fingerprint)
  }
  const minimum = category ? MIN_CATEGORY_LEVEL_POOL : MIN_LEVEL_POOL
  return LEVELS.filter((level) => distinct.get(level)!.size >= minimum)
}

/** Hedefi aşmayan en yüksek açık seviye; yoksa null (karma seçim). */
export function highestOpenLevel(target: number, openLevels: readonly number[]): number | null {
  const candidates = openLevels.filter((level) => level <= target)
  return candidates.length > 0 ? Math.max(...candidates) : null
}

export function clearLevelPoolCacheForTest() {
  cache.clear()
}
