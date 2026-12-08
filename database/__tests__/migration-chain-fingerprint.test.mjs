// Tam zincir ile uretim fonksiyon parmak izi karsilastirmasi (saf fonksiyonlar).
// Zincirin kendisi PostgreSQL ister ve migration-idempotency.yml'de kosar.
import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import {
  KNOWN_DRIFT_PATH,
  applyKnownDrift,
  diffFingerprints,
  loadKnownDrift,
  parseFingerprint,
} from '../apply-migration-chain.mjs'
import { DATABASE_DIR } from '../migration-order.mjs'

const row = (signature, body, acl = '{postgres=X/postgres,service_role=X/postgres}') =>
  `${signature}|${body}|t|search_path=pg_catalog|${acl}`

describe('fonksiyon parmak izi farki', () => {
  const production = parseFingerprint([
    row('f()', 'aaa'),
    row('g(uuid)', 'bbb'),
    row('h()', 'ccc', '{postgres=X/postgres,anon=X/postgres}'),
  ].join('\n'))

  it('eksik, fazla, govde ve ACL farklarini iki taraftaki degerle verir', () => {
    const chain = parseFingerprint([
      row('g(uuid)', 'bbb-old'),
      row('h()', 'ccc'),
      row('f(text,integer)', 'zzz'),
    ].join('\n'))
    expect(diffFingerprints(production, chain)).toEqual([
      { signature: 'f()', kind: 'missing-in-chain', production: 'aaa', chain: null },
      { signature: 'g(uuid)', kind: 'body-differs', production: 'bbb', chain: 'bbb-old' },
      {
        signature: 'h()',
        kind: 'acl-differs',
        production: '{postgres=X/postgres,anon=X/postgres}',
        chain: '{postgres=X/postgres,service_role=X/postgres}',
      },
      { signature: 'f(text,integer)', kind: 'extra-in-chain', production: null, chain: 'zzz' },
    ])
  })

  it('bilinen sapma yalniz imza, tur ve iki taraf birebir tutarsa yutulur; eslesmeyen giris bayattir', () => {
    const diffs = [
      { signature: 'f()', kind: 'missing-in-chain', production: 'aaa', chain: null },
      { signature: 'g(uuid)', kind: 'body-differs', production: 'bbb', chain: 'bbb-new' },
    ]
    const known = [
      { signature: 'f()', kind: 'missing-in-chain', production: 'aaa' },
      { signature: 'g(uuid)', kind: 'body-differs', production: 'bbb', chain: 'bbb-old' },
      { signature: 'gone()', kind: 'body-differs', production: 'x', chain: 'y' },
    ]
    const { unexpected, stale } = applyKnownDrift(diffs, known)
    expect(unexpected).toEqual([diffs[1]])
    expect(stale.map((e) => e.signature)).toEqual(['g(uuid)', 'gone()'])
  })
})

describe('kayitli uretim parmak izi ve bilinen sapmalar', () => {
  const production = parseFingerprint(
    readFileSync(join(DATABASE_DIR, 'migration-chain', 'production-functions.txt'), 'utf8'),
  )

  it('235 sonrasi olculen 470 public fonksiyonu tasir; eski 044 imzasi ve yetim trigger yok', () => {
    // 2026-10-30: 228 sonrasi 451 + 230'un 11 yeni fonksiyonu (canli md5 e55ce6b4f12269d801c8a7c2b07fe477).
    // 2026-11-01: 231 bir yardimci ekler, uc govdeyi degistirir (canli md5 c4a4ccd0ed56255d92220a5be3ea03ce).
    // 2026-11-15: 232 geri cekme islevini ekler (canli md5 1e8592859ba121ea19ccb988d68b4704).
    // 2026-11-15: 233 tek yetkili yayin islevi + trigger islevi ekler, publish govdesini degistirir (canli md5 cdbe15372de09fe016fd509a15df48e0).
    // 2026-11-16: 234 governed TYT kazanim tetikleyicisi tek yetkili taslagi kabul eder; sayi degismez (canli md5 8e9cbfff7d1e5ee8e0e3b89563246945).
    // 2026-12-08: 235 dar zorluk yolunun dort fonksiyonunu ekler, baska govde degismez (canli md5 43fefbc83a3c562929b019559f06db33).
    expect(production.size).toBe(470)
    for (const [signature, body, acl] of [
      ['preview_question_difficulty_reclassification(uuid,jsonb)', '37dbaa8ae3e5da118c5379ef788735ed', '{postgres=X/postgres,service_role=X/postgres}'],
      ['publish_question_difficulty_reclassification(uuid,uuid,uuid,smallint,text,text,text,uuid)', '7e99539f18d31244ae960510580db179', '{postgres=X/postgres,service_role=X/postgres}'],
      ['question_difficulty_reclassification_blocker(uuid,uuid,smallint)', 'c9bcbf4cb31c729c6a218cfc9e9bedb2', '{postgres=X/postgres}'],
      ['question_difficulty_reclassification_immutable()', '02ecd5cd768eccbe942dc84f6f4d77c7', '{postgres=X/postgres}'],
    ]) {
      expect(production.get(signature)?.body, signature).toBe(body)
      expect(production.get(signature)?.acl, signature).toBe(acl)
    }
    expect(production.get('publish_question_content_revision_by_authority(uuid,uuid,text,uuid)')?.body).toBe('ce9aa5c145b821c5017d4354ae2e3b82')
    expect(production.get('publish_question_content_revision_by_authority(uuid,uuid,text,uuid)')?.acl).toBe('{postgres=X/postgres,service_role=X/postgres}')
    expect(production.get('publish_question_content_revision(uuid,uuid,uuid)')?.body).toBe('be32892688086c22e2f7409c81bf0348')
    expect(production.get('trg_sync_taxonomy_auto_question_outcomes()')?.body).toBe('4bf40ed3fc284e6c3ba426a64490b7d2')
    expect(production.get('withdraw_question_content_revision(uuid,uuid,text,uuid)')?.body).toBe('0fc64d71116d51a5e9fe385d9095efba')
    expect(production.get('withdraw_question_content_revision(uuid,uuid,text,uuid)')?.acl).toBe('{postgres=X/postgres,service_role=X/postgres}')
    for (const [signature, body] of [
      ['question_revision_validation_metadata_hash(uuid)', 'edb6d44c8462eb0bdbfbb35381399e15'],
      ['question_revision_validation_pair_valid(text,text,text,text)', 'b1b9f3c00c07ab3b3078e4d6baa78de0'],
      ['question_revision_validation_policy(uuid)', '65739271d9025f267bdcc504b5c4c3b1'],
      ['tg_question_revision_policy_guard()', 'c4fe0b4dfd28893c1d1f6294345335ef'],
    ]) {
      expect(production.get(signature)?.body, signature).toBe(body)
      expect(production.get(signature)?.acl, signature).toBe('{postgres=X/postgres}')
    }
    expect(production.has('publish_question_minor_text_correction(uuid,uuid,uuid,jsonb,uuid)')).toBe(true)
    for (const signature of [
      'assert_tyt_social_learning_epoch(uuid,text,uuid)',
      'create_tyt_social_daily_plan_for_epoch(uuid,date,jsonb,text,uuid)',
      'issue_verified_tyt_social_attempt_for_epoch(uuid,text,uuid[],integer,uuid,text,uuid)',
      'issue_verified_tyt_social_exam_attempt_for_epoch(uuid,text,jsonb,integer,integer,uuid,text,uuid)',
      'question_revision_validation_pair_valid(text,text,text,text)',
      'read_tyt_social_learning_snapshot(uuid,uuid[])',
      'tyt_social_learning_context_at(uuid,timestamp with time zone)',
      'accept_question_revision_retirement_review(uuid,uuid,jsonb,text,uuid,jsonb)',
      'get_question_revision_retirement_review(uuid,uuid)',
      'question_retirement_fingerprint(uuid)',
      'question_retirement_evidence_valid(uuid,jsonb)',
      'question_revision_retirement_review_ready(uuid)',
    ]) expect(production.has(signature), signature).toBe(true)
    expect(production.has('block_disposable_emails()')).toBe(false)
    expect([...production.keys()].filter((s) => s.startsWith('select_random_questions('))).toEqual([
      'select_random_questions(text,integer,text,integer,uuid[],text)',
    ])
    for (const signature of ['accept_question_revision_retirement_review(uuid,uuid,jsonb,text,uuid,jsonb)','get_question_revision_retirement_review(uuid,uuid)']) {
      const definition=production.get(signature)
      expect(definition?.acl).toBe('{postgres=X/postgres,service_role=X/postgres}')
      expect(definition?.config).toBe('search_path=pg_catalog')
    }
    for (const signature of ['question_retirement_fingerprint(uuid)','question_retirement_evidence_valid(uuid,jsonb)','question_revision_retirement_review_ready(uuid)']) {
      expect(production.get(signature)?.acl).toBe('{postgres=X/postgres}')
    }
  })

  it('her bilinen sapma uretimdeki bir imzaya ve kayitli govde ozetine baglidir', () => {
    const known = loadKnownDrift(KNOWN_DRIFT_PATH)
    expect(known.length).toBeGreaterThan(0)
    for (const entry of known) {
      expect(entry.reason, entry.signature).toMatch(/\S/)
      expect(production.get(entry.signature)?.body, entry.signature).toBe(entry.production)
    }
  })
})
