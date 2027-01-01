import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Database } from '@/types/database.client'

type Tables = Database['public']['Tables']
type Row = Record<string, unknown>

// CRON_SECRET & RESEND_API_KEY modul basinda okundugu icin import'tan once set
const { emailSend, getUserById, captureMessage, db } = vi.hoisted(() => {
  process.env.CRON_SECRET = 'test-secret-123'
  process.env.RESEND_API_KEY = 'test-resend-key'
  return {
    emailSend: vi.fn(),
    getUserById: vi.fn(),
    captureMessage: vi.fn(),
    db: { rows: {} as Record<string, Record<string, unknown>[]>, failing: '' },
  }
})

vi.mock('@sentry/nextjs', () => ({
  captureMessage,
  captureException: vi.fn(),
  captureCheckIn: vi.fn(),
  flush: vi.fn(async () => true),
}))

vi.mock('resend', () => ({
  // new Resend(key) icin gercek constructor gerekli — class kullan
  Resend: class MockResend {
    emails = { send: emailSend }
  },
}))

/**
 * Route'un kullandigi kolonlar. `satisfies` canli semadan uretilen tiplere
 * baglar: tabloda olmayan bir kolon (ornegin game_sessions.created_at) buraya
 * eklenemez, sorguda kullanilirsa da Postgres gibi 42703 doner.
 */
const COLUMNS = {
  game_sessions: ['id', 'user_id', 'status', 'completed_at'],
  profiles: ['id', 'display_name', 'total_xp', 'current_streak', 'deleted_at', 'notifications'],
  xp_log: ['id', 'user_id', 'amount', 'created_at'],
} satisfies {
  game_sessions: ReadonlyArray<keyof Tables['game_sessions']['Row']>
  profiles: ReadonlyArray<keyof Tables['profiles']['Row']>
  xp_log: ReadonlyArray<keyof Tables['xp_log']['Row']>
}

type QueryResult = { data: Row[] | null; error: { code: string; message: string } | null }
interface FakeQuery {
  select: (columns: string) => FakeQuery
  eq: (column: string, value: unknown) => FakeQuery
  is: (column: string, value: null) => FakeQuery
  in: (column: string, values: unknown[]) => FakeQuery
  gte: (column: string, value: string) => FakeQuery
  order: (column: string) => FakeQuery
  range: (from: number, to: number) => FakeQuery
  then: (resolve: (result: QueryResult) => unknown) => Promise<unknown>
}

function fakeQuery(table: keyof typeof COLUMNS): FakeQuery {
  const used: string[] = []
  let [first, last] = [0, Infinity]
  const filters: Array<(row: Row) => boolean> = []
  const where = (column: string, test: (value: unknown) => boolean): FakeQuery => {
    used.push(column)
    filters.push((row) => test(row[column]))
    return query
  }
  const run = (): QueryResult => {
    if (db.failing === table) {
      return { data: null, error: { code: '57014', message: 'canceling statement' } }
    }
    const known: readonly string[] = COLUMNS[table]
    const unknown = used.find((column) => !known.includes(column))
    if (unknown) {
      return { data: null, error: { code: '42703', message: `column ${table}.${unknown} does not exist` } }
    }
    const rows = (db.rows[table] ?? []).filter((row) => filters.every((test) => test(row)))
    // PostgREST gibi: aralik istense de tek yanitta en fazla 1000 satir.
    return { data: rows.slice(first, Math.min(last + 1, first + 1000)), error: null }
  }
  const query: FakeQuery = {
    select: (columns) => {
      used.push(...columns.split(',').map((column) => column.trim()))
      return query
    },
    eq: (column, value) => where(column, (v) => v === value),
    is: (column, value) => where(column, (v) => (v ?? null) === value),
    in: (column, values) => where(column, (v) => values.includes(v)),
    gte: (column, value) => where(column, (v) => typeof v === 'string' && v >= value),
    order: (column) => {
      used.push(column)
      return query
    },
    range: (from, to) => {
      first = from
      last = to
      return query
    },
    then: (resolve) => Promise.resolve(run()).then(resolve),
  }
  return query
}

vi.mock('@/lib/supabase/service-role', () => ({
  createServiceRoleClient: () => ({ from: fakeQuery, auth: { admin: { getUserById } } }),
}))

import { unsubscribeUrl } from '@/lib/email/unsubscribe'
import { GET } from '../route'

const NOW = new Date('2026-12-28T09:00:00.000Z')
const daysAgo = (days: number) => new Date(NOW.getTime() - days * 24 * 60 * 60 * 1000).toISOString()

const session = (user_id: string, completed_at: string | null, status = 'completed') => ({ user_id, status, completed_at })
const profile = (id: string, overrides: Row = {}) => ({
  id, display_name: `Ogrenci ${id}`, total_xp: 500, current_streak: 3, deleted_at: null, notifications: true, ...overrides,
})

function run(auth: string | null = 'Bearer test-secret-123') {
  const headers = new Headers()
  if (auth !== null) headers.set('authorization', auth)
  return GET(new Request('http://localhost/api/cron/weekly-digest', { headers }))
}

const recipients = () => emailSend.mock.calls.map(([message]) => message.to)

describe('GET /api/cron/weekly-digest', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    vi.useFakeTimers({ now: NOW, toFake: ['Date'] })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    db.failing = ''
    db.rows = {
      game_sessions: [session('u1', daysAgo(1)), session('u1', daysAgo(2))],
      profiles: [profile('u1')],
      xp_log: [
        { user_id: 'u1', amount: 40, created_at: daysAgo(1) },
        { user_id: 'u1', amount: 25, created_at: daysAgo(2) },
        { user_id: 'u1', amount: 999, created_at: daysAgo(9) },
      ],
    }
    emailSend.mockResolvedValue({ data: { id: 'mail-1' }, error: null })
    getUserById.mockImplementation(async (id: string) => ({
      data: { user: { id, email: `${id}@example.com` } }, error: null,
    }))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it.each([null, '', 'test-secret-123', 'Bearer wrong-secret'])('returns 401 without sending for authorization %j', async (auth) => {
    const res = await run(auth)
    expect(res.status).toBe(401)
    expect(emailSend).not.toHaveBeenCalled()
  })

  it('sends one digest with this week\'s totals to an active user', async () => {
    const res = await run()

    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ sent: 1, failed: 0, overLimit: 0 })
    expect(emailSend).toHaveBeenCalledOnce()
    const [message, options] = emailSend.mock.calls[0]
    expect(message.to).toBe('u1@example.com')
    expect(message.subject).toBe('Ogrenci u1, bu hafta 65 XP kazandin!')
    expect(message.html).toMatch(/Oynanan Oyun<\/td>\s*<td[^>]*>2<\/td>/)
    expect(message.html).toContain(`href="${unsubscribeUrl('u1')}"`)
    expect(options).toEqual({ headers: { 'Idempotency-Key': 'weekly-digest/2026-12-28/u1' } })
    expect(captureMessage).not.toHaveBeenCalled()
  })

  it('skips old sessions, unfinished sessions, deleted accounts and users who opted out', async () => {
    db.rows.game_sessions.push(
      session('old', daysAgo(8)),
      session('unfinished', null, 'active'),
      session('deleted', daysAgo(1)),
      session('opted-out', daysAgo(1)),
    )
    db.rows.profiles.push(profile('old'), profile('unfinished'), profile('deleted', { deleted_at: daysAgo(1) }), profile('opted-out', { notifications: false }))

    const res = await run()

    expect(res.status).toBe(200)
    expect(recipients()).toEqual(['u1@example.com'])
  })

  it('reports no active users as a successful empty run', async () => {
    db.rows.game_sessions = []
    const res = await run()
    expect(res.status).toBe(200)
    expect(await res.json()).toEqual({ sent: 0, message: 'Aktif kullanici yok' })
    expect(captureMessage).not.toHaveBeenCalled()
  })

  it.each(['game_sessions', 'profiles', 'xp_log'])('returns 500 and raises the alarm when the %s query fails', async (table) => {
    db.failing = table
    const res = await run()
    expect(res.status).toBe(500)
    expect(emailSend).not.toHaveBeenCalled()
    expect(captureMessage).toHaveBeenCalledWith(
      '[cron:weekly-digest] failed with HTTP 500',
      { level: 'error', tags: { cron: 'weekly-digest' } },
    )
  })

  it('does not count an email rejected by Resend as sent, and still sends the rest', async () => {
    db.rows.game_sessions.push(session('u2', daysAgo(1)))
    db.rows.profiles.push(profile('u2'))
    emailSend.mockResolvedValueOnce({ data: null, error: { message: 'domain is not verified' } })

    const res = await run()

    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ sent: 1, failed: 1, overLimit: 0 })
    expect(captureMessage).toHaveBeenCalledOnce()
  })

  it('counts an unreadable address as a failure', async () => {
    getUserById.mockResolvedValueOnce({ data: { user: null }, error: { message: 'user not found' } })
    const res = await run()
    expect(res.status).toBe(500)
    expect(await res.json()).toEqual({ sent: 0, failed: 1, overLimit: 0 })
  })

  it('counts sessions and XP beyond the 1000-row response limit', async () => {
    db.rows.game_sessions = [
      ...Array.from({ length: 1000 }, () => session('busy', daysAgo(1))),
      session('u1', daysAgo(1)), session('u1', daysAgo(2)),
    ]
    db.rows.profiles.push(profile('busy'))
    db.rows.xp_log = [
      ...Array.from({ length: 1000 }, () => ({ user_id: 'busy', amount: 1, created_at: daysAgo(1) })),
      { user_id: 'u1', amount: 65, created_at: daysAgo(1) },
    ]

    const res = await run()

    expect(await res.json()).toEqual({ sent: 2, failed: 0, overLimit: 0 })
    const message = emailSend.mock.calls.map(([sent]) => sent).find((sent) => sent.to === 'u1@example.com')
    expect(message.subject).toBe('Ogrenci u1, bu hafta 65 XP kazandin!')
    expect(message.html).toMatch(/Oynanan Oyun<\/td>\s*<td[^>]*>2<\/td>/)
  })

  it('does not let users who opted out take up the 50 email slots', async () => {
    const optedOut = Array.from({ length: 50 }, (_, i) => `closed-${i}`)
    db.rows.game_sessions = [...optedOut, 'u1', 'u2'].map((id) => session(id, daysAgo(1)))
    db.rows.profiles = [...optedOut.map((id) => profile(id, { notifications: false })), profile('u1'), profile('u2')]

    const res = await run()

    expect(await res.json()).toEqual({ sent: 2, failed: 0, overLimit: 0 })
    expect(recipients()).toEqual(['u1@example.com', 'u2@example.com'])
  })

  it('stops at 50 emails and reports how many users were left out', async () => {
    const ids = Array.from({ length: 53 }, (_, i) => `user-${i}`)
    db.rows.game_sessions = ids.map((id) => session(id, daysAgo(1)))
    db.rows.profiles = ids.map((id) => profile(id))

    const res = await run()

    expect(await res.json()).toEqual({ sent: 50, failed: 0, overLimit: 3 })
    expect(emailSend).toHaveBeenCalledTimes(50)
  })
})
