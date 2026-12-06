import { renderHook, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { useLevelAvailability } from '../use-level-availability'

afterEach(() => vi.unstubAllGlobals())

describe('useLevelAvailability', () => {
  it('kapsam değişince eski kapsamın seviyelerini göstermez', async () => {
    const answers: Array<(value: unknown) => void> = []
    const fetchMock = vi.fn((_url: string) => new Promise((resolve) => answers.push(resolve)))
    vi.stubGlobal('fetch', fetchMock)
    const { result, rerender } = renderHook(({ exam }) => useLevelAvailability('matematik', exam, null), { initialProps: { exam: 'TYT' } })
    expect(result.current).toBeNull()
    answers[0]({ ok: true, json: async () => ({ levels: [1, 2, 3] }) })
    await waitFor(() => expect(result.current).toEqual([1, 2, 3]))
    rerender({ exam: 'LGS' })
    expect(result.current).toBeNull()
    expect(fetchMock.mock.calls[1][0]).toContain('examRef=LGS')
    answers[1]({ ok: true, json: async () => ({ levels: [2] }) })
    await waitFor(() => expect(result.current).toEqual([2]))
  })

  it('hata veya bozuk yanıtta seviyeleri kapatmaz', async () => {
    const fetchMock = vi.fn().mockResolvedValue({ ok: true, json: async () => ({ levels: 'x' }) })
    vi.stubGlobal('fetch', fetchMock)
    const { result } = renderHook(() => useLevelAvailability('fen', null, null))
    await waitFor(() => expect(fetchMock).toHaveBeenCalled())
    expect(result.current).toBeNull()
  })
})
