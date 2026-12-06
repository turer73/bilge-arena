import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'

/**
 * Migration 235 zorluk değişince question-quality@2 kararını devralır. Bu yalnız denetim
 * zorluğu girdi almadığı sürece doğrudur. Biri denetime zorluğu eklerse devralma kuralı
 * da yeniden düşünülmeli; bu test o anda düşer.
 */
describe('kalite denetimi zorluktan bağımsızdır', () => {
  it.each(['prompts.ts', 'blind-view.ts', 'verdict.ts', 'orchestrator.ts', 'run-agent.ts'])('%s difficulty kullanmaz', (file) => {
    const source = readFileSync(join(process.cwd(), 'src/lib/question-audit', file), 'utf8')
    expect(source).not.toMatch(/difficulty|zorluk/i)
  })
})
