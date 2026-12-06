import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { forbiddenAsciiTokensAll } from '@/lib/validations/tdk-rules.fixture'
import { createTdkGuard } from '../question-content-guard.mjs'
import {
  DIFFICULTY_CAPS,
  DIFFICULTY_LEVELS,
  DIFFICULTY_RUBRIC_VERSION,
  buildDifficultyPrompt,
  parseDifficulty,
} from '../question-difficulty-rubric.mjs'

const GAMES = ['matematik', 'turkce', 'fen', 'sosyal']
const LEVELS = [1, 2, 3, 4, 5] as const

describe('zorluk ölçütü', () => {
  it('belge aynı sürümü, seviye koşullarını ve tavan kurallarını taşır', () => {
    const doc = readFileSync(join(process.cwd(), 'docs/quality/tyt-difficulty-rubric.md'), 'utf8')
    expect(doc).toContain(DIFFICULTY_RUBRIC_VERSION)
    for (const level of LEVELS) {
      const spec = DIFFICULTY_LEVELS[level]
      for (const text of [spec.label, spec.steps, spec.outcomes, spec.demand, spec.distractors]) expect(doc).toContain(text)
    }
    for (const cap of DIFFICULTY_CAPS) expect(doc).toContain(cap)
  })

  it('her ders ve seviye için yalnız o seviyenin istemini üretir', () => {
    for (const game of GAMES) for (const level of LEVELS) {
      const prompt = buildDifficultyPrompt({ game, difficulty: level, examRef: 'TYT' })
      expect(prompt).toContain(`HEDEF SEVİYE ${level}/5`)
      expect(prompt).toContain(DIFFICULTY_LEVELS[level].demand)
      expect(prompt.match(/HEDEF SEVİYE/g)).toHaveLength(1)
      expect(prompt).toContain('TYT SINIRI')
      expect(prompt.includes('YAZMADAN ÖNCE DENETLE')).toBe(level >= 4)
    }
  })

  it('istem metni ASCII Türkçe içermez', () => {
    const guard = createTdkGuard([...forbiddenAsciiTokensAll])
    for (const game of GAMES) {
      expect(guard.findViolations(buildDifficultyPrompt({ game, difficulty: 5, examRef: 'TYT' }))).toEqual([])
    }
  })

  it('bilinmeyen oyun ve geçersiz zorlukta boş döner', () => {
    expect(buildDifficultyPrompt({ game: 'wordquest', difficulty: 5 })).toBe('')
    expect(buildDifficultyPrompt({ game: 'matematik', difficulty: 0 })).toBe('')
  })

  it('zorluğu katı biçimde ayrıştırır', () => {
    expect(parseDifficulty('3')).toBe(3)
    expect(parseDifficulty(5)).toBe(5)
    for (const bad of [0, 6, 2.5, '', '3.0', null, undefined, true, [3]]) expect(parseDifficulty(bad)).toBeNull()
  })
})
