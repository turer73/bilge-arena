'use client'

import { useEffect, useState } from 'react'
import type { GameSlug } from '@/lib/constants/games'

/**
 * Seçili kapsamda açık zorluk seviyeleri. Yüklenirken veya istek başarısızsa null
 * döner; o durumda hiçbir seviye kapatılmaz.
 */
export function useLevelAvailability(
  game: GameSlug,
  examRef: string | null,
  category: string | null,
): readonly number[] | null {
  const params = new URLSearchParams({ game })
  if (examRef) params.set('examRef', examRef)
  if (category) params.set('category', category)
  const query = params.toString()
  const [result, setResult] = useState<{ query: string; levels: number[] } | null>(null)

  useEffect(() => {
    const controller = new AbortController()
    fetch(`/api/questions/levels?${query}`, { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) return
        const body = (await response.json()) as { levels?: unknown }
        if (Array.isArray(body.levels) && body.levels.every((level) => typeof level === 'number')) {
          setResult({ query, levels: body.levels })
        }
      })
      .catch(() => {})
    return () => controller.abort()
  }, [query])

  // Kapsam değişince önceki kapsamın yanıtı kullanılmaz.
  return result?.query === query ? result.levels : null
}
