import { GAMES, GAME_SLUGS, getCategoriesForExam, normalizeCategoryAlias, type GameSlug } from '@/lib/constants/games'

const VALID_EXAM_REFS = new Set(['TYT', 'LGS', 'AYT-SAY', 'AYT-EA', 'AYT-SOZ'])

/** game, examRef ve category parametrelerini doğrular; geçersizse null. */
export function parseLevelScope(
  params: URLSearchParams,
): { game: GameSlug; examRef: string | null; category: string | null } | null {
  const game = params.get('game') as GameSlug | null
  if (!game || !GAME_SLUGS.includes(game)) return null

  const examRef = params.get('examRef')
  if (examRef !== null && !VALID_EXAM_REFS.has(examRef)) return null

  const rawCategory = params.get('category')
  if (rawCategory === null) return { game, examRef, category: null }
  const category = normalizeCategoryAlias(game, rawCategory)
  if (!category || !GAMES[game].categories.includes(category) || !getCategoriesForExam(game, examRef).includes(category)) {
    return null
  }
  return { game, examRef, category }
}
