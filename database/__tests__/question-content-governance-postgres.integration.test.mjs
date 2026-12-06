import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import pg from 'pg'
import { randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { SUPABASE_DEFAULT_PRIVILEGES_SQL } from './supabase-default-privileges.mjs'
import { currentFromRevisionDetail, buildRevisionPayload } from '../prepare-question-revision-drafts.mjs'

const url = process.env.CONTENT_GOVERNANCE_TEST_DATABASE_URL
if (url && process.env.CONTENT_GOVERNANCE_TEST_DATABASE_DISPOSABLE !== '1') throw new Error('Set CONTENT_GOVERNANCE_TEST_DATABASE_DISPOSABLE=1')
if (url && !/^bilge_r43_test_[a-z0-9_]+$/i.test(new URL(url).pathname.slice(1))) throw new Error('Refusing non-disposable content-governance database')
const suite = url && process.env.CONTENT_GOVERNANCE_TEST_DATABASE_DISPOSABLE === '1' ? describe : describe.skip
const migration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '106_question_content_governance.sql'), 'utf8')
const coachContractMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '110_coach_curated_content_contract.sql'), 'utf8')
const validationPipelineMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '136_question_validation_pipeline.sql'), 'utf8')
const appealEvidenceMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '139_question_appeal_evidence_v2.sql'), 'utf8')
const writeContextMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '142_question_governance_write_context.sql'), 'utf8')
const psychometricsV2Migration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '137_question_revision_psychometrics_v2.sql'), 'utf8')
const psychometricsV3Migration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '143_question_revision_psychometrics_v3.sql'), 'utf8')
const qualityProjectionMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '141_question_quality_evidence_projection.sql'), 'utf8')
const singleAuthorityMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '144_question_quality_single_authority_cutover.sql'), 'utf8')
const communityQualityMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '146_community_question_quality_consensus.sql'), 'utf8')
const outcomeScopeMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '164_question_revision_outcome_scope.sql'), 'utf8')
const questionsDmlLockdownMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '163_questions_client_dml_lockdown.sql'), 'utf8')
const searchAdminAal2Migration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '165_question_search_admin_aal2.sql'), 'utf8')
const outcomeCandidatesMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '166_question_outcome_mapping_candidates.sql'), 'utf8')
const curriculumScopeRegistryMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '178_curriculum_scope_release_registry.sql'), 'utf8')
const ydtEnglishReleaseMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '187_release_ydt_english_mastery_scope.sql'), 'utf8')
const modelFreePosteriorMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '212_question_quality_model_free_posterior.sql'), 'utf8')
const modelGateMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '213_question_quality_model_gate.sql'), 'utf8')
const modelGateRetentionMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '214_question_quality_model_gate_retention.sql'), 'utf8')
const turkishRestorationMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '215_question_turkish_letter_restoration.sql'), 'utf8')
const singleSourceReviewMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '217_question_source_review_single_approval.sql'), 'utf8')
const turkishRestorationSocialGuardMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '218_question_turkish_restoration_tyt_social_guard.sql'), 'utf8')
const canonicalCatalogMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '219_curriculum_canonical_identity.sql'), 'utf8')
const sourceV2Migration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '20261008183619_question_source_curriculum_v2.sql'), 'utf8')
const aiOwnerMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '20261008200746_question_source_ai_owner_acceptance.sql'), 'utf8')
const sourceExceptionsMigration = readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', '20261009200000_question_source_evidence_exceptions.sql'), 'utf8')

suite('106 content governance disposable PostgreSQL acceptance', () => {
  let turkishQuestion; let spellingTopicQuestion; let toolQuestion; let socialQuestion; let socialOpenQuestion
  let client; let author; let reviewer1; let reviewer2; let publisher; let learner; let legacyLearner; let question; let outcome; let outcome2; let outcomeCourse; let outcomeUnit; let outcomeTopic; let outcomeNode; let legacyRevision; let candidateQuestion; let candidateOutcome; let candidateLegacyRevision; let ydtQuestion; let ydtLegacyNullQuestion; let ydtOutcome; let ydtWrongOutcome; let ydtLegacyRevision; let ydtLegacyNullRevision; let parityQuestions
  const rpc = async (call, values = []) => { await client.query("SELECT set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims',$1,false)",[JSON.stringify({ role:'service_role' })]); await client.query('SET ROLE service_role'); try { return (await client.query(`SELECT ${call} AS result`, values)).rows[0].result } finally { await client.query('RESET ROLE') } }
  const userRpc = async (userId, aal, call, values = []) => { await client.query("SELECT set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",[userId,JSON.stringify({ sub:userId,role:'authenticated',aal })]); await client.query('SET ROLE authenticated'); try { return (await client.query(`SELECT ${call} AS result`, values)).rows[0].result } finally { await client.query('RESET ROLE') } }
  const concurrentReplay = async (call, values = []) => {
    const firstClient = new pg.Client({ connectionString: url }); const secondClient = new pg.Client({ connectionString: url })
    await Promise.all([firstClient.connect(), secondClient.connect()])
    try {
      await Promise.all([firstClient.query('SET ROLE service_role'), secondClient.query('SET ROLE service_role')])
      await Promise.all([firstClient.query('BEGIN'), secondClient.query('BEGIN')])
      const first = (await firstClient.query(`SELECT ${call} AS result`, values)).rows[0].result
      const secondPending = secondClient.query(`SELECT ${call} AS result`, values)
      await new Promise((resolve) => setTimeout(resolve, 50))
      await firstClient.query('COMMIT')
      const second = (await secondPending).rows[0].result
      await secondClient.query('COMMIT')
      return [first, second]
    } catch (error) {
      await Promise.allSettled([firstClient.query('ROLLBACK'), secondClient.query('ROLLBACK')])
      throw error
    } finally {
      await Promise.allSettled([firstClient.end(), secondClient.end()])
    }
  }
  const err = async (fn, code) => { let caught; try { await fn() } catch (e) { caught = e } expect({ code: caught?.code, message: caught?.message }).toEqual(expect.objectContaining({ code })) }
  const payload = (answer = 1) => ({ content: { question: '2 + 2 kac eder?', options: ['3','4','5','6'], answer, solution: 'Dort.' }, metadata: { game: 'matematik', category: 'Temel', difficulty: 2 }, outcomes: [{ outcomeId: outcome, weight: 1, primary: true }], source: { kind: 'original', title: 'Ogretmen notu', licenseCode: 'INTERNAL' }, changeKind: 'correct_answer', summary: 'Answer key reviewed' })
  const ydtPayload = ({ examRef = 'YDT', outcomes = [{ outcomeId: ydtOutcome, weight: 1, primary: true }], summary = 'YDT scope lifecycle proof' } = {}) => ({ content: { question: 'Which option completes the sentence?', options: ['A','B','C','D'], answer: 0, solution: 'A is correct.' }, metadata: { game: 'wordquest', category: 'vocabulary', difficulty: 2, examRef }, outcomes, source: { kind: 'original', title: 'YDT fixture', licenseCode: 'INTERNAL' }, changeKind: 'edit', summary })
  beforeAll(async () => {
    client = new pg.Client({ connectionString: url }); await client.connect()
    await client.query(`DROP SCHEMA IF EXISTS auth CASCADE; DROP SCHEMA IF EXISTS public CASCADE; CREATE SCHEMA auth; CREATE SCHEMA public; CREATE SCHEMA IF NOT EXISTS extensions; CREATE EXTENSION IF NOT EXISTS "uuid-ossp"; CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions; DO $$ BEGIN CREATE ROLE anon NOLOGIN; EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$; DO $$ BEGIN CREATE ROLE authenticated NOLOGIN; EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$; DO $$ BEGIN CREATE ROLE service_role NOLOGIN; EXCEPTION WHEN duplicate_object OR unique_violation THEN NULL; END $$; GRANT USAGE ON SCHEMA public,auth TO anon,authenticated,service_role; CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT NULLIF(current_setting('request.jwt.claim.sub',true),'')::uuid $$; CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql STABLE AS $$ SELECT COALESCE(NULLIF(current_setting('request.jwt.claims',true),'')::jsonb,'{}'::jsonb) $$; CREATE FUNCTION public.immutable_unaccent(text) RETURNS text LANGUAGE sql IMMUTABLE AS $$ SELECT $1 $$; CREATE TABLE public.profiles(id uuid PRIMARY KEY); CREATE TABLE public.roles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),slug text UNIQUE,name text,description text,is_system boolean); CREATE TABLE public.role_permissions(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),role_id uuid REFERENCES public.roles(id),permission text,UNIQUE(role_id,permission)); CREATE TABLE public.user_roles(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid REFERENCES public.profiles(id),role_id uuid REFERENCES public.roles(id),UNIQUE(user_id,role_id)); CREATE FUNCTION public.has_permission(uuid,text) RETURNS boolean LANGUAGE sql SECURITY DEFINER AS $$ SELECT EXISTS(SELECT 1 FROM public.user_roles u JOIN public.role_permissions p ON p.role_id=u.role_id WHERE u.user_id=$1 AND p.permission=$2) $$; CREATE TABLE public.curriculum_nodes(id uuid PRIMARY KEY,code text NOT NULL DEFAULT '',title text NOT NULL DEFAULT '',game text NOT NULL,category text,exam_ref text,parent_id uuid REFERENCES public.curriculum_nodes(id),node_type text NOT NULL,sort_order integer NOT NULL DEFAULT 0,taxonomy_version text NOT NULL,is_active boolean NOT NULL DEFAULT true); CREATE TABLE public.curriculum_outcomes(id uuid PRIMARY KEY,game text,category text,exam_ref text,node_id uuid REFERENCES public.curriculum_nodes(id),taxonomy_version text,is_active boolean NOT NULL DEFAULT true); CREATE TABLE public.questions(id uuid PRIMARY KEY,external_id varchar,game varchar NOT NULL,category varchar NOT NULL,subcategory varchar,topic varchar,difficulty smallint NOT NULL,level_tag varchar,exam_ref varchar,is_boss boolean NOT NULL DEFAULT false,content jsonb NOT NULL,is_active boolean NOT NULL DEFAULT true,source varchar,times_answered integer NOT NULL DEFAULT 0,times_correct integer NOT NULL DEFAULT 0,created_at timestamptz NOT NULL DEFAULT clock_timestamp()); CREATE TABLE public.question_outcomes(question_id uuid,outcome_id uuid,weight numeric,is_primary boolean,mapping_source text NOT NULL DEFAULT 'manual',UNIQUE(question_id,outcome_id)); CREATE TABLE public.game_sessions(id uuid PRIMARY KEY,user_id uuid,status text,total_questions smallint,correct_count smallint,wrong_count smallint,base_xp integer,bonus_xp integer,total_xp integer,completed_at timestamptz); CREATE TABLE public.verified_attempts(id uuid PRIMARY KEY,user_id uuid NOT NULL,game text NOT NULL,mode text NOT NULL DEFAULT 'classic',question_ids uuid[] NOT NULL,duration_sec integer NOT NULL DEFAULT 60,started_at timestamptz DEFAULT clock_timestamp(),expires_at timestamptz DEFAULT clock_timestamp()+interval '1 hour',completed_at timestamptz,session_id uuid); CREATE TABLE public.mastery_materialized_attempts(attempt_id uuid PRIMARY KEY REFERENCES public.verified_attempts(id) ON DELETE RESTRICT,materialized_at timestamptz NOT NULL DEFAULT clock_timestamp()); CREATE TABLE public.verified_exam_attempts(attempt_id uuid PRIMARY KEY,user_id uuid,game text,exam_ref text,blueprint_version text,question_set_hash text,planned_duration_sec integer,issue_request_id uuid,status text DEFAULT 'issued',deadline_at timestamptz); CREATE TABLE public.verified_exam_attempt_items(attempt_id uuid,position smallint,question_id uuid,source_bucket text,PRIMARY KEY(attempt_id,position)); CREATE TABLE public.session_answers(id uuid PRIMARY KEY,session_id uuid,user_id uuid,question_id uuid,question_order smallint,is_correct boolean NOT NULL,is_skipped boolean DEFAULT false,selected_option smallint,time_taken_sec numeric,is_fast boolean DEFAULT false,xp_earned smallint NOT NULL DEFAULT 0,answered_at timestamptz DEFAULT clock_timestamp()); CREATE TABLE public.error_reports(id uuid PRIMARY KEY,user_id uuid NOT NULL,question_id uuid NOT NULL,report_type text NOT NULL,description text,status text NOT NULL,created_at timestamptz NOT NULL); GRANT INSERT ON public.error_reports TO authenticated; CREATE TABLE public.verified_attempt_hint_events(attempt_id uuid,user_id uuid,question_id uuid,stage smallint); CREATE TABLE public.adaptive_diagnostic_answers(user_id uuid,question_id uuid,created_at timestamptz NOT NULL DEFAULT clock_timestamp());`)
    await client.query(`CREATE TYPE public.report_status AS ENUM('pending','reviewed','resolved','rejected'); ALTER TABLE public.profiles ADD COLUMN coins integer NOT NULL DEFAULT 0; ALTER TABLE public.error_reports ALTER COLUMN status TYPE public.report_status USING status::public.report_status, ADD COLUMN admin_note text, ADD COLUMN resolved_by uuid, ADD COLUMN updated_at timestamptz NOT NULL DEFAULT clock_timestamp(), ADD COLUMN rewarded_at timestamptz, ADD COLUMN rewarded_coins integer; CREATE FUNCTION public.increment_coins(uuid,integer) RETURNS void LANGUAGE sql SECURITY DEFINER AS $$ UPDATE public.profiles SET coins=coins+$2 WHERE id=$1 $$; CREATE TABLE public.reward_ledger(id uuid PRIMARY KEY DEFAULT gen_random_uuid(),user_id uuid NOT NULL REFERENCES public.profiles(id),source_type text NOT NULL,source_id uuid NOT NULL,reward_type text NOT NULL,reward_key text NOT NULL,amount integer NOT NULL CHECK(amount>=0),metadata jsonb NOT NULL DEFAULT '{}'::jsonb,created_at timestamptz NOT NULL DEFAULT clock_timestamp(),UNIQUE(source_type,source_id,reward_type,reward_key));`)
    await client.query('ALTER TABLE public.curriculum_outcomes ADD COLUMN code text, ADD COLUMN title text')
    ;[author, reviewer1, reviewer2, publisher, learner, legacyLearner, question, outcome, outcome2, outcomeCourse, outcomeUnit, outcomeTopic, outcomeNode, candidateQuestion, candidateOutcome] = Array.from({ length: 15 }, randomUUID)
    ;[ydtQuestion, ydtLegacyNullQuestion, ydtOutcome, ydtWrongOutcome] = Array.from({ length: 4 }, randomUUID)
    await client.query('INSERT INTO public.profiles SELECT unnest($1::uuid[])', [[author,reviewer1,reviewer2,publisher,learner,legacyLearner]])
    await client.query(`INSERT INTO public.curriculum_nodes(id,game,category,exam_ref,parent_id,node_type,taxonomy_version) VALUES
      ($1,'matematik',NULL,NULL,NULL,'course','test-v1'),
      ($2,'matematik',NULL,NULL,$1,'unit','test-v1'),
      ($3,'matematik','Temel',NULL,$2,'topic','test-v1'),
      ($4,'matematik','Temel',NULL,$3,'outcome','test-v1')`, [outcomeCourse,outcomeUnit,outcomeTopic,outcomeNode])
    await client.query("INSERT INTO public.curriculum_outcomes(id,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,'matematik','Temel',NULL,$3,'test-v1'),($2,'matematik','Temel',NULL,$3,'test-v1')", [outcome,outcome2,outcomeNode])
    const candidateTopic=randomUUID(); const candidateNode=randomUUID()
    await client.query(`INSERT INTO public.curriculum_nodes(id,game,category,exam_ref,parent_id,node_type,taxonomy_version) VALUES
      ($1,'matematik','Aday',NULL,$3,'topic','test-v1'),
      ($2,'matematik','Aday',NULL,$1,'outcome','test-v1')`,[candidateTopic,candidateNode,outcomeUnit])
    await client.query("INSERT INTO public.curriculum_outcomes(id,code,title,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,'MAT-ADAY-01','Aday kazanımı','matematik','Aday',NULL,$2,'test-v1')",[candidateOutcome,candidateNode])
    const [registryMathCourse,registryMathUnit,registryMathTopic,registryMathNode,registryMathOutcome,registryMathQuestion] = Array.from({ length:6 }, randomUUID)
    await client.query(`INSERT INTO public.curriculum_nodes(id,code,title,game,category,exam_ref,parent_id,node_type,taxonomy_version) VALUES
      ($1,'ba-tyt-math-v1:course','TYT Matematik','matematik',NULL,'TYT',NULL,'course','ba-tyt-math-v1'),
      ($2,'ba-tyt-math-v1:unit','Registry unit','matematik',NULL,'TYT',$1,'unit','ba-tyt-math-v1'),
      ($3,'ba-tyt-math-v1:topic:registry','Registry topic','matematik','Registry','TYT',$2,'topic','ba-tyt-math-v1'),
      ($4,'ba-tyt-math-v1:outcome:registry','Registry outcome','matematik','Registry','TYT',$3,'outcome','ba-tyt-math-v1')`, [registryMathCourse,registryMathUnit,registryMathTopic,registryMathNode])
    await client.query("INSERT INTO public.curriculum_outcomes(id,code,title,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,'MAT-REG-01','Registry outcome','matematik','Registry','TYT',$2,'ba-tyt-math-v1')", [registryMathOutcome,registryMathNode])

    const [ydtCourse,ydtUnit,ydtTopic,ydtNode] = Array.from({ length:4 }, randomUUID)
    await client.query(`INSERT INTO public.curriculum_nodes(id,code,title,game,category,exam_ref,parent_id,node_type,taxonomy_version) VALUES
      ($1,'ba-ydt-eng-v1:course','YDT English','wordquest',NULL,'YDT',NULL,'course','ba-ydt-eng-v1'),
      ($2,'ba-ydt-eng-v1:unit','Vocabulary unit','wordquest',NULL,'YDT',$1,'unit','ba-ydt-eng-v1'),
      ($3,'ba-ydt-eng-v1:topic:vocabulary','Vocabulary topic','wordquest','vocabulary','YDT',$2,'topic','ba-ydt-eng-v1'),
      ($4,'ba-ydt-eng-v1:outcome:vocabulary','Vocabulary outcome','wordquest','vocabulary','YDT',$3,'outcome','ba-ydt-eng-v1')`, [ydtCourse,ydtUnit,ydtTopic,ydtNode])
    await client.query("INSERT INTO public.curriculum_outcomes(id,code,title,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,'ENG-VOC-01','Vocabulary outcome','wordquest','vocabulary','YDT',$2,'ba-ydt-eng-v1')", [ydtOutcome,ydtNode])

    const [ydtWrongCourse,ydtWrongUnit,ydtWrongTopic,ydtWrongNode] = Array.from({ length:4 }, randomUUID)
    await client.query(`INSERT INTO public.curriculum_nodes(id,code,title,game,category,exam_ref,parent_id,node_type,taxonomy_version) VALUES
      ($1,'test-ydt-wrong-v1:course','Wrong scope','wordquest',NULL,'TYT',NULL,'course','test-ydt-wrong-v1'),
      ($2,'test-ydt-wrong-v1:unit','Wrong unit','wordquest',NULL,'TYT',$1,'unit','test-ydt-wrong-v1'),
      ($3,'test-ydt-wrong-v1:topic:vocabulary','Wrong topic','wordquest','vocabulary','TYT',$2,'topic','test-ydt-wrong-v1'),
      ($4,'test-ydt-wrong-v1:outcome:vocabulary','Wrong outcome','wordquest','vocabulary','TYT',$3,'outcome','test-ydt-wrong-v1')`, [ydtWrongCourse,ydtWrongUnit,ydtWrongTopic,ydtWrongNode])
    await client.query("INSERT INTO public.curriculum_outcomes(id,code,title,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,'ENG-WRONG-01','Wrong outcome','wordquest','vocabulary','TYT',$2,'test-ydt-wrong-v1')", [ydtWrongOutcome,ydtWrongNode])
    await client.query(`INSERT INTO public.questions(id,game,category,difficulty,content) VALUES($1,'matematik','Temel',2,$2)`, [question,{ question:'legacy',options:['A','B'],answer:0 }])
    await client.query(`INSERT INTO public.questions(id,game,category,difficulty,content) VALUES($1,'matematik','Aday',2,$2)`, [candidateQuestion,{ question:'aday legacy',options:['A','B'],answer:0 }])
    await client.query(`INSERT INTO public.questions(id,game,category,difficulty,exam_ref,content) VALUES
      ($1,'matematik','Registry',2,'TYT',$2),
      ($3,'wordquest','vocabulary',2,'YDT',$4),
      ($5,'wordquest','vocabulary',2,NULL,$6)`, [
      registryMathQuestion,{ question:'registry math',options:['A','B'],answer:0 },
      ydtQuestion,{ question:'legacy YDT',options:['A','B'],answer:0 },
      ydtLegacyNullQuestion,{ question:'legacy null YDT',options:['A','B'],answer:0 },
    ])
    ;[turkishQuestion, spellingTopicQuestion, toolQuestion, socialQuestion, socialOpenQuestion] = [randomUUID(), randomUUID(), randomUUID(), randomUUID(), randomUUID()]
    // pasif baslar (kazanim adaylari sayimini etkilemesin); 218 testi aktiflestirir
    await client.query(`INSERT INTO public.questions(id,game,category,difficulty,exam_ref,is_active,content) VALUES
      ($1,'sosyal','tarih',2,'TYT',false,$2),($3,'sosyal','tarih',2,'TYT',false,$2)`, [
      socialQuestion,{ question:'Asagidaki olaylardan hangisi once olmustur?',options:['A','B','C','D','E'],answer:0 },socialOpenQuestion,
    ])
    await client.query(`INSERT INTO public.questions(id,game,category,difficulty,content) VALUES
      ($1,'matematik','Temel',2,$2),($3,'matematik','Temel',2,$4),($5,'matematik','Temel',2,$6)`, [
      turkishQuestion,{ question:'Asagidaki ifadelerden hangisi dogrudur?',options:['Ogrenci sinifta ISIK olcumu yapar.','Gunes batar.','Deney yapilir.','Hepsi'],answer:0,solution:'Cozum: ogrenci olcum yapar.' },
      spellingTopicQuestion,{ question:'Asagidakilerin hangisinde yazim yanlisi vardir?',options:['dogru','degil','bugun','once'],answer:1 },
      toolQuestion,{ question:'Ucgenin ic acilari toplami kac derecedir?',options:['90','180','270','360'],answer:1 },
    ])
    parityQuestions = Array.from({ length: 8 }, randomUUID)
    await client.query(`INSERT INTO public.questions(id,game,category,difficulty,content)
      SELECT source.id,'matematik','Temel',source.difficulty,$3::jsonb
      FROM unnest($1::uuid[],$2::smallint[]) AS source(id,difficulty)`, [
      parityQuestions,
      [4,4,4,4,4,3,3,1],
      JSON.stringify({ question:'canonical parity',options:['A','B'],answer:0 }),
    ])
    await client.query(`INSERT INTO public.question_outcomes(question_id,outcome_id,weight,is_primary)
      VALUES($1,$2,1,true),($3,$4,1,true)`, [
      registryMathQuestion,registryMathOutcome,ydtQuestion,ydtOutcome,
    ])
    await client.query(`INSERT INTO public.question_outcomes(question_id,outcome_id,weight,is_primary)
      SELECT question_id,$2,1,true FROM unnest($1::uuid[]) AS source(question_id)`, [
      [...parityQuestions,turkishQuestion,spellingTopicQuestion,toolQuestion],outcome,
    ])
    await client.query("INSERT INTO public.error_reports(id,user_id,question_id,report_type,description,status,created_at) VALUES($1,$2,$3,'typo','Eski yazım bildirimi','pending','2026-07-01T10:00:00Z')",[randomUUID(),legacyLearner,question])
    await client.query(SUPABASE_DEFAULT_PRIVILEGES_SQL)
    await client.query(migration)
    await client.query(coachContractMigration)
    await client.query(validationPipelineMigration)
    await client.query(psychometricsV2Migration)
    await client.query(psychometricsV3Migration)
    await client.query(appealEvidenceMigration)
    await client.query(qualityProjectionMigration)
    await client.query(writeContextMigration)
    await client.query(singleAuthorityMigration)
    await client.query(communityQualityMigration)
    await client.query('GRANT SELECT (id,game,category,difficulty,is_active) ON TABLE public.questions TO authenticated; GRANT INSERT,UPDATE,DELETE ON TABLE public.questions TO authenticated')
    await client.query(questionsDmlLockdownMigration)
    await client.query(outcomeScopeMigration)
    await client.query(searchAdminAal2Migration)
    const roles = [['author','content.prepare',author],['author-r1','content.review.stage1',author],['author-admin-view','admin.dashboard.view',author],['r1-prepare','content.prepare',reviewer1],['r1','content.review.stage1',reviewer1],['r1-stage2','content.review.stage2',reviewer1],['r2-stage1','content.review.stage1',reviewer2],['r2','content.review.stage2',reviewer2],['pub-stage2','content.review.stage2',publisher],['pub','content.publish',publisher],['correct','content.corrections.apply',publisher],['psy','content.psychometrics.refresh',publisher],['appeal','content.appeals.manage',publisher],['enforce','content.enforcement.manage',publisher]]
    for (const [slug, permission, user] of roles) { const role = randomUUID(); await client.query('INSERT INTO public.roles(id,slug,name,is_system) VALUES($1,$2,$2,true)', [role,slug]); await client.query('INSERT INTO public.role_permissions(role_id,permission) VALUES($1,$2)', [role,permission]); await client.query('INSERT INTO public.user_roles(user_id,role_id) VALUES($1,$2)', [user,role]) }
    await client.query(outcomeCandidatesMigration)
    await client.query(curriculumScopeRegistryMigration)
    await client.query(ydtEnglishReleaseMigration)
    await client.query(modelFreePosteriorMigration)
    await client.query(modelGateMigration)
    await client.query(modelGateRetentionMigration)
    await client.query(turkishRestorationMigration)
    await client.query(singleSourceReviewMigration)
    await client.query(turkishRestorationSocialGuardMigration)
    // Actual production outcome columns needed by 219 (legacy fixture was minimal).
    await client.query(canonicalCatalogMigration)
    await client.query(sourceV2Migration)
    await client.query(aiOwnerMigration)
    await client.query(sourceExceptionsMigration)
    legacyRevision = (await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0].published_revision_id
    candidateLegacyRevision = (await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[candidateQuestion])).rows[0].published_revision_id
    ydtLegacyRevision = (await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[ydtQuestion])).rows[0].published_revision_id
    ydtLegacyNullRevision = (await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[ydtLegacyNullQuestion])).rows[0].published_revision_id
  })
  afterAll(async () => { await client?.end() })
  it('backfills legacy pointers, denies direct content mutation, and requires independent approval', async () => {
    expect(legacyRevision).toMatch(/[0-9a-f-]{36}/)
    expect((await client.query("SELECT has_table_privilege('authenticated','public.questions','UPDATE') AS client_update,has_column_privilege('authenticated','public.questions','id','SELECT') AS id_read,has_column_privilege('authenticated','public.questions','content','SELECT') AS content_read,has_table_privilege('service_role','public.questions','UPDATE') AS server_update,has_function_privilege('authenticated','public.publish_question_content_revision(uuid,uuid,uuid)','EXECUTE') AS client_publish_rpc,has_function_privilege('service_role','public.publish_question_content_revision(uuid,uuid,uuid)','EXECUTE') AS server_publish_rpc")).rows[0]).toEqual({ client_update:false,id_read:true,content_read:false,server_update:false,client_publish_rpc:false,server_publish_rpc:true })
    for (const aal of ['aal1','aal2']) {
      await client.query("SELECT set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)", [author,JSON.stringify({ sub:author,role:'authenticated',aal })])
      await client.query('SET ROLE authenticated'); await err(() => client.query("UPDATE public.questions SET category=$2 WHERE id=$1",[question,`${aal}-bypass`]),'42501'); await client.query('RESET ROLE')
    }
    await client.query("SELECT set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims','',false)")
    await client.query('SET ROLE service_role'); await err(() => client.query("UPDATE public.questions SET category='service-bypass' WHERE id=$1",[question]),'42501'); await client.query('RESET ROLE')
    const invalidScopes = [
      [randomUUID(),'fen','Temel',null,'test-v1'],
      [randomUUID(),'matematik','geometri',null,'test-v1'],
      [randomUUID(),'matematik','Temel','TYT','test-v1'],
      [randomUUID(),'matematik','Temel',null,'other-v1'],
    ]
    for (const [invalidOutcome,game,category,examRef,taxonomyVersion] of invalidScopes) {
      await client.query('INSERT INTO public.curriculum_outcomes(id,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,$2,$3,$4,$5,$6)',[invalidOutcome,game,category,examRef,outcomeNode,taxonomyVersion])
      const invalidPayload = { ...payload(1), outcomes:[{ outcomeId:invalidOutcome,weight:1,primary:true }], summary:`Reject invalid scope ${game}/${category}/${examRef ?? 'general'}/${taxonomyVersion}` }
      await err(() => rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,legacyRevision,JSON.stringify(invalidPayload),randomUUID()]),'22023')
    }
    const importedAppeals = await rpc('public.get_my_question_appeals($1)',[legacyLearner]); expect(importedAppeals.appeals[0]).toEqual(expect.objectContaining({ status:'submitted', publicMessage:'Önceki soru bildiriminiz inceleme kuyruğuna taşındı.' })); expect((await client.query('SELECT count(*)::int AS n FROM public.error_reports WHERE status=$1',['pending'])).rows[0].n).toBe(1)
    expect((await rpc('public.get_content_governance_enforcement($1)',[publisher])).enforced).toBe(false)
    await client.query("UPDATE public.questions SET category='Geçiş modu' WHERE id=$1",[question]); await client.query("UPDATE public.questions SET category='Temel' WHERE id=$1",[question])
    const transitionLegacyReport=randomUUID()
    await client.query("INSERT INTO public.error_reports(id,user_id,question_id,report_type,description,status,created_at) VALUES($1,$2,$3,'unclear','Geçiş anında geldi.','pending',clock_timestamp())",[transitionLegacyReport,learner,question])
    const enforcementRequest=randomUUID()
    expect((await rpc('public.set_content_governance_enforcement($1,$2,$3)',[publisher,true,enforcementRequest]))).toEqual(expect.objectContaining({ enforced:true, importedLegacyReports:1 }))
    expect((await client.query('SELECT count(*)::int AS n FROM public.question_appeals WHERE legacy_error_report_id=$1',[transitionLegacyReport])).rows[0].n).toBe(1)
    const transitionAppeal=(await client.query('SELECT id FROM public.question_appeals WHERE legacy_error_report_id=$1',[transitionLegacyReport])).rows[0].id
    await rpc('public.resolve_question_appeal($1,$2,$3,$4,$5,$6)',[publisher,transitionAppeal,'resolved','Haklı bildirim.','Geçiş ödülü.',randomUUID()])
    expect(await rpc('public.finalize_legacy_question_appeal_transition($1,$2,$3)',[publisher,transitionAppeal,250])).toEqual(expect.objectContaining({ legacy:true, awarded:true, replayed:false, coins:250, userId:learner }))
    expect((await client.query('SELECT coins FROM public.profiles WHERE id=$1',[learner])).rows[0].coins).toBe(250)
    expect(await rpc('public.finalize_legacy_question_appeal_transition($1,$2,$3)',[publisher,transitionAppeal,250])).toEqual(expect.objectContaining({ legacy:true, awarded:false, replayed:true, coins:250 }))
    // 144: the legacy payment is bounded to 1..300 and needs content.appeals.manage, checked before the appeal is read.
    for (const coins of [0, 301, null]) await err(() => rpc('public.finalize_legacy_question_appeal_transition($1,$2,$3)',[publisher,transitionAppeal,coins]),'22023')
    await err(() => rpc('public.finalize_legacy_question_appeal_transition($1,$2,$3)',[learner,transitionAppeal,250]),'42501')
    expect((await client.query('SELECT coins FROM public.profiles WHERE id=$1',[learner])).rows[0].coins).toBe(250)
    expect((await rpc('public.set_content_governance_enforcement($1,$2,$3)',[publisher,true,enforcementRequest])).replayed).toBe(true)
    await err(() => rpc('public.set_content_governance_enforcement($1,$2,$3)',[learner,false,randomUUID()]), '42501')
    await err(() => client.query("UPDATE public.questions SET content='{}'::jsonb WHERE id=$1", [question]), '42501')
    await client.query('BEGIN'); await client.query("SELECT set_config('app.content_governance_publish','on',true)"); await err(() => client.query("UPDATE public.questions SET content='{}'::jsonb WHERE id=$1", [question]), '42501'); await client.query('ROLLBACK')
    const draft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,legacyRevision,JSON.stringify(payload(1)),randomUUID()])
    await err(() => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [author,draft.revisionId,1,'approved','self',randomUUID()]), '22023')
    const concurrentReviewRequest = randomUUID(); const [firstReview, replayedReview] = await concurrentReplay('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer1,draft.revisionId,1,'approved','subject valid',concurrentReviewRequest]); expect(firstReview).toEqual(expect.objectContaining({ revisionId:draft.revisionId, replayed:false })); expect(replayedReview).toEqual(expect.objectContaining({ revisionId:draft.revisionId, replayed:true }))
    await err(() => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer1,draft.revisionId,2,'approved','same person',randomUUID()]), '22023')
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer2,draft.revisionId,2,'approved','pedagogy valid',randomUUID()])
    await err(() => rpc('public.publish_question_content_revision($1,$2,$3)', [author,draft.revisionId,randomUUID()]), '42501')
    const taxonomyWriter = new pg.Client({ connectionString: url })
    await taxonomyWriter.connect()
    try {
      await client.query('BEGIN')
      await client.query('SELECT public.lock_question_revision_outcome_scope($1)', [draft.revisionId])
      await taxonomyWriter.query("SET lock_timeout='150ms'")
      await err(() => taxonomyWriter.query('UPDATE public.curriculum_nodes SET is_active=false WHERE id=$1',[outcomeTopic]), '55P03')
    } finally {
      await client.query('ROLLBACK')
      await taxonomyWriter.end()
    }
    await client.query('UPDATE public.curriculum_nodes SET is_active=false WHERE id=$1',[outcomeTopic])
    await err(() => rpc('public.publish_question_content_revision($1,$2,$3)', [publisher,draft.revisionId,randomUUID()]), '22023')
    await client.query('UPDATE public.curriculum_nodes SET is_active=true WHERE id=$1',[outcomeTopic])
    const published = await rpc('public.publish_question_content_revision($1,$2,$3)', [publisher,draft.revisionId,randomUUID()]); expect(published.status).toBe('published')
    const detail = await rpc('public.get_question_content_revision($1,$2)', [author,draft.revisionId])
    expect(detail.revision).toEqual(expect.objectContaining({
      revisionId: draft.revisionId,
      source: expect.objectContaining({ kind: 'original', licenseCode: 'INTERNAL' }),
      outcomes: [expect.objectContaining({ outcomeId: outcome, weight: 1, primary: true })],
    }))
    const unmappedPayload = { ...payload(1), outcomes: [], summary: 'Legacy correction kept pending curriculum mapping' }
    const unmapped = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,published.revisionId,JSON.stringify(unmappedPayload),randomUUID()])
    expect(unmapped).toEqual(expect.objectContaining({ status:'draft', mappingRequired:true }))
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer1,unmapped.revisionId,1,'approved','content valid',randomUUID()])
    await err(() => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer2,unmapped.revisionId,2,'approved','scope missing',randomUUID()]), '22023')
    const pendingCoverage = await rpc('public.get_question_outcome_coverage($1)', [author])
    expect(pendingCoverage.openRevisionUnmappedOrInvalid).toBeGreaterThanOrEqual(1)
    const mapped = await rpc('public.set_question_revision_outcomes($1,$2,$3::jsonb,$4)', [author,unmapped.revisionId,JSON.stringify([{ outcomeId:outcome,weight:1,primary:true }]),randomUUID()])
    expect(mapped).toEqual(expect.objectContaining({ status:'draft', mappingRequired:false, outcomeCount:1, mappingChanged:true, stage1ApprovalInvalidated:true }))
    await err(() => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer2,unmapped.revisionId,2,'approved','stale stage one cannot survive mapping',randomUUID()]), '22023')
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer1,unmapped.revisionId,1,'approved','content and final mapping valid',randomUUID()])
    const unchangedMapping = await rpc('public.set_question_revision_outcomes($1,$2,$3::jsonb,$4)', [author,unmapped.revisionId,JSON.stringify([{ outcomeId:outcome,weight:1,primary:true }]),randomUUID()])
    expect(unchangedMapping).toEqual(expect.objectContaining({ status:'stage1_approved', mappingChanged:false, stage1ApprovalInvalidated:false }))
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer2,unmapped.revisionId,2,'approved','scope valid',randomUUID()])

    const crossActorDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,published.revisionId,JSON.stringify({ ...unmappedPayload, summary:'Cross-actor outcome independence proof' }),randomUUID()])
    await rpc('public.set_question_revision_outcomes($1,$2,$3::jsonb,$4)', [reviewer1,crossActorDraft.revisionId,JSON.stringify([{ outcomeId:outcome,weight:1,primary:true }]),randomUUID()])
    expect((await client.query('SELECT prepared_by,outcomes_prepared_by FROM public.question_content_revisions WHERE id=$1',[crossActorDraft.revisionId])).rows[0]).toEqual({ prepared_by:author,outcomes_prepared_by:reviewer1 })
    await err(() => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [reviewer1,crossActorDraft.revisionId,1,'approved','must not self-review mapped evidence',randomUUID()]), '22023')
    await err(() => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [author,crossActorDraft.revisionId,1,'approved','must not self-review authored content',randomUUID()]), '22023')

    const concurrentPayload = { ...payload(1), outcomes: [], summary: 'Concurrent mapping lock order proof' }
    const [mappingDraftA,mappingDraftB] = await Promise.all([
      rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,published.revisionId,JSON.stringify(concurrentPayload),randomUUID()]),
      rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,published.revisionId,JSON.stringify({ ...concurrentPayload, summary:'Concurrent mapping lock order proof B' }),randomUUID()]),
    ])
    const mappingClientA = new pg.Client({ connectionString:url }); const mappingClientB = new pg.Client({ connectionString:url })
    await Promise.all([mappingClientA.connect(),mappingClientB.connect()])
    try {
      await Promise.all([
        mappingClientA.query("SET ROLE service_role; SET statement_timeout='5s'"),
        mappingClientB.query("SET ROLE service_role; SET statement_timeout='5s'"),
      ])
      const [mappingA,mappingB] = await Promise.all([
        mappingClientA.query('SELECT public.set_question_revision_outcomes($1,$2,$3::jsonb,$4) AS result',[author,mappingDraftA.revisionId,JSON.stringify([{ outcomeId:outcome,weight:0.6,primary:true },{ outcomeId:outcome2,weight:0.4,primary:false }]),randomUUID()]),
        mappingClientB.query('SELECT public.set_question_revision_outcomes($1,$2,$3::jsonb,$4) AS result',[author,mappingDraftB.revisionId,JSON.stringify([{ outcomeId:outcome2,weight:0.4,primary:false },{ outcomeId:outcome,weight:0.6,primary:true }]),randomUUID()]),
      ])
      expect([mappingA.rows[0].result,mappingB.rows[0].result]).toEqual([
        expect.objectContaining({ outcomeCount:2, mappingChanged:true }),
        expect.objectContaining({ outcomeCount:2, mappingChanged:true }),
      ])
    } finally {
      await Promise.allSettled([mappingClientA.end(),mappingClientB.end()])
    }
    await err(() => rpc('public.create_governed_question($1,$2::jsonb,$3)', [author,JSON.stringify({ ...unmappedPayload, changeKind:'create' }),randomUUID()]), '22023')
    expect((await rpc('public.get_published_question_content_revision($1,$2)', [author,question])).revision.revisionId).toBe(draft.revisionId)
    const firstPage = await rpc('public.get_question_content_governance_queue($1,$2::text,$3,$4::text)',[author,null,1,'']); expect(firstPage.items).toHaveLength(1); expect(firstPage.nextCursor).toMatch(/\|[0-9a-f-]{36}$/); const secondPage = await rpc('public.get_question_content_governance_queue($1,$2::text,$3,$4::text)',[author,null,1,firstPage.nextCursor]); expect(secondPage.items).toHaveLength(1); expect(secondPage.items[0].revisionId).not.toBe(firstPage.items[0].revisionId)
    await err(() => rpc('public.get_question_content_governance_queue($1,$2::text,$3,$4::text)',[author,null,1,'not-a-cursor']), '22023')
    await err(() => rpc('public.get_question_content_revision($1,$2)', [author,randomUUID()]), 'P0002')
    const crossTargetRequest = randomUUID(); await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,published.revisionId,JSON.stringify(payload(1)),crossTargetRequest]); const secondQuestion = (await rpc('public.create_governed_question($1,$2::jsonb,$3)',[author,JSON.stringify({ ...payload(1), changeKind:'create' }),randomUUID()])).questionId; await err(() => rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,secondQuestion,null,JSON.stringify(payload(1)),crossTargetRequest]),'22023'); expect((await client.query('SELECT count(*)::int AS n FROM public.question_content_revisions WHERE question_id=$1',[secondQuestion])).rows[0].n).toBe(1)
  }, 15_000)
  it('requires AAL2 for the raw search projection while keeping public content redacted', async () => {
    const setJwt = async (aal) => client.query(
      "SELECT set_config('request.jwt.claim.sub',$1,false),set_config('request.jwt.claims',$2,false)",
      [author,JSON.stringify({ sub:author,role:'authenticated',aal })],
    )
    await setJwt('aal1')
    await client.query('SET ROLE authenticated')
    try {
      await err(() => client.query('SELECT content FROM public.search_questions(NULL::text,NULL::text,NULL::text,NULL::integer,NULL::boolean,true,0,20)'), '42501')
      const publicRows = await client.query('SELECT content FROM public.search_questions(NULL::text,NULL::text,NULL::text,NULL::integer,NULL::boolean,false,0,20)')
      expect(publicRows.rows.length).toBeGreaterThan(0)
      expect(publicRows.rows.every((row) => !('answer' in row.content) && !('solution' in row.content))).toBe(true)
    } finally {
      await client.query('RESET ROLE')
    }

    await setJwt('aal2')
    await client.query('SET ROLE authenticated')
    try {
      const adminRows = await client.query('SELECT content FROM public.search_questions(NULL::text,NULL::text,NULL::text,NULL::integer,NULL::boolean,true,0,20)')
      expect(adminRows.rows.some((row) => 'answer' in row.content)).toBe(true)
    } finally {
      await client.query('RESET ROLE')
      await client.query("SELECT set_config('request.jwt.claim.sub','',false),set_config('request.jwt.claims','',false)")
    }
  })
  it('does not reuse a governed write context in another transaction or backend', async () => {
    await client.query('UPDATE public.content_governance_runtime SET enforce_direct_mutation=true')
    await client.query('BEGIN')
    await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')", [question])
    await client.query('COMMIT')
    await err(() => client.query("UPDATE public.questions SET category='stale-context' WHERE id=$1", [question]), '42501')

    const otherClient = new pg.Client({ connectionString: url })
    await otherClient.connect()
    try {
      await err(() => otherClient.query("UPDATE public.questions SET category='cross-backend' WHERE id=$1", [question]), '42501')
    } finally {
      await otherClient.end()
    }
  })
  it('closes legacy student intake and projects governed appeal counts after cutover', async () => {
    await client.query('SET ROLE authenticated')
    try {
      await client.query("SELECT set_config('request.jwt.claim.sub',$1,false)", [learner])
      expect((await client.query('SELECT public.legacy_error_report_intake_enabled() AS enabled')).rows[0]).toEqual({ enabled:false })
      await err(() => client.query("INSERT INTO public.error_reports(id,user_id,question_id,report_type,description,status,created_at) VALUES($1,$2,$3,'unclear','Cutover sonrası','pending',clock_timestamp())",[randomUUID(),learner,question]), '42501')
    } finally {
      await client.query('RESET ROLE')
    }
    const counts=await rpc('public.get_question_quality_appeal_counts($1,$2)',[publisher,500])
    expect(counts).toEqual(expect.objectContaining({ capped:false, items:expect.arrayContaining([
      expect.objectContaining({ questionId:question, openCount:expect.any(Number), verifiedOpenCount:expect.any(Number) }),
    ]) }))
    await err(() => rpc('public.get_question_quality_appeal_counts($1,$2)',[learner,500]), '42501')
    await rpc('public.set_content_governance_enforcement($1,$2,$3)',[publisher,false,randomUUID()])
    await client.query('SET ROLE authenticated')
    try {
      await client.query("SELECT set_config('request.jwt.claim.sub',$1,false)", [learner])
      expect((await client.query('SELECT public.legacy_error_report_intake_enabled() AS enabled')).rows[0]).toEqual({ enabled:false })
    } finally {
      await client.query('RESET ROLE')
    }
    await rpc('public.set_content_governance_enforcement($1,$2,$3)',[publisher,true,randomUUID()])
  })
  it('snapshots verified attempts, binds only matching completion, and keeps correction an overlay', async () => {
    const published = (await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0].published_revision_id
    const attempt = randomUUID(); const session = randomUUID(); const answer = randomUUID()
    await client.query('INSERT INTO public.verified_attempts(id,user_id,game,question_ids) VALUES($1,$2,$3,$4)', [attempt,learner,'matematik',[question]])
    const privateSnapshot = await rpc('public.get_verified_attempt_question_snapshots($1,$2,$3)',[attempt,learner,true])
    expect(privateSnapshot).toEqual(expect.objectContaining({ items:[expect.objectContaining({ questionId:question, revisionId:published, correctOption:1, metadata:expect.objectContaining({ difficulty:2, basePoints:20 }) })] }))
    await err(() => rpc('public.get_verified_attempt_question_snapshots($1,$2,$3)',[attempt,author,true]), '42501')
    await client.query("INSERT INTO public.game_sessions(id,user_id,status,total_questions,correct_count,wrong_count,base_xp,bonus_xp,total_xp,completed_at) VALUES($1,$2,'completed',1,1,0,14,6,20,clock_timestamp())", [session,learner])
    await client.query('INSERT INTO public.session_answers(id,session_id,user_id,question_id,question_order,selected_option,is_correct,xp_earned) VALUES($1,$2,$3,$4,0,1,true,20)', [answer,session,learner,question])
    await client.query('UPDATE public.verified_attempts SET session_id=$1,completed_at=clock_timestamp() WHERE id=$2',[session,attempt])
    expect((await client.query('SELECT question_revision_id FROM public.session_answers WHERE id=$1',[answer])).rows[0].question_revision_id).toBe(published)
    await err(() => rpc('public.get_verified_attempt_question_snapshots($1,$2,$3)',[attempt,learner,true]), '22023')
    expect((await rpc('public.get_verified_attempt_question_snapshots($1,$2,$3)',[attempt,learner,false])).items).toHaveLength(1)
    const expiredAttempt = randomUUID()
    await client.query("INSERT INTO public.verified_attempts(id,user_id,game,question_ids,expires_at) VALUES($1,$2,'matematik',$3,clock_timestamp()-interval '1 second')", [expiredAttempt,learner,[question]])
    await err(() => rpc('public.get_verified_attempt_question_snapshots($1,$2,$3)',[expiredAttempt,learner,false]), '22023')
    const newer = (await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [author,question,published,JSON.stringify(payload(0)),randomUUID()])).revisionId
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer1,newer,1,'approved','ok',randomUUID()]); await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer2,newer,2,'approved','ok',randomUUID()]); await rpc('public.publish_question_content_revision($1,$2,$3)',[publisher,newer,randomUUID()])
    const legacySession = randomUUID(); await client.query("INSERT INTO public.game_sessions(id,user_id,status,total_questions,correct_count,wrong_count,base_xp,bonus_xp,total_xp,completed_at) VALUES($1,$2,'completed',1,1,0,0,0,0,clock_timestamp())",[legacySession,learner]); await client.query('INSERT INTO public.session_answers(id,session_id,user_id,question_id,question_order,selected_option,is_correct,xp_earned) VALUES($1,$2,$3,$4,0,1,true,0)',[randomUUID(),legacySession,learner,question])
    const incident = await rpc('public.create_question_error_incident($1,$2,$3,$4,$5,$6)',[publisher,question,published,newer,'wrong_key',randomUUID()])
    expect(incident).toEqual(expect.objectContaining({ eligibleCount:1, manualRequiredCount:1 }))
    const before = await client.query('SELECT is_correct FROM public.session_answers WHERE id=$1',[answer]); const applyRequest = randomUUID(); const applied = await rpc('public.apply_question_result_corrections($1,$2,$3)',[publisher,incident.incidentId,applyRequest]); expect(applied).toEqual(expect.objectContaining({ changedCount:1, manualRequiredCount:1 })); const replay = await rpc('public.apply_question_result_corrections($1,$2,$3)',[publisher,incident.incidentId,applyRequest]); expect(replay).toEqual(expect.objectContaining({ changedCount:1, replayed:true })); expect((await client.query('SELECT is_correct FROM public.session_answers WHERE id=$1',[answer])).rows).toEqual(before.rows); expect((await rpc('public.get_my_question_result_corrections($1)',[learner])).corrections).toHaveLength(1); expect((await client.query('SELECT count(*)::int AS n FROM public.question_result_corrections WHERE incident_id=$1',[incident.incidentId])).rows[0].n).toBe(1)
  })
  it('accepts canonical integer 360 XP completion and rolls back the old 251/109 split', async () => {
    const score = { total: 360, base: 252, bonus: 108 }
    const expectedPoints = [50,50,50,50,50,30,30,10]
    for (const [total, expectedBase] of [[90,63],[170,119],[180,126],[330,231],[340,238],[350,245],[360,252]]) {
      const row = (await client.query('SELECT floor($1::numeric * 7 / 10)::int AS base_xp, $1::int-floor($1::numeric * 7 / 10)::int AS bonus_xp', [total])).rows[0]
      expect(row).toEqual({ base_xp:expectedBase, bonus_xp:total - expectedBase })
    }
    const insertAttempt = async (attempt) => {
      await client.query('INSERT INTO public.verified_attempts(id,user_id,game,mode,question_ids) VALUES($1,$2,$3,$4,$5)', [attempt, learner, 'matematik', 'practice', parityQuestions])
    }
    const insertCompletion = async (session, points) => {
      await client.query("INSERT INTO public.game_sessions(id,user_id,status,total_questions,correct_count,wrong_count,base_xp,bonus_xp,total_xp,completed_at) VALUES($1,$2,'completed',8,8,0,$3,$4,$5,clock_timestamp())", [session, learner, points.base, points.bonus, points.total])
      for (const [position, questionId] of parityQuestions.entries()) {
        await client.query('INSERT INTO public.session_answers(id,session_id,user_id,question_id,question_order,selected_option,is_correct,xp_earned) VALUES($1,$2,$3,$4,$5,0,true,$6)', [randomUUID(), session, learner, questionId, position, expectedPoints[position] + (position >= 4 ? 10 : 0)])
      }
    }

    const attempt = randomUUID(); const session = randomUUID()
    await insertAttempt(attempt)
    const snapshot = await rpc('public.get_verified_attempt_question_snapshots($1,$2,$3)', [attempt, learner, true])
    expect(snapshot.items.map((item) => item.metadata.basePoints)).toEqual(expectedPoints)
    await insertCompletion(session, score)
    await client.query('UPDATE public.verified_attempts SET session_id=$1,completed_at=clock_timestamp() WHERE id=$2', [session, attempt])
    expect((await client.query('SELECT base_xp,bonus_xp,total_xp FROM public.game_sessions WHERE id=$1', [session])).rows[0]).toEqual({ base_xp:252, bonus_xp:108, total_xp:360 })
    expect((await client.query('SELECT count(*)::int AS n FROM public.session_answers WHERE session_id=$1 AND question_revision_id IS NOT NULL', [session])).rows[0].n).toBe(8)

    const rejectedAttempt = randomUUID(); const rejectedSession = randomUUID()
    await client.query('BEGIN')
    try {
      await insertAttempt(rejectedAttempt)
      await insertCompletion(rejectedSession, { total:360, base:251, bonus:109 })
      await err(() => client.query('UPDATE public.verified_attempts SET session_id=$1,completed_at=clock_timestamp() WHERE id=$2', [rejectedSession, rejectedAttempt]), '22023')
    } finally {
      await client.query('ROLLBACK')
    }
    expect((await client.query('SELECT count(*)::int AS n FROM public.verified_attempts WHERE id=$1', [rejectedAttempt])).rows[0].n).toBe(0)
    expect((await client.query('SELECT count(*)::int AS n FROM public.game_sessions WHERE id=$1', [rejectedSession])).rows[0].n).toBe(0)
    expect((await client.query('SELECT count(*)::int AS n FROM public.session_answers WHERE session_id=$1', [rejectedSession])).rows[0].n).toBe(0)
  })
  it('keeps appeals owner-scoped, SLA-idempotent, and new governance tables private', async () => {
    const appeal = await rpc('public.submit_question_appeal($1,$2,$3,$4,$5,$6)',[learner,question,null,'ambiguous','',randomUUID()]); expect(appeal.status).toBe('submitted'); const privateAppeals = await rpc('public.get_my_question_appeals($1)',[learner]); expect(privateAppeals.appeals[0]).toEqual(expect.objectContaining({ status:'submitted', publicMessage:'Your appeal was received.' })); expect(JSON.stringify(privateAppeals)).not.toMatch(/appealId|questionId|reason|internal/i)
    // 144: an appeal that did not come from a legacy error report is never paid through the legacy transition.
    const coinsBeforeNonLegacy = (await client.query('SELECT coins FROM public.profiles WHERE id=$1',[learner])).rows[0].coins
    expect(await rpc('public.finalize_legacy_question_appeal_transition($1,$2,$3)',[publisher,appeal.appealId,250])).toEqual({ legacy:false, awarded:false, replayed:false, coins:0, userId:null })
    expect((await client.query('SELECT coins FROM public.profiles WHERE id=$1',[learner])).rows[0].coins).toBe(coinsBeforeNonLegacy)
    const adminQueue = await rpc('public.get_question_appeal_queue($1,$2::text,$3,$4::text)',[publisher,'submitted',50,'']); expect(adminQueue.items[0]).toEqual(expect.objectContaining({ appealId:appeal.appealId, questionId:question, reasonCode:'ambiguous', status:'submitted', hasSessionEvidence:false })); expect(JSON.stringify(adminQueue)).not.toMatch(/userId|sessionAnswerId/)
    await err(() => rpc('public.get_question_appeal_queue($1,$2::text,$3,$4::text)',[learner,null,50,'']), '42501')
    expect((await rpc('public.resolve_question_appeal($1,$2,$3,$4,$5,$6)',[publisher,appeal.appealId,'acknowledged','İnceleme başladı.','Kanıtlar kontrol edilecek.',randomUUID()])).status).toBe('acknowledged')
    const concurrentLearner = randomUUID(); await client.query('INSERT INTO public.profiles(id) VALUES($1)',[concurrentLearner]); const concurrentAppealRequest = randomUUID(); const [firstAppeal,replayedAppeal] = await concurrentReplay('public.submit_question_appeal($1,$2,$3,$4,$5,$6)',[concurrentLearner,question,null,'wrong_key','Parallel retry.',concurrentAppealRequest]); expect(firstAppeal).toEqual(expect.objectContaining({ replayed:false })); expect(replayedAppeal).toEqual(expect.objectContaining({ appealId:firstAppeal.appealId, replayed:true })); expect((await client.query("SELECT count(*)::int AS n FROM public.question_appeals WHERE user_id=$1 AND question_id=$2 AND status IN ('submitted','acknowledged','investigating')",[concurrentLearner,question])).rows[0].n).toBe(1)
    expect((await rpc("public.sweep_question_appeal_sla(clock_timestamp()+interval '15 days')",[])).breached).toBe(3); expect((await rpc("public.sweep_question_appeal_sla(clock_timestamp()+interval '15 days')",[])).breached).toBe(0); expect((await client.query('SELECT count(*)::int AS n FROM public.question_appeal_events WHERE event_type=$1',['sla_breached'])).rows[0].n).toBe(3)
    expect((await client.query("SELECT has_table_privilege('service_role','public.question_appeals','INSERT') AS allowed,(SELECT relrowsecurity FROM pg_class WHERE oid='public.question_appeals'::regclass) AS rls")).rows[0]).toEqual({ allowed:false, rls:true })
  })
  it('binds v2 appeals to issued and completed attempt snapshots without exposing raw evidence ids', async () => {
    const issuedLearner = randomUUID(); const completedLearner = randomUUID(); const outsider = randomUUID()
    await client.query('INSERT INTO public.profiles SELECT unnest($1::uuid[])', [[issuedLearner,completedLearner,outsider]])

    const issuedAttempt = randomUUID()
    await client.query("INSERT INTO public.verified_attempts(id,user_id,game,question_ids) VALUES($1,$2,'matematik',$3)", [issuedAttempt,issuedLearner,[question]])
    await err(() => rpc('public.submit_question_appeal_v2($1,$2,$3,$4,$5,$6,$7)',[outsider,question,null,issuedAttempt,'ambiguous','Bana ait değil.',randomUUID()]), '42501')
    const issued = await rpc('public.submit_question_appeal_v2($1,$2,$3,$4,$5,$6,$7)',[issuedLearner,question,null,issuedAttempt,'ambiguous','Sunulan soru belirsiz.',randomUUID()])
    expect(issued).toEqual(expect.objectContaining({ status:'submitted', evidenceKind:'issued_attempt', replayed:false }))
    const alreadyOpen = await rpc('public.submit_question_appeal_v2($1,$2,$3,$4,$5,$6,$7)',[issuedLearner,question,null,issuedAttempt,'wrong_key','Aynı revizyon için ikinci istek.',randomUUID()])
    expect(alreadyOpen).toEqual(expect.objectContaining({ appealId:issued.appealId, alreadyReported:true, replayed:false }))

    const completedAttempt = randomUUID(); const completedSession = randomUUID(); const completedAnswer = randomUUID()
    await client.query("INSERT INTO public.verified_attempts(id,user_id,game,question_ids) VALUES($1,$2,'matematik',$3)", [completedAttempt,completedLearner,[question]])
    await client.query("INSERT INTO public.game_sessions(id,user_id,status,total_questions,correct_count,wrong_count,base_xp,bonus_xp,total_xp,completed_at) VALUES($1,$2,'completed',1,1,0,14,6,20,clock_timestamp())", [completedSession,completedLearner])
    await client.query('INSERT INTO public.session_answers(id,session_id,user_id,question_id,question_order,selected_option,is_correct,xp_earned) VALUES($1,$2,$3,$4,0,0,true,20)', [completedAnswer,completedSession,completedLearner,question])
    await client.query('UPDATE public.verified_attempts SET session_id=$1,completed_at=clock_timestamp() WHERE id=$2',[completedSession,completedAttempt])
    const boundRevision = (await client.query('SELECT question_revision_id FROM public.session_answers WHERE id=$1',[completedAnswer])).rows[0].question_revision_id
    const completed = await rpc('public.submit_question_appeal_v2($1,$2,$3,$4,$5,$6,$7)',[completedLearner,question,completedAnswer,null,'wrong_key','Cevap anahtarı uyuşmuyor.',randomUUID()])
    expect(completed).toEqual(expect.objectContaining({ status:'submitted', evidenceKind:'verified_session', replayed:false }))
    await err(() => rpc('public.submit_question_appeal_v2($1,$2,$3,$4,$5,$6,$7)',[completedLearner,question,completedAnswer,completedAttempt,'wrong_key','Çifte kanıt.',randomUUID()]), '22023')

    const queue = await rpc('public.get_question_appeal_queue_v2($1,$2::text,$3,$4::text)',[publisher,'submitted',100,''])
    expect(queue.items).toEqual(expect.arrayContaining([
      expect.objectContaining({ appealId:issued.appealId, revisionId:boundRevision, evidenceKind:'issued_attempt', hasVerifiedEvidence:true, hasSessionEvidence:false }),
      expect.objectContaining({ appealId:completed.appealId, revisionId:boundRevision, evidenceKind:'verified_session', hasVerifiedEvidence:true, hasSessionEvidence:true, selectedOption:0 }),
    ]))
    expect(JSON.stringify(queue)).not.toMatch(/attemptId|sessionAnswerId/)
    expect((await client.query("SELECT has_function_privilege('authenticated','public.submit_question_appeal_v2(uuid,uuid,uuid,uuid,text,text,uuid)','EXECUTE') AS authenticated_allowed,has_function_privilege('service_role','public.submit_question_appeal_v2(uuid,uuid,uuid,uuid,text,text,uuid)','EXECUTE') AS service_allowed")).rows[0]).toEqual({ authenticated_allowed:false, service_allowed:true })
  })
  it('materializes only verified revision snapshots and suppresses discrimination below n=30', async () => {
    const revision = (await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0].published_revision_id
    const windowStart = '2026-08-01T00:00:00.000Z'; const windowEnd = '2026-08-02T00:00:00.000Z'
    const seed = async (index, verified = true, priorDiagnostic = false) => {
      const sampleUser = randomUUID(); const session = randomUUID(); const attempt = randomUUID(); const answer = randomUUID(); const isCorrect = index % 2 === 0; const answeredAt = `2026-08-01T00:00:${String(index).padStart(2,'0')}.000Z`
      await client.query('INSERT INTO public.profiles(id) VALUES($1)', [sampleUser])
      if (priorDiagnostic) await client.query("INSERT INTO public.adaptive_diagnostic_answers(user_id,question_id,created_at) VALUES($1,$2,$3::timestamptz-interval '1 minute')", [sampleUser,question,answeredAt])
      await client.query("INSERT INTO public.game_sessions(id,user_id,status,total_questions,correct_count,wrong_count,base_xp,bonus_xp,total_xp,completed_at) VALUES($1,$2,'completed',10,$3,$4,0,0,0,$5::timestamptz)",[session,sampleUser,isCorrect?5:1,isCorrect?5:9,answeredAt])
      await client.query('INSERT INTO public.session_answers(id,session_id,user_id,question_id,question_order,selected_option,is_correct,xp_earned,answered_at,question_revision_id) VALUES($1,$2,$3,$4,0,$5,$6,$7,$8::timestamptz,$9)',[answer,session,sampleUser,question,isCorrect?0:1,isCorrect,isCorrect?20:0,answeredAt,revision])
      if (verified) await client.query("INSERT INTO public.verified_attempts(id,user_id,game,question_ids,duration_sec,started_at,expires_at,completed_at,session_id) VALUES($1,$2,'matematik',$3,60,$4::timestamptz,$4::timestamptz+interval '1 hour',$4::timestamptz,$5)",[attempt,sampleUser,[question],answeredAt,session])
    }
    await seed(59,false)
    for (let index=0; index<29; index+=1) await seed(index)
    const below = await rpc('public.materialize_question_revision_psychometrics($1,$2,$3::timestamptz,$4::timestamptz,$5)',[publisher,revision,windowStart,windowEnd,randomUUID()]); expect(below).toEqual(expect.objectContaining({ sampleN:29, discrimination:null }))
    await seed(29)
    const threshold = await rpc('public.materialize_question_revision_psychometrics($1,$2,$3::timestamptz,$4::timestamptz,$5)',[publisher,revision,windowStart,windowEnd,randomUUID()]); expect(threshold.sampleN).toBe(30); expect(threshold.discrimination).toBeGreaterThan(0.9)
    await seed(30,true,true)
    const diagnosticExcluded = await rpc('public.materialize_question_revision_psychometrics($1,$2,$3::timestamptz,$4::timestamptz,$5)',[publisher,revision,windowStart,windowEnd,randomUUID()]); expect(diagnosticExcluded).toEqual(expect.objectContaining({ sampleN:30, medianResponseTimeSec:null, fastResponseRate:null, eligibilityPolicy:'verified_first_question_exposure_no_hint_no_timing_normalized_rest_v3' }))
    const detail = await rpc('public.get_question_content_revision($1,$2)',[publisher,revision])
    expect(detail.revision.psychometrics[0]).toEqual(expect.objectContaining({ sampleN:30, correctN:15 }))
    expect(detail.revision.optionStatistics).toHaveLength(4)
    expect(detail.revision.optionStatistics.reduce((sum, option) => sum + option.selectedN, 0)).toBe(30)
    expect(detail.revision.optionStatistics.filter((option) => option.correctOption)).toHaveLength(1)
    expect(detail.revision.appealSignals.openCount).toBeGreaterThanOrEqual(2)
    expect(detail.revision.appealSignals.verifiedOpenCount).toBeGreaterThanOrEqual(2)
    expect(detail.revision.appealSignals.byReason).toEqual(expect.objectContaining({ ambiguous:expect.any(Number), wrong_key:expect.any(Number) }))
    expect(JSON.stringify(detail)).not.toMatch(/userId|attemptId|sessionAnswerId|selectedOption/)
    await err(() => rpc('public.materialize_question_revision_psychometrics($1,$2,$3::timestamptz,$4::timestamptz,$5)',[learner,revision,windowStart,windowEnd,randomUUID()]), '42501')
  })
  it('locks independent answers server-side and recomputes weighted consensus from private evidence', async () => {
    const revision = (await client.query(`SELECT r.id,r.content_sha256,r.game FROM public.questions q JOIN public.question_content_revisions r ON r.id=q.published_revision_id WHERE q.id=$1`,[question])).rows[0]
    const qualityCase = (await client.query('INSERT INTO public.question_quality_cases(question_id,revision_id,content_sha256) VALUES($1,$2,$3) RETURNING id',[question,revision.id,revision.content_sha256])).rows[0].id
    const voters = Array.from({ length: 6 }, () => randomUUID())
    await client.query('INSERT INTO public.profiles SELECT unnest($1::uuid[])',[voters])
    for (const voter of voters) {
      await client.query(`INSERT INTO public.question_quality_worker_profiles(user_id,domain,resolved_total,flawed_controls,flawed_controls_correct,clean_controls,clean_controls_correct,correction_checks,correction_checks_correct,trust_state) VALUES($1,$2,40,20,20,20,20,20,20,'trusted')`,[voter,revision.game])
    }

    const assign = async (voter,index) => rpc('public.get_next_question_quality_mission($1,$2,$3)',[voter,index.toString(16).padStart(64,'0'),randomUUID()])
    const invalidMission = (await assign(voters[5],6)).mission
    expect(invalidMission.content).not.toHaveProperty('answer')
    expect(invalidMission.content).not.toHaveProperty('solution')
    expect(JSON.stringify(invalidMission)).not.toMatch(/controlId|correctOption|expectedVerdict/)
    await err(() => rpc('public.lock_question_quality_mission_answer($1,$2,$3::integer,$4)',[voters[5],invalidMission.missionId,4,randomUUID()]),'22023')

    let firstClaim
    for (let index=0; index<5; index+=1) {
      const assigned = (await assign(voters[index],index+1)).mission
      const lockRequest = randomUUID()
      const locked = await rpc('public.lock_question_quality_mission_answer($1,$2,$3::integer,$4)',[voters[index],assigned.missionId,1,lockRequest])
      expect(locked).toEqual(expect.objectContaining({ status:'answer_locked',replayed:false }))
      expect(await rpc('public.lock_question_quality_mission_answer($1,$2,$3::integer,$4)',[voters[index],assigned.missionId,1,lockRequest])).toEqual(expect.objectContaining({ replayed:true }))
      await err(() => rpc('public.lock_question_quality_mission_answer($1,$2,$3::integer,$4)',[voters[index],assigned.missionId,2,randomUUID()]),'P0003')
      const submitted = await rpc('public.submit_assigned_question_quality_mission($1,$2,$3::integer,$4,$5,$6::integer,$7,$8,$9::integer,$10)',[
        voters[index],assigned.missionId,1,'flawed','wrong_key',1,null,'Bağımsız çözüm cevap anahtarının hatalı olduğunu gösteriyor.',95,randomUUID(),
      ])
      expect(submitted).toEqual(expect.objectContaining({ status:'submitted',rewardEligible:false }))
      if (index===0) firstClaim=submitted.claimId
      await err(() => rpc('public.submit_assigned_question_quality_mission($1,$2,$3::integer,$4,$5,$6::integer,$7,$8,$9::integer,$10)',[
        voters[index],assigned.missionId,1,'clean',null,null,null,'',60,randomUUID(),
      ]),'P0003')
    }

    expect((await client.query('SELECT solved_answer_index,proposed_answer_index,revision_id FROM public.question_quality_claims WHERE id=$1',[firstClaim])).rows[0]).toEqual({ solved_answer_index:1,proposed_answer_index:1,revision_id:revision.id })
    await err(() => client.query('UPDATE public.question_quality_claims SET solved_answer_index=2 WHERE id=$1',[firstClaim]),'42501')
    await err(() => client.query('UPDATE public.question_quality_missions SET locked_answer_index=2 WHERE id=(SELECT mission_id FROM public.question_quality_claims WHERE id=$1)',[firstClaim]),'42501')

    const consensus = (await client.query('SELECT public.compute_question_quality_consensus($1) AS result',[qualityCase])).rows[0].result
    expect(consensus).toEqual(expect.objectContaining({
      decision:'quarantine',independentUserCount:5,independentClusterCount:5,trustedAgreementCount:5,
      leadingReasonCode:'wrong_key',inputsSha256:expect.stringMatching(/^[0-9a-f]{64}$/),
      policyVersion:'community-quality@2',ungatedDecision:'quarantine',modelGate:null,
    }))
    const quarantine = await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,qualityCase,'community-quality@1',randomUUID()])
    // A not-yet-redeployed worker still sends @1; the server records the rule it applied.
    expect(quarantine).toEqual(expect.objectContaining({ state:'quarantined',policyVersion:'community-quality@2',replayed:false }))
    expect((await client.query('SELECT DISTINCT policy_version FROM public.question_quality_consensus_decisions WHERE case_id=$1',[qualityCase])).rows).toEqual([{ policy_version:'community-quality@2' }])
    expect((await client.query('SELECT is_active FROM public.questions WHERE id=$1',[question])).rows[0].is_active).toBe(false)
    expect((await client.query('SELECT count(*)::int AS n FROM public.question_quality_consensus_queue WHERE case_id=$1',[qualityCase])).rows[0].n).toBe(0)

    await rpc('public.record_question_quality_external_proof($1,$2,$3,$4,$5::jsonb,$6)',[publisher,qualityCase,'deterministic','supports_flaw',JSON.stringify({ rule:'independent arithmetic proof',version:1 }),randomUUID()])
    const confirmRequest = randomUUID()
    const confirmed = await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,qualityCase,'community-quality@2',confirmRequest])
    expect(confirmed).toEqual(expect.objectContaining({ state:'confirmed',replayed:false }))
    expect(await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,qualityCase,'community-quality@2',confirmRequest])).toEqual(expect.objectContaining({ state:'confirmed',replayed:true }))
    expect((await client.query("SELECT count(*)::int AS n,sum(amount)::int AS total FROM public.reward_ledger WHERE source_type='question_quality_claim' AND metadata->>'caseId'=$1",[qualityCase])).rows[0]).toEqual({ n:6,total:240 })
    expect((await client.query('SELECT coins FROM public.profiles WHERE id=$1',[voters[0]])).rows[0].coins).toBe(200)

    const controlRevision = (await client.query('SELECT id,content_sha256 FROM public.question_content_revisions WHERE question_id=$1 AND id<>$2 ORDER BY revision_no LIMIT 1',[question,revision.id])).rows[0]
    const controlUser = randomUUID(); await client.query('INSERT INTO public.profiles(id) VALUES($1)',[controlUser])
    await client.query(`INSERT INTO public.question_quality_controls(revision_id,question_id,content_sha256,expected_verdict,expected_answer_index,proof_kind,proof_evidence,created_by) VALUES($1,$2,$3,'clean',1,'deterministic',$4::jsonb,$5)`,[controlRevision.id,question,controlRevision.content_sha256,JSON.stringify({ rule:'known clean control' }),publisher])
    const controlMission = (await assign(controlUser,15)).mission
    expect(JSON.stringify(controlMission)).not.toMatch(/controlId|expectedVerdict|expectedAnswer/)
    await rpc('public.lock_question_quality_mission_answer($1,$2,$3::integer,$4)',[controlUser,controlMission.missionId,1,randomUUID()])
    await rpc('public.submit_assigned_question_quality_mission($1,$2,$3::integer,$4,$5,$6::integer,$7,$8,$9::integer,$10)',[controlUser,controlMission.missionId,1,'clean',null,null,null,'',80,randomUUID()])
    expect((await client.query('SELECT clean_controls,clean_controls_correct,trust_state FROM public.question_quality_worker_profiles WHERE user_id=$1',[controlUser])).rows[0]).toEqual({ clean_controls:1,clean_controls_correct:1,trust_state:'new' })
    expect((await client.query("SELECT has_table_privilege('authenticated','public.question_quality_claims','SELECT') AS claims_read,has_table_privilege('service_role','public.question_quality_consensus_queue','SELECT') AS queue_read,has_function_privilege('service_role','public.claim_question_quality_consensus_job(uuid)','EXECUTE') AS queue_rpc")).rows[0]).toEqual({ claims_read:false,queue_read:false,queue_rpc:true })
  }, 15_000)
  it('routes a fresh outcome candidate through the real 164 review and publish chain', async () => {
    const draftPayload={
      content:{ question:'Aday sorusu güncellendi.',options:['A','B'],answer:0,solution:'A seçeneği.' },
      metadata:{ game:'matematik',category:'Aday',difficulty:2 },
      outcomes:[],
      source:{ kind:'original',title:'Aday fixture',licenseCode:'INTERNAL' },
      changeKind:'edit',summary:'Kazanım adayı için yönetişimli revizyon',
    }
    const draft=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[
      author,candidateQuestion,candidateLegacyRevision,JSON.stringify(draftPayload),randomUUID(),
    ])
    expect(draft).toEqual(expect.objectContaining({ status:'draft',mappingRequired:true }))
    expect((await rpc('public.enqueue_question_outcome_mapping_candidates($1,$2)',[author,randomUUID()])))
      .toEqual(expect.objectContaining({ inserted:1,pendingExact:1,replayed:false }))
    const candidate=(await client.query(
      "SELECT id FROM public.question_outcome_mapping_candidates WHERE question_id=$1 AND status='pending'",
      [candidateQuestion],
    )).rows[0]
    expect(candidate?.id).toMatch(/[0-9a-f-]{36}/)
    await err(() => userRpc(reviewer1,'aal1',
      'public.transfer_question_outcome_mapping_candidate($1,$2,$3,$4,$5)',[
        reviewer1,candidate.id,draft.revisionId,'Kapsam eşleşmesi insan tarafından doğrulandı.',randomUUID(),
      ]), '42501')
    const transferRequest=randomUUID()
    expect(await userRpc(reviewer1,'aal2',
      'public.transfer_question_outcome_mapping_candidate($1,$2,$3,$4,$5)',[
        reviewer1,candidate.id,draft.revisionId,'Kapsam eşleşmesi insan tarafından doğrulandı.',transferRequest,
      ])).toEqual(expect.objectContaining({ status:'transferred',replayed:false }))
    expect((await client.query(
      `SELECT revision.outcomes_prepared_by,mapping.outcome_id
       FROM public.question_content_revisions revision
       JOIN public.question_revision_outcomes mapping ON mapping.revision_id=revision.id
       WHERE revision.id=$1`,[draft.revisionId],
    )).rows[0]).toEqual({ outcomes_prepared_by:reviewer1,outcome_id:candidateOutcome })
    expect((await client.query(
      'SELECT count(*)::integer AS count FROM public.question_outcomes WHERE question_id=$1',
      [candidateQuestion],
    )).rows[0].count).toBe(0)
    await err(() => rpc(
      'public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',
      [reviewer1,draft.revisionId,1,'approved','Kendi outcome kanıtını inceleyemez.',randomUUID()],
    ), '22023')

    for (const [slug,permission,user] of [
      ['candidate-review-stage1','content.review.stage1',reviewer2],
      ['candidate-review-stage2','content.review.stage2',publisher],
    ]) {
      const role=randomUUID()
      await client.query('INSERT INTO public.roles(id,slug,name,is_system) VALUES($1,$2,$2,true)',[role,slug])
      await client.query('INSERT INTO public.role_permissions(role_id,permission) VALUES($1,$2)',[role,permission])
      await client.query('INSERT INTO public.user_roles(user_id,role_id) VALUES($1,$2)',[user,role])
    }
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[
      reviewer2,draft.revisionId,1,'approved','Bağımsız akademik ilk inceleme.',randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[
      publisher,draft.revisionId,2,'approved','Bağımsız akademik ikinci inceleme.',randomUUID(),
    ])
    expect((await client.query(
      'SELECT count(*)::integer AS count FROM public.question_outcomes WHERE question_id=$1',
      [candidateQuestion],
    )).rows[0].count).toBe(0)
    await rpc('public.publish_question_content_revision($1,$2,$3)',[publisher,draft.revisionId,randomUUID()])
    expect((await client.query(
      `SELECT mapping.outcome_id,candidate.status
       FROM public.question_outcomes mapping
       JOIN public.question_outcome_mapping_candidates candidate ON candidate.question_id=mapping.question_id
       WHERE mapping.question_id=$1`,[candidateQuestion],
    )).rows[0]).toEqual({ outcome_id:candidateOutcome,status:'transferred' })
  })
  it('keeps Wordquest storage NULL through YDT governance, candidate repair, and fail-closed publish', async () => {
    const releasedScope = await rpc('public.resolve_released_curriculum_scope($1,$2)', ['wordquest','YDT'])
    for (const id of [ydtQuestion, ydtLegacyNullQuestion]) {
      await client.query('BEGIN')
      try {
        const questionRow = (await client.query('SELECT * FROM public.questions WHERE id=$1', [id])).rows[0]
        const detail = await rpc('public.get_question_content_revision($1,$2)', [author,questionRow.published_revision_id])
        const fallbackOutcomes = (await client.query('SELECT * FROM public.question_outcomes WHERE question_id=$1',[id])).rows
        const current = currentFromRevisionDetail({ question:questionRow,detail,fallbackOutcomes,releasedScope })
        const built = buildRevisionPayload({ current, proposal:{ ref:'YDT-PREPARER',changeKind:'edit',
          finding:{ severity:'P2',code:'SCOPE',summary:'Preserve registered display scope' },patch:{ solution:'Verified YDT scope.' } } })
        expect(built.errors).toEqual([])
        expect(built.payload.metadata.examRef).toBe('YDT')
        expect(built.payload.outcomes).toHaveLength(1)
        const draft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',
          [author,id,questionRow.published_revision_id,JSON.stringify(built.payload),randomUUID()])
        expect(draft).toEqual(expect.objectContaining({ status:'draft',mappingRequired:false }))
        expect((await client.query('SELECT exam_ref FROM public.questions WHERE id=$1',[id])).rows[0].exam_ref).toBeNull()
      } finally { await client.query('ROLLBACK') }
    }
    expect((await client.query(`SELECT question.exam_ref,revision.exam_ref AS revision_exam_ref
      FROM public.questions question
      JOIN public.question_content_revisions revision ON revision.id=question.published_revision_id
      WHERE question.id=$1`, [ydtQuestion])).rows[0]).toEqual({ exam_ref:null, revision_exam_ref:'YDT' })
    expect((await client.query(`SELECT question.exam_ref,revision.exam_ref AS revision_exam_ref
      FROM public.questions question
      JOIN public.question_content_revisions revision ON revision.id=question.published_revision_id
      WHERE question.id=$1`, [ydtLegacyNullQuestion])).rows[0]).toEqual({ exam_ref:null, revision_exam_ref:null })
    expect((await client.query(`SELECT count(*)::integer AS count
      FROM public.content_governance_write_context
      WHERE question_id=ANY($1::uuid[])`, [[ydtQuestion,ydtLegacyNullQuestion]])).rows[0]).toEqual({ count:0 })

    const directDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [
      author,ydtQuestion,ydtLegacyRevision,JSON.stringify(ydtPayload()),randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer1,directDraft.revisionId,1,'approved','YDT scope stage one.',randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer2,directDraft.revisionId,2,'approved','YDT scope stage two.',randomUUID(),
    ])
    await rpc('public.publish_question_content_revision($1,$2,$3)', [
      publisher,directDraft.revisionId,randomUUID(),
    ])
    expect((await client.query(`SELECT question.exam_ref,question.published_revision_id,
      revision.exam_ref AS revision_exam_ref,revision.status
      FROM public.questions question
      JOIN public.question_content_revisions revision ON revision.id=question.published_revision_id
      WHERE question.id=$1`, [ydtQuestion])).rows[0]).toEqual({
      exam_ref:null,published_revision_id:directDraft.revisionId,revision_exam_ref:'YDT',status:'published',
    })
    expect((await client.query(
      'SELECT public.question_active_outcome_mapping_valid($1) AS valid', [ydtQuestion],
    )).rows[0]).toEqual({ valid:true })

    await err(() => client.query(
      'DELETE FROM public.question_outcomes WHERE question_id=$1', [ydtLegacyNullQuestion],
    ), '22023')
    await client.query('BEGIN')
    try {
      await client.query('DELETE FROM public.question_outcomes WHERE question_id=$1', [ydtLegacyNullQuestion])
      const repairDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [
        author,ydtLegacyNullQuestion,ydtLegacyNullRevision,
        JSON.stringify(ydtPayload({ outcomes:[],summary:'Repair legacy NULL revision through YDT candidate' })),
        randomUUID(),
      ])
      expect(repairDraft).toEqual(expect.objectContaining({ mappingRequired:true,status:'draft' }))
      await rpc('public.enqueue_question_outcome_mapping_candidates($1,$2)', [author,randomUUID()])
      const candidate = (await client.query(`SELECT id,scope_exam_ref,candidate_kind,
        proposed_outcome_id,base_revision_id
        FROM public.question_outcome_mapping_candidates
        WHERE question_id=$1 AND status='pending'`, [ydtLegacyNullQuestion])).rows[0]
      expect(candidate).toEqual(expect.objectContaining({
        scope_exam_ref:'YDT',candidate_kind:'exact_scope',proposed_outcome_id:ydtOutcome,
        base_revision_id:ydtLegacyNullRevision,
      }))
      await userRpc(reviewer1,'aal2',
        'public.transfer_question_outcome_mapping_candidate($1,$2,$3,$4,$5)', [
          reviewer1,candidate.id,repairDraft.revisionId,
          'Legacy NULL revision YDT kapsamına insan incelemesiyle taşındı.',randomUUID(),
        ])
      await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
        reviewer2,repairDraft.revisionId,1,'approved','Legacy YDT repair stage one.',randomUUID(),
      ])
      await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
        publisher,repairDraft.revisionId,2,'approved','Legacy YDT repair stage two.',randomUUID(),
      ])
      await rpc('public.publish_question_content_revision($1,$2,$3)', [
        publisher,repairDraft.revisionId,randomUUID(),
      ])
      await client.query('COMMIT')
    } catch (error) {
      await client.query('ROLLBACK')
      throw error
    }

    const coverage = await rpc('public.get_question_outcome_coverage($1)', [author])
    expect(coverage.byScope).toEqual(expect.arrayContaining([
      expect.objectContaining({
        game:'wordquest',category:'vocabulary',examRef:'YDT',total:2,
        questionMappedInScope:2,publishedRevisionMappedInScope:2,
      }),
    ]))
    expect((await client.query(`SELECT count(*)::integer AS count
      FROM public.question_outcome_mapping_candidate_snapshot()
      WHERE question_id=ANY($1::uuid[])`, [[ydtQuestion,ydtLegacyNullQuestion]])).rows[0]).toEqual({ count:0 })
    expect((await client.query(
      "SELECT public.curriculum_scope_integrity('wordquest','YDT','ba-ydt-eng-v1') AS result",
    )).rows[0].result).toEqual(expect.objectContaining({
      total:2,mapped:2,unmapped:0,scopeMismatch:0,nodeOrphan:0,
      outcomeOrphan:0,primaryMismatch:0,emptyOutcome:0,
    }))

    const beforeWrongPublish = (await client.query(`SELECT published_revision_id,content,exam_ref
      FROM public.questions WHERE id=$1`, [ydtQuestion])).rows[0]
    const wrongDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [
      author,ydtQuestion,directDraft.revisionId,
      JSON.stringify(ydtPayload({
        examRef:'TYT',outcomes:[{ outcomeId:ydtWrongOutcome,weight:1,primary:true }],
        summary:'Wrong TYT scope must roll back at publish',
      })),randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer1,wrongDraft.revisionId,1,'approved','Wrong-scope fixture stage one.',randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer2,wrongDraft.revisionId,2,'approved','Wrong-scope fixture stage two.',randomUUID(),
    ])
    let publishError
    try {
      await rpc('public.publish_question_content_revision($1,$2,$3)', [
        publisher,wrongDraft.revisionId,randomUUID(),
      ])
    } catch (error) {
      publishError = error
    }
    expect({ code:publishError?.code,message:publishError?.message }).toEqual({
      code:'22023',message:'question outcome is outside the active split curriculum scope',
    })
    expect((await client.query(`SELECT published_revision_id,content,exam_ref
      FROM public.questions WHERE id=$1`, [ydtQuestion])).rows[0]).toEqual(beforeWrongPublish)
    expect((await client.query(`SELECT outcome_id FROM public.question_outcomes
      WHERE question_id=$1`, [ydtQuestion])).rows).toEqual([{ outcome_id:ydtOutcome }])

    const retiredDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [
      author,ydtQuestion,directDraft.revisionId,
      JSON.stringify(ydtPayload({ summary:'Retired split scope must block a valid YDT publish' })),
      randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer1,retiredDraft.revisionId,1,'approved','Retired-scope fixture stage one.',randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer2,retiredDraft.revisionId,2,'approved','Retired-scope fixture stage two.',randomUUID(),
    ])
    expect((await client.query(
      'SELECT public.question_revision_outcomes_valid($1) AS valid', [retiredDraft.revisionId],
    )).rows[0]).toEqual({ valid:true })
    let retiredPublishError
    await client.query('BEGIN')
    try {
      await client.query(`UPDATE public.curriculum_scope_releases SET release_status='retired'
        WHERE game='wordquest' AND display_exam_ref='YDT'`)
      await client.query('SELECT public.publish_question_content_revision($1,$2,$3)', [
        publisher,retiredDraft.revisionId,randomUUID(),
      ])
    } catch (error) {
      retiredPublishError = error
    } finally {
      await client.query('ROLLBACK')
    }
    expect({ code:retiredPublishError?.code,message:retiredPublishError?.message }).toEqual({
      code:'22023',message:'question outcome is outside the active split curriculum scope',
    })
    expect((await client.query(`SELECT release_status FROM public.curriculum_scope_releases
      WHERE game='wordquest' AND display_exam_ref='YDT'`)).rows[0]).toEqual({ release_status:'released' })
    expect((await client.query(`SELECT published_revision_id,content,exam_ref
      FROM public.questions WHERE id=$1`, [ydtQuestion])).rows[0]).toEqual(beforeWrongPublish)

    await client.query('BEGIN')
    try {
      for (const examRef of ['YDT','TYT','   ']) {
        const newQuestion = randomUUID()
        await client.query("SELECT public.content_governance_authorize_question_write($1,'create')", [newQuestion])
        await client.query(`INSERT INTO public.questions(
          id,game,category,difficulty,exam_ref,content,is_active
        ) VALUES($1,'wordquest','vocabulary',2,$2,$3,false)`, [
          newQuestion,examRef,{ question:'canonical',options:['A','B'],answer:0 },
        ])
        await client.query('SELECT public.content_governance_clear_question_write($1)', [newQuestion])
        expect((await client.query(
          'SELECT exam_ref FROM public.questions WHERE id=$1', [newQuestion],
        )).rows[0]).toEqual({ exam_ref:null })
      }
    } finally {
      await client.query('ROLLBACK')
    }
    expect((await client.query(`SELECT
      has_function_privilege('authenticated','public.resolve_question_curriculum_validation_scope(text,text)','EXECUTE') AS authenticated_resolver,
      has_function_privilege('service_role','public.resolve_question_curriculum_validation_scope(text,text)','EXECUTE') AS service_resolver,
      has_function_privilege('authenticated','public.question_outcome_scope_valid(uuid,uuid)','EXECUTE') AS authenticated_scope,
      has_function_privilege('service_role','public.question_outcome_scope_valid(uuid,uuid)','EXECUTE') AS service_scope`)).rows[0]).toEqual({
      authenticated_resolver:false,service_resolver:false,authenticated_scope:false,service_scope:false,
    })
  })
  it('guards old publish bodies that cross the migration commit', async () => {
    const wrongBase = (await client.query(
      'SELECT published_revision_id FROM public.questions WHERE id=$1', [ydtQuestion],
    )).rows[0].published_revision_id
    const wrongDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [
      author,ydtQuestion,wrongBase,
      JSON.stringify(ydtPayload({
        examRef:'TYT',outcomes:[{ outcomeId:ydtWrongOutcome,weight:1,primary:true }],
        summary:'Self-contained pre-cutover wrong-scope fixture',
      })),randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer1,wrongDraft.revisionId,1,'approved','Pre-cutover wrong stage one.',randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer2,wrongDraft.revisionId,2,'approved','Pre-cutover wrong stage two.',randomUUID(),
    ])
    const wrongRevision = wrongDraft.revisionId

    const validBase = (await client.query(
      'SELECT published_revision_id FROM public.questions WHERE id=$1', [ydtLegacyNullQuestion],
    )).rows[0].published_revision_id
    const validDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)', [
      author,ydtLegacyNullQuestion,validBase,
      JSON.stringify(ydtPayload({ summary:'Valid pre-cutover publish must remain compatible' })),
      randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer1,validDraft.revisionId,1,'approved','Pre-cutover valid stage one.',randomUUID(),
    ])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)', [
      reviewer2,validDraft.revisionId,2,'approved','Pre-cutover valid stage two.',randomUUID(),
    ])

    const beforeWrongQuestion = (await client.query(`SELECT published_revision_id,content,exam_ref
      FROM public.questions WHERE id=$1`, [ydtQuestion])).rows[0]
    const beforeWrongMappings = (await client.query(`SELECT outcome_id,weight,is_primary,mapping_source
      FROM public.question_outcomes WHERE question_id=$1 ORDER BY outcome_id`, [ydtQuestion])).rows

    // Recreate the pre-187 publish body and remove only the new DB-boundary
    // triggers. The migration client below installs 187 while both calls are
    // already executing that old function body.
    await client.query(`
      DROP TRIGGER IF EXISTS trg_question_outcomes_split_scope_row_guard ON public.question_outcomes;
      DROP TRIGGER IF EXISTS trg_question_outcomes_split_scope_integrity ON public.question_outcomes;
      DROP TRIGGER IF EXISTS trg_questions_split_scope_integrity ON public.questions;
    `)
    await client.query(outcomeScopeMigration)
    expect((await client.query(`SELECT pg_get_functiondef(
      'public.publish_question_content_revision(uuid,uuid,uuid)'::regprocedure
    ) AS definition`)).rows[0].definition).not.toContain('active split curriculum scope')

    const blocker = new pg.Client({ connectionString:url })
    const wrongPublisher = new pg.Client({ connectionString:url })
    const validPublisher = new pg.Client({ connectionString:url })
    const migrator = new pg.Client({ connectionString:url })
    let blockerOpen = false
    let wrongPending
    let validPending
    await Promise.all([blocker.connect(),wrongPublisher.connect(),validPublisher.connect(),migrator.connect()])
    try {
      await blocker.query('BEGIN')
      blockerOpen = true
      for (const questionId of [ydtQuestion,ydtLegacyNullQuestion].sort()) {
        await blocker.query(`SELECT pg_advisory_xact_lock(
          hashtextextended('content-publish:'||$1::text,0)
        )`, [questionId])
      }
      for (const publisherClient of [wrongPublisher,validPublisher]) {
        await publisherClient.query("SELECT set_config('request.jwt.claims',$1,false)", [JSON.stringify({ role:'service_role' })])
        await publisherClient.query("SET ROLE service_role; SET statement_timeout='45s'")
      }
      const wrongPid = (await wrongPublisher.query('SELECT pg_backend_pid() AS pid')).rows[0].pid
      const validPid = (await validPublisher.query('SELECT pg_backend_pid() AS pid')).rows[0].pid
      const wrongRequest = randomUUID()
      const validRequest = randomUUID()
      wrongPending = wrongPublisher.query(
        'SELECT public.publish_question_content_revision($1,$2,$3) AS result',
        [publisher,wrongRevision,wrongRequest],
      ).then((result) => ({ result }), (error) => ({ error }))
      validPending = validPublisher.query(
        'SELECT public.publish_question_content_revision($1,$2,$3) AS result',
        [publisher,validDraft.revisionId,validRequest],
      ).then((result) => ({ result }), (error) => ({ error }))

      let blocked = false
      for (let attempt=0; attempt<120; attempt+=1) {
        const waits = (await client.query(`SELECT pid,wait_event_type,
          cardinality(pg_blocking_pids(pid))::integer AS blocker_count
          FROM pg_stat_activity WHERE pid=ANY($1::integer[])`, [[wrongPid,validPid]])).rows
        if (waits.length===2 && waits.every((row) => row.wait_event_type==='Lock' && row.blocker_count>0)) {
          blocked = true
          break
        }
        await new Promise((resolve) => setTimeout(resolve,25))
      }
      expect(blocked).toBe(true)

      await migrator.query(ydtEnglishReleaseMigration)
      expect((await client.query(`SELECT tgname,tgdeferrable,tginitdeferred
        FROM pg_trigger
        WHERE tgrelid IN ('public.questions'::regclass,'public.question_outcomes'::regclass)
          AND tgname IN (
            'trg_question_outcomes_split_scope_row_guard',
            'trg_question_outcomes_split_scope_integrity',
            'trg_questions_split_scope_integrity'
          ) ORDER BY tgname`)).rows).toEqual([
        { tgname:'trg_question_outcomes_split_scope_integrity',tgdeferrable:true,tginitdeferred:true },
        { tgname:'trg_question_outcomes_split_scope_row_guard',tgdeferrable:false,tginitdeferred:false },
        { tgname:'trg_questions_split_scope_integrity',tgdeferrable:true,tginitdeferred:true },
      ])

      await blocker.query('COMMIT')
      blockerOpen = false
      const [wrongResult,validResult] = await Promise.all([wrongPending,validPending])
      expect({ code:wrongResult.error?.code,message:wrongResult.error?.message }).toEqual({
        code:'22023',message:'question outcome is outside the active split curriculum scope',
      })
      expect(validResult.error).toBeUndefined()
      expect(validResult.result?.rows[0].result).toEqual(expect.objectContaining({
        questionId:ydtLegacyNullQuestion,revisionId:validDraft.revisionId,status:'published',
      }))
      expect((await client.query(`SELECT published_revision_id,content,exam_ref
        FROM public.questions WHERE id=$1`, [ydtQuestion])).rows[0]).toEqual(beforeWrongQuestion)
      expect((await client.query(`SELECT outcome_id,weight,is_primary,mapping_source
        FROM public.question_outcomes WHERE question_id=$1 ORDER BY outcome_id`, [ydtQuestion])).rows).toEqual(beforeWrongMappings)
      expect((await client.query(
        'SELECT status FROM public.question_content_revisions WHERE id=$1', [wrongRevision],
      )).rows[0]).toEqual({ status:'stage2_approved' })
      expect((await client.query(`SELECT count(*)::integer AS count
        FROM public.content_governance_requests
        WHERE request_id=$1`, [wrongRequest])).rows[0]).toEqual({ count:0 })
      expect((await client.query(
        'SELECT public.question_active_outcome_mapping_valid($1) AS valid', [ydtLegacyNullQuestion],
      )).rows[0]).toEqual({ valid:true })
    } finally {
      if (blockerOpen) await blocker.query('ROLLBACK')
      await Promise.allSettled([wrongPending,validPending].filter(Boolean))
      await Promise.allSettled([blocker.end(),wrongPublisher.end(),validPublisher.end(),migrator.end()])
    }
  }, 30_000)
  it('reapplies the outcome-scope migration over populated governed data', async () => {
    await client.query(outcomeScopeMigration)
    expect((await client.query("SELECT convalidated FROM pg_constraint WHERE conrelid='public.questions'::regclass AND conname='questions_published_revision_question_fkey'")).rows[0]).toEqual({ convalidated:true })
    expect((await client.query("SELECT has_function_privilege('authenticated','public.set_question_revision_outcomes(uuid,uuid,jsonb,uuid)','EXECUTE') AS client_exec,has_function_privilege('service_role','public.set_question_revision_outcomes(uuid,uuid,jsonb,uuid)','EXECUTE') AS server_exec")).rows[0]).toEqual({ client_exec:false,server_exec:true })
  })
  it('never lets the capped model term carry a case across an automatic threshold', async () => {
    const target = (await client.query(`SELECT q.id AS question_id,r.id AS revision_id,r.content_sha256,r.game
      FROM public.questions q JOIN public.question_content_revisions r ON r.id=q.published_revision_id
      WHERE q.is_active AND NOT EXISTS (SELECT 1 FROM public.question_quality_cases c WHERE c.revision_id=r.id)
      ORDER BY q.id LIMIT 1`)).rows[0]
    expect(target).toBeDefined()
    const gatedCase = (await client.query('INSERT INTO public.question_quality_cases(question_id,revision_id,content_sha256) VALUES($1,$2,$3) RETURNING id',[target.question_id,target.revision_id,target.content_sha256])).rows[0].id
    const reporters = Array.from({ length: 5 }, () => randomUUID())
    await client.query('INSERT INTO public.profiles SELECT unnest($1::uuid[])',[reporters])
    for (const [index, reporter] of reporters.entries()) {
      // Trusted but only moderately calibrated: ~6.7 human log-odds for five
      // reporters, below the 0.98 quarantine threshold without the model term.
      await client.query(`INSERT INTO public.question_quality_worker_profiles(user_id,domain,resolved_total,flawed_controls,flawed_controls_correct,clean_controls,clean_controls_correct,correction_checks,correction_checks_correct,trust_state) VALUES($1,$2,40,10,9,10,10,10,9,'trusted')`,[reporter,target.game])
      const independenceKey = (index + 101).toString(16).padStart(64,'0')
      const mission = (await client.query(`INSERT INTO public.question_quality_missions(user_id,case_id,question_id,revision_id,content_sha256,source,status,independence_key,locked_answer_index,locked_at,submitted_at)
        VALUES($1,$2,$3,$4,$5,'assigned_review','submitted',$6,1,clock_timestamp(),clock_timestamp()) RETURNING id`,[reporter,gatedCase,target.question_id,target.revision_id,target.content_sha256,independenceKey])).rows[0].id
      await client.query(`INSERT INTO public.question_quality_claims(mission_id,case_id,user_id,revision_id,solved_answer_index,verdict,reason_code,proposed_answer_index,correction_fingerprint,explanation,confidence,independence_key)
        VALUES($1,$2,$3,$4,1,'flawed','wrong_key',1,$5,'Bağımsız çözüm işaretli anahtarla uyuşmuyor.',90,$6)`,[mission,gatedCase,reporter,target.revision_id,'c'.repeat(64),independenceKey])
    }
    await client.query(`INSERT INTO public.question_quality_verifications(case_id,role,status,direction,strength) VALUES($1,'model_a','ok','supports_flaw',1)`,[gatedCase])

    const gated = (await client.query('SELECT public.compute_question_quality_consensus($1) AS result',[gatedCase])).rows[0].result
    expect(gated).toEqual(expect.objectContaining({
      policyVersion:'community-quality@2',ungatedDecision:'quarantine',decision:'suspected',modelGate:'held_for_human_review',
      independentUserCount:5,independentClusterCount:5,trustedAgreementCount:5,
    }))
    expect(Number(gated.posterior)).toBeGreaterThanOrEqual(0.98)
    expect(Number(gated.posteriorWithoutModel)).toBeLessThan(0.98)

    const held = await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,gatedCase,'community-quality@2',randomUUID()])
    expect(held).toEqual(expect.objectContaining({ state:'suspected',policyVersion:'community-quality@2',replayed:false }))
    expect((await client.query('SELECT is_active FROM public.questions WHERE id=$1',[target.question_id])).rows[0].is_active).toBe(true)
    expect((await client.query("SELECT count(*)::int AS n FROM public.question_governance_events WHERE question_id=$1 AND event_type='quarantined'",[target.question_id])).rows[0].n).toBe(0)

    // A case already quarantined under community-quality@1 is never lifted by
    // the gate alone, and recording it must not raise the regression error.
    await client.query("UPDATE public.question_quality_cases SET state='quarantined' WHERE id=$1",[gatedCase])
    const retained = (await client.query('SELECT public.compute_question_quality_consensus($1) AS result',[gatedCase])).rows[0].result
    expect(retained).toEqual(expect.objectContaining({ decision:'quarantine',ungatedDecision:'quarantine',modelGate:'retained_existing_action' }))
    const recorded = await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,gatedCase,'community-quality@2',randomUUID()])
    expect(recorded).toEqual(expect.objectContaining({ state:'quarantined',replayed:false }))
    expect((await client.query('SELECT rationale FROM public.question_quality_consensus_decisions WHERE case_id=$1 ORDER BY created_at DESC LIMIT 1',[gatedCase])).rows[0].rationale)
      .toContain('"modelGate": "retained_existing_action"')

    // Codex #523 P1: contrary model evidence on a quarantined case lowers BOTH
    // rules to 'suspected'. 213 skipped retention there and record raised
    // 'cannot regress automatically' from the worker's uncaught call.
    await client.query(`INSERT INTO public.question_quality_verifications(case_id,role,status,direction,strength) VALUES($1,'model_b','ok','supports_clean',1)`,[gatedCase])
    const contrary = (await client.query('SELECT public.compute_question_quality_consensus($1) AS result',[gatedCase])).rows[0].result
    expect(contrary).toEqual(expect.objectContaining({ ungatedDecision:'suspected',decision:'quarantine',modelGate:'retained_existing_action' }))
    expect(Number(contrary.posterior)).toBeLessThan(0.98)
    expect(Number(contrary.posteriorWithoutModel)).toBeLessThan(0.98)
    const stillQuarantined = await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,gatedCase,'community-quality@2',randomUUID()])
    expect(stillQuarantined).toEqual(expect.objectContaining({ state:'quarantined',replayed:false }))
    expect((await client.query('SELECT is_active FROM public.questions WHERE id=$1',[target.question_id])).rows[0].is_active).toBe(true)
  })
  it('prepare-question-revision-drafts: kaynak kaydi yalniz RPC ile okunur (question_revision_sources service_role\'a kapali); kurulan payload (coach dahil) yalniz TASLAK olur; replay cogaltmaz; bayat taban reddedilir; retire soruyu pasife almaz', async () => {
    const { buildRevisionPayload, currentFromRevisionDetail, draftRequestId, validatePayloadShape } = await import('../prepare-question-revision-drafts.mjs')
    // Codex #526 P1: 106 REVOKE ALL; 136 yalniz question_content_revisions icin sutun bazli
    // SELECT geri verir, question_revision_sources service_role'a kapali kalir (42501).
    // Kaynak kaydi ancak get_question_content_revision RPC'siyle okunur.
    await client.query('SET ROLE service_role')
    await err(() => client.query('SELECT revision_id FROM public.question_revision_sources LIMIT 1'), '42501')
    await client.query('RESET ROLE')
    const q = (await client.query('SELECT id,game,category,subcategory,topic,difficulty,level_tag,exam_ref,is_boss,is_active,content,published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0]
    expect(q.published_revision_id).toBeTruthy()
    const detail = await rpc('public.get_question_content_revision($1,$2)',[author,q.published_revision_id])
    expect(detail.revision).toEqual(expect.objectContaining({ revisionId: q.published_revision_id, status:'published' }))
    const fallbackOutcomes = (await client.query('SELECT outcome_id,weight,is_primary FROM public.question_outcomes WHERE question_id=$1',[question])).rows
    const current = currentFromRevisionDetail({ question: q, detail, fallbackOutcomes })
    expect(current.baseRevisionId).toBe(q.published_revision_id); expect(current.outcomes.length).toBeGreaterThan(0); expect(current.source).toEqual(expect.objectContaining({ kind:'original' }))
    const base = { ref:'P4-Q10', questionId: question.toUpperCase(), finding:{ code:'STEM_MISSING_TOKEN', severity:'P1', summary:'kok ile anahtar uyumsuz' }, evidence:['pilot 4'], rationale:'insan onayina taslak' }
    // 110 coach sozlesmesi: yayimli icerikte coach varmis gibi tasinir; RPC dogrulayicisi kabul etmeli
    const options = current.content.options
    const coach = { hint1:'Once tanimi hatirla.', hint2:'Secenekleri tek tek dene.', miniExample:'2 + 2 = 4', misconceptions: options.map((_, i) => (i === current.content.answer ? null : `Secenek ${i} yaygin yanilgi`)) }
    const coached = { ...current, content: { ...current.content, coach } }
    const edit = buildRevisionPayload({ current: coached, proposal: { ...base, changeKind:'edit', patch:{ question: `${current.content.question} (taslak duzeltme)` } } })
    expect(edit.errors).toEqual([]); expect(validatePayloadShape(edit.payload)).toEqual([]); expect(edit.payload.content.coach).toEqual(coach)
    const before = (await client.query('SELECT content,is_active,published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0]
    const requestId = draftRequestId(question, edit.payload)
    const draft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,current.baseRevisionId,JSON.stringify(edit.payload),requestId])
    expect(draft).toEqual(expect.objectContaining({ questionId: question, status:'draft', replayed:false }))
    const replay = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,current.baseRevisionId,JSON.stringify(edit.payload),requestId])
    expect(replay).toEqual(expect.objectContaining({ revisionId: draft.revisionId, replayed:true }))
    expect((await client.query('SELECT status,change_kind,base_revision_id,content FROM public.question_content_revisions WHERE id=$1',[draft.revisionId])).rows[0]).toEqual({ status:'draft', change_kind:'edit', base_revision_id: current.baseRevisionId, content: edit.payload.content })
    await err(() => rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,legacyRevision,JSON.stringify(edit.payload),randomUUID()]), '22023')
    const retire = buildRevisionPayload({ current, proposal: { ...base, ref:'P1-Q21', changeKind:'retire', patch:{} } })
    expect(retire.errors).toEqual([])
    const retireDraft = await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,current.baseRevisionId,JSON.stringify(retire.payload),draftRequestId(question, retire.payload)])
    expect((await client.query('SELECT status,change_kind FROM public.question_content_revisions WHERE id=$1',[retireDraft.revisionId])).rows[0]).toEqual({ status:'draft', change_kind:'retire' })
    const after = (await client.query('SELECT content,is_active,published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0]
    expect(after).toEqual(before)
  })

  it('215: yalniz listelenmis govdelerin Turkce harf duzeltmesi iki onaysiz yayinlanir; karar devri kapiyi gecer; digerleri reddedilir', async () => {
    const words = async (a, b) => (await client.query('SELECT public.question_turkish_restoration_words($1::jsonb,$2::jsonb) AS w', [JSON.stringify(a), JSON.stringify(b)])).rows[0].w
    // saf harf duzeltmesi, buyuk harf ve ek dahil
    expect(await words({ q: 'Asagidaki sinifta ISIK' }, { q: 'Aşağıdaki sınıfta IŞIK' })).toEqual(['Asagidaki>Aşağıdaki', 'sinifta>sınıfta', 'ISIK>IŞIK'])
    // listede olmayan govde ("ol"->"öl" gibi), kisi/kısım onek tuzagi, harf disi degisiklik, yapi ve sayi degisikligi reddedilir
    expect(await words({ q: 'ol' }, { q: 'öl' })).toBeNull()
    expect(await words({ q: 'kisim' }, { q: 'kişim' })).toBeNull()
    expect(await words({ q: 'dogru' }, { q: 'doğru.' })).toBeNull()
    expect(await words({ q: 'dogru' }, { q: 'Doğru' })).toBeNull()
    expect(await words({ q: 'dogru', answer: 0 }, { q: 'doğru', answer: 1 })).toBeNull()
    expect(await words({ o: ['dogru', 'degil'] }, { o: ['değil', 'doğru'] })).toBeNull()
    expect(await words({ o: ['dogru'] }, { o: ['doğru', 'x'] })).toBeNull()
    expect(await words({ q: 'dogru' }, { q: 'dogru', extra: 'x' })).toBeNull()
    expect(await words({ q: 'dogru' }, { q: 'doğru' })).toBeNull()

    const pubPrepare = randomUUID(); await client.query("INSERT INTO public.roles(id,slug,name,is_system) VALUES($1,'pub-prepare','pub-prepare',true)",[pubPrepare]); await client.query("INSERT INTO public.role_permissions(role_id,permission) VALUES($1,'content.prepare')",[pubPrepare]); await client.query('INSERT INTO public.user_roles(user_id,role_id) VALUES($1,$2)',[publisher,pubPrepare])
    const before = (await client.query('SELECT content,published_revision_id,is_active FROM public.questions WHERE id=$1',[turkishQuestion])).rows[0]
    const base = before.published_revision_id
    const restored = { ...before.content, question: 'Aşağıdaki ifadelerden hangisi doğrudur?', options: ['Öğrenci sınıfta IŞIK ölçümü yapar.', 'Gunes batar.', 'Deney yapilir.', 'Hepsi'], solution: 'Çözüm: öğrenci ölçüm yapar.' }
    const call = 'public.publish_question_turkish_restoration($1,$2,$3,$4::jsonb,$5)'
    const errMsg = async (fn, code, re) => { let caught; try { await fn() } catch (e) { caught = e } expect(caught?.code).toBe(code); expect(caught?.message).toMatch(re) }
    // yetki: prepare tek basina yetmez; istemci rolune kapali
    await err(() => rpc(call,[author,turkishQuestion,base,JSON.stringify(restored),randomUUID()]), '42501')
    await err(() => userRpc(publisher,'aal2',call,[publisher,turkishQuestion,base,JSON.stringify(restored),randomUUID()]), '42501')
    // taban revizyonun gecerli politikada APPROVED karari yoksa kapali
    await errMsg(() => rpc(call,[publisher,turkishQuestion,base,JSON.stringify(restored),randomUUID()]), '22023', /APPROVED validation decision/)
    const policy = (await client.query('SELECT required_policy_version FROM public.question_validation_runtime WHERE singleton')).rows[0].required_policy_version
    const baseHash = (await client.query('SELECT content_sha256 FROM public.question_content_revisions WHERE id=$1',[base])).rows[0].content_sha256
    await client.query("INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,run_id,decided_at) VALUES($1,$2,$3,$4,'APPROVED','[]','blind solvers agree',$5,clock_timestamp())",[turkishQuestion,base,baseHash,policy,randomUUID()])
    // listede olmayan govde (gunes) ve harf disi degisiklik iki onayli yola gider
    await errMsg(() => rpc(call,[publisher,turkishQuestion,base,JSON.stringify({ ...restored, options: ['Öğrenci sınıfta IŞIK ölçümü yapar.','Güneş batar.','Deney yapilir.','Hepsi'] }),randomUUID()]), '22023', /not a pure Turkish letter restoration/)
    await errMsg(() => rpc(call,[publisher,turkishQuestion,base,JSON.stringify({ ...restored, answer: 1 }),randomUUID()]), '22023', /not a pure Turkish letter restoration/)
    await errMsg(() => rpc(call,[publisher,turkishQuestion,base,JSON.stringify(before.content),randomUUID()]), '22023', /not a pure Turkish letter restoration/)
    // yazim konulu soru kapsam disi
    const spelling = (await client.query('SELECT content,published_revision_id FROM public.questions WHERE id=$1',[spellingTopicQuestion])).rows[0]
    await errMsg(() => rpc(call,[publisher,spellingTopicQuestion,spelling.published_revision_id,JSON.stringify({ ...spelling.content, options:['doğru','değil','bugün','önce'] }),randomUUID()]), '22023', /spelling-topic question/)

    // kapi acikken: devredilen karar yeni revizyonun ozetiyle eslesir
    await client.query('UPDATE public.question_validation_runtime SET enforce_publish_gate=true WHERE singleton')
    try {
      const requestId = randomUUID()
      const out = await rpc(call,[publisher,turkishQuestion,base,JSON.stringify(restored),requestId])
      expect(out).toEqual(expect.objectContaining({ questionId: turkishQuestion, status: 'published', replayed: false }))
      // anahtar sirasi: answer, options, question, solution
      expect(out.words).toEqual(['Ogrenci>Öğrenci','sinifta>sınıfta','ISIK>IŞIK','olcumu>ölçümü','Asagidaki>Aşağıdaki','dogrudur>doğrudur','Cozum>Çözüm','ogrenci>öğrenci','olcum>ölçüm'])
      const live = (await client.query('SELECT content,published_revision_id,is_active FROM public.questions WHERE id=$1',[turkishQuestion])).rows[0]
      expect(live).toEqual({ content: restored, published_revision_id: out.revisionId, is_active: true })
      const revisions = (await client.query('SELECT id,status,change_kind,base_revision_id,prepared_by,content_sha256 FROM public.question_content_revisions WHERE question_id=$1 ORDER BY revision_no',[turkishQuestion])).rows
      expect(revisions.map((r) => [r.id, r.status])).toEqual([[base,'superseded'],[out.revisionId,'published']])
      expect(revisions[1]).toEqual(expect.objectContaining({ change_kind:'edit', base_revision_id: base, prepared_by: publisher }))
      expect((await client.query('SELECT count(*)::int AS n FROM public.question_revision_approvals WHERE revision_id=$1',[out.revisionId])).rows[0].n).toBe(0)
      const decision = (await client.query('SELECT verdict,content_sha256,policy_version,rationale FROM public.question_validation_decisions WHERE revision_id=$1',[out.revisionId])).rows
      expect(decision).toHaveLength(1)
      expect(decision[0]).toEqual(expect.objectContaining({ verdict:'APPROVED', content_sha256: revisions[1].content_sha256, policy_version: policy }))
      expect(decision[0].rationale).toContain(`Carried over from revision ${base}`)
      expect((await client.query('SELECT count(*)::int AS n FROM public.question_revision_sources WHERE revision_id=$1',[out.revisionId])).rows[0].n).toBe(1)
      expect((await client.query('SELECT base_revision_id,published_by,rule_version FROM public.question_turkish_restorations WHERE revision_id=$1',[out.revisionId])).rows[0]).toEqual({ base_revision_id: base, published_by: publisher, rule_version:'turkish-letter-restoration@1' })
      expect((await client.query("SELECT count(*)::int AS n FROM public.question_governance_events WHERE revision_id=$1 AND event_type='published'",[out.revisionId])).rows[0].n).toBe(1)
      // replay ayni sonucu dondurur, cogaltmaz; eski taban artik bayat
      expect(await rpc(call,[publisher,turkishQuestion,base,JSON.stringify(restored),requestId])).toEqual(expect.objectContaining({ revisionId: out.revisionId, replayed: true }))
      await errMsg(() => rpc(call,[publisher,turkishQuestion,base,JSON.stringify(restored),randomUUID()]), '22023', /stale or unknown revision base/)
      // ic tablolar ve yardimci fonksiyonlar istemciye ve service_role'a kapali
      expect((await client.query("SELECT has_table_privilege('service_role','public.question_turkish_restorations','SELECT') AS audit_read,has_table_privilege('service_role','public.question_turkish_restoration_stems','SELECT') AS stems_read,has_function_privilege('authenticated','public.publish_question_turkish_restoration(uuid,uuid,uuid,jsonb,uuid)','EXECUTE') AS client_rpc,has_function_privilege('service_role','public.question_turkish_restoration_words(jsonb,jsonb)','EXECUTE') AS helper")).rows[0]).toEqual({ audit_read:false, stems_read:false, client_rpc:false, helper:false })
    } finally {
      await client.query('UPDATE public.question_validation_runtime SET enforce_publish_gate=false WHERE singleton')
    }
  })

  it('215: govde listesi ve kural JS aynasiyla birebir ayni; aracin kurdugu icerik RPC\'den gecer; migration tekrar uygulanabilir', async () => {
    const { TURKISH_RESTORATION_STEMS, turkishRestorationWords } = await import('../scan-question-text-defects.mjs')
    const { buildBatch, currentFromRevisionDetail } = await import('../prepare-question-revision-drafts.mjs')
    await client.query(turkishRestorationMigration)
    const rows = (await client.query('SELECT ascii_stem,turkish_stem FROM public.question_turkish_restoration_stems ORDER BY ascii_stem')).rows
    expect(rows.map((r) => [r.ascii_stem, r.turkish_stem])).toEqual([...TURKISH_RESTORATION_STEMS].sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)))
    const cases = [
      [{ q: 'Asagidaki sinifta ISIK' }, { q: 'Aşağıdaki sınıfta IŞIK' }],
      [{ q: 'Iliski ogrencilerin' }, { q: 'İlişki öğrencilerin' }],
      [{ q: 'aşagidaki' }, { q: 'aşağıdaki' }],
      [{ q: "Turkiye'nin dogru" }, { q: "Turkiye'nin doğru" }],
      [{ c: { m: ['dogru', null], k: 2 } }, { c: { m: ['doğru', null], k: 2 } }],
      [{ q: 'SINIF' }, { q: 'SINIF' }],
      [{ q: 'SINIF' }, { q: 'SİNİF' }],
      [{ q: 'ol' }, { q: 'öl' }],
      [{ q: 'kisim' }, { q: 'kişim' }],
      [{ q: 'dogru' }, { q: 'doğru.' }],
      [{ q: 'dogru' }, { q: 'Doğru' }],
      [{ q: 'dogru', a: 0 }, { q: 'doğru', a: 1 }],
      [{ o: ['dogru', 'degil'] }, { o: ['değil', 'doğru'] }],
      [{ q: 'dogru' }, { q: 'dog\u0306ru' }],
      [{ q: 'dogru' }, { q: 'doğru', x: 1 }],
      [{ q: 1 }, { q: '1' }],
    ]
    for (const [a, b] of cases) {
      const sql = (await client.query('SELECT public.question_turkish_restoration_words($1::jsonb,$2::jsonb) AS w', [JSON.stringify(a), JSON.stringify(b)])).rows[0].w
      expect(sql, JSON.stringify([a, b])).toEqual(turkishRestorationWords(a, b))
    }
    // aracin kurdugu 215 ogesi RPC'den gecer
    const q = (await client.query('SELECT id,game,category,subcategory,topic,difficulty,level_tag,exam_ref,is_boss,is_active,content,published_revision_id FROM public.questions WHERE id=$1',[toolQuestion])).rows[0]
    const detail = await rpc('public.get_question_content_revision($1,$2)',[publisher,q.published_revision_id])
    const current = currentFromRevisionDetail({ question: q, detail, fallbackOutcomes: [] })
    const [item] = buildBatch({ proposals: [{ ref:'T-215', questionId: toolQuestion, finding:{ code:'ASCII_DIACRITIC_LOSS', severity:'P2', summary:'karakter kaybi' }, evidence:['scan'], changeKind:'edit', patch:{ question:'Üçgenin ic acilari toplamı kac derecedir?' }, rationale:'yalniz Turkce harf' }], currentById: new Map([[toolQuestion, current]]) })
    expect(item).toEqual(expect.objectContaining({ status:'ready', lane:'turkish_restoration', words:['Ucgenin>Üçgenin','toplami>toplamı'] }))
    const policy = (await client.query('SELECT required_policy_version FROM public.question_validation_runtime WHERE singleton')).rows[0].required_policy_version
    await client.query("INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,run_id,decided_at) SELECT $1,id,content_sha256,$2,'APPROVED','[]','ok',$3,clock_timestamp() FROM public.question_content_revisions WHERE id=$4",[toolQuestion,policy,randomUUID(),item.baseRevisionId])
    const out = await rpc('public.publish_question_turkish_restoration($1,$2,$3,$4::jsonb,$5)',[publisher,toolQuestion,item.baseRevisionId,JSON.stringify(item.payload.content),item.requestId])
    expect(out).toEqual(expect.objectContaining({ status:'published', words:item.words }))
    expect((await client.query('SELECT content FROM public.questions WHERE id=$1',[toolQuestion])).rows[0].content).toEqual(item.payload.content)
  })

  it('218: tabani onayli TYT sosyal sorusu onaysiz harf duzeltmesiyle yayimlanmaz; onaysiz TYT sosyal sorusu yayimlanir; migration tekrar uygulanabilir', async () => {
    await client.query(turkishRestorationSocialGuardMigration)
    // yonetisimin ic yazma baglamiyla aktiflestir (142 korumasi bunu kabul eder)
    await client.query('BEGIN')
    for (const id of [socialQuestion, socialOpenQuestion]) {
      await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')",[id])
      await client.query('UPDATE public.questions SET is_active=true WHERE id=$1',[id])
      await client.query('SELECT public.content_governance_clear_question_write($1)',[id])
    }
    await client.query('COMMIT')
    const call = 'public.publish_question_turkish_restoration($1,$2,$3,$4::jsonb,$5)'
    const policy = (await client.query('SELECT required_policy_version FROM public.question_validation_runtime WHERE singleton')).rows[0].required_policy_version
    const prepare = async (id) => {
      const q = (await client.query('SELECT content,published_revision_id FROM public.questions WHERE id=$1',[id])).rows[0]
      await client.query("INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,run_id,decided_at) SELECT $1,id,content_sha256,$2,'APPROVED','[]','ok',$3,clock_timestamp() FROM public.question_content_revisions WHERE id=$4",[id,policy,randomUUID(),q.published_revision_id])
      return { base: q.published_revision_id, restored: { ...q.content, question: 'Aşağıdaki olaylardan hangisi önce olmustur?' } }
    }
    const approved = await prepare(socialQuestion)
    // taban revizyon stage 1'de onaylanmis (iki asama ya da 217 tek onay yolu)
    await client.query("INSERT INTO public.question_revision_approvals(revision_id,stage,reviewer_id,decision,rationale) VALUES($1,1,$2,'approved','kaynak karsilastirmali onay')",[approved.base,reviewer1])
    let caught
    try { await rpc(call,[publisher,socialQuestion,approved.base,JSON.stringify(approved.restored),randomUUID()]) } catch (e) { caught = e }
    expect(caught?.code).toBe('22023'); expect(caught?.message).toMatch(/approved TYT social revision/)
    expect((await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[socialQuestion])).rows[0].published_revision_id).toBe(approved.base)
    // onaysiz TYT sosyal tabani 215 hattinda kalir
    const open = await prepare(socialOpenQuestion)
    const out = await rpc(call,[publisher,socialOpenQuestion,open.base,JSON.stringify(open.restored),randomUUID()])
    expect(out).toEqual(expect.objectContaining({ status:'published', words:['Asagidaki>Aşağıdaki','once>önce'] }))
  })
  it('v2: real governance chain binds catalog/year, separates acceptance from quality/publication, and serializes replay', async () => {
    // Earlier migration replay tests intentionally install older definitions.
    // Restore the current source path, without replacing real governance helpers.
    await client.query(singleSourceReviewMigration)
    await client.query(sourceV2Migration)
    const mappedOutcome = randomUUID()
    let parent = null
    for (const nodeType of ['course','unit','topic','outcome']) {
      const id = randomUUID()
      await client.query("INSERT INTO public.curriculum_nodes(id,game,category,exam_ref,parent_id,node_type,taxonomy_version) VALUES($1,'sosyal','din_kulturu','LGS',$2,$3,'fixture-source-v2')", [id,parent,nodeType])
      parent = id
    }
    await client.query("INSERT INTO public.curriculum_outcomes(id,code,title,game,category,exam_ref,node_id,taxonomy_version) VALUES($1,'FIXTURE-8.2.2','TEST ONLY','sosyal','din_kulturu','LGS',$2,'fixture-source-v2')", [mappedOutcome,parent])
    const content = { question:'TEST ONLY: 2 + 3?', options:['3','4','5','6'], answer:2, solution:'TEST ONLY: 2 + 3 = 5.' }
    const draft = await rpc('public.create_governed_question($1,$2::jsonb,$3)', [author,JSON.stringify({
      content, metadata:{game:'sosyal',category:'din_kulturu',difficulty:2,examRef:'LGS'},
      outcomes:[{outcomeId:mappedOutcome,weight:1,primary:true}],
      source:{kind:'original',title:'TEST ONLY',licenseCode:'INTERNAL',provenanceRef:'fixture:source-v2'},
      changeKind:'create',summary:'Disposable fixture, not a real academic claim',
    }),randomUUID()])
    const { content_sha256: hash } = (await client.query('SELECT content_sha256 FROM public.question_content_revisions WHERE id=$1',[draft.revisionId])).rows[0]
    const canonicalId = 'fixture@2018:grade8:LGS:8.2.2'
    const report = {
      format:'source-comparison@2', questionId:draft.questionId, revisionId:draft.revisionId, contentSha256:hash,
      sources:[0,1,2].map(i => ({ id:'s'+i,title:'TEST ONLY',institutionOrAuthor:'Fixture '+i,editionOrDate:'2026',language:'tr',
        kind:['official_curriculum','textbook','official_exam'][i],url:'https://example.org/source'+i,workId:'w'+i,independenceGroup:'g'+i,
        independenceRationale:'TEST ONLY',access:'inspected_section',locator:'Section',accessedAt:'2026-10-01T00:00:00Z',
        retrievalRef:'fixture:'+i,retrievedTextSha256:String(i+1).repeat(64),license:{code:'UNKNOWN',url:null,checked:false,usage:'reference_only'} })),
      claims:['stem','solution','curriculum','option0','option1','option2','option3'].map(target => ({
        id:target,target:target.startsWith('option')?'option':target,optionIndex:target.startsWith('option')?Number(target.at(-1)):null,
        statement:'TEST ONLY',reasoningSummary:'TEST ONLY',evidence:(target==='curriculum'?[0]:[0,1]).map(i => ({
          sourceId:'s'+i,relation:'supports',locator:'Section',scopeMatch:true,scopeNote:'TEST ONLY',explanation:'TEST ONLY',
        })),
      })),
      optionChecks:content.options.map((_,index) => ({index,assessment:index===2?'supported':'excluded',claimIds:['option'+index],explanation:'TEST ONLY'})),
      examComparison:{status:'not_found',sourceIds:[],reference:null,comparison:'TEST ONLY',optionOrderChecked:false,answerKeyTransfer:false},
      terminology:[],limitations:['Synthetic structural fixture, not source evidence'],
      curriculumBinding:{examRef:'LGS',examYear:2026,mappings:[{claimId:'curriculum',outcomeId:mappedOutcome,canonicalId,
        programKey:'fixture',programEdition:'2018',grade:8,officialCode:'8.2.2',programSourceId:'s0',programPageTextSha256:'1'.repeat(64),
        examScopeSourceId:'s2',examScopeLocator:'Table 1'}]},
    }
    const acceptCall = 'public.accept_question_revision_source_review($1,$2,$3::jsonb,$4,$5)'
    const acceptArgs = [reviewer1,draft.revisionId,JSON.stringify(report),'TEST ONLY',randomUUID()]
    const state = () => rpc('public.get_question_revision_source_review($1,$2)',[reviewer1,draft.revisionId])
    const publishCall = 'public.publish_question_content_revision($1,$2,$3)'
    const publishArgs = [publisher,draft.revisionId,randomUUID()]
    // Valid-looking declarations cannot substitute for actual registered rows.
    await err(() => rpc(acceptCall,acceptArgs),'22023')
    await client.query(`INSERT INTO public.curriculum_canonical_outcomes(canonical_id,program_key,program_edition,grade,exam_ref,game,official_code,title,official_path,source_receipt)
      VALUES($1,'fixture','2018',8,'LGS','sosyal','8.2.2','TEST ONLY',$2::jsonb,$3::jsonb)`,[canonicalId,
      JSON.stringify([{nodeType:'course',title:'TEST ONLY'},{nodeType:'outcome',title:'TEST ONLY',officialCode:'8.2.2'}]),
      JSON.stringify({reviewedCanonicalId:canonicalId,url:report.sources[0].url,responseSha256:'4'.repeat(64),pageTextSha256:'1'.repeat(64),pdfPage:44,extractor:'fixture',extractorVersion:'1',packageSha256:'5'.repeat(64)})])
    await client.query("INSERT INTO public.curriculum_outcome_canonical_links(outcome_id,canonical_id,taxonomy_version,package_sha256) VALUES($1,$2,'fixture-source-v2',$3)",[mappedOutcome,canonicalId,'5'.repeat(64)])
    await err(() => rpc(acceptCall,acceptArgs),'22023') // Still no exam-year receipt.
    await client.query('INSERT INTO public.curriculum_canonical_exam_scopes(canonical_id,exam_year,source_receipt,reviewed_by) VALUES($1,2026,$2::jsonb,$3)',[canonicalId,
      JSON.stringify({kind:'official_exam',url:report.sources[2].url,retrievedTextSha256:'3'.repeat(64),retrievalRef:'fixture:2',locator:'Table 1',acceptanceRef:'fixture:owner'}),reviewer2])
    await err(() => rpc(acceptCall,[author,...acceptArgs.slice(1)]),'22023')
    await err(() => userRpc(reviewer1,'aal2',acceptCall,acceptArgs),'42501')
    const concurrent = await concurrentReplay(acceptCall,acceptArgs)
    expect(concurrent.map(r => r.replayed)).toEqual([false,true])
    expect(concurrent[0]).toMatchObject({status:'stage1_approved'})
    expect((await client.query('SELECT count(*)::int AS n FROM public.question_revision_approvals WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(1)
    expect((await client.query('SELECT count(*)::int AS n FROM public.question_revision_source_reviews WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(1)
    expect(await state()).toMatchObject({accepted:true,readyToPublish:false})
    await err(() => rpc(publishCall,publishArgs),'22023')
    expect((await client.query('SELECT is_active,published_revision_id FROM public.questions WHERE id=$1',[draft.questionId])).rows[0]).toEqual({is_active:false,published_revision_id:null})
    const previous = (await client.query('SELECT enforce_publish_gate,required_policy_version FROM public.question_validation_runtime WHERE singleton')).rows[0]
    await client.query("UPDATE public.question_validation_runtime SET enforce_publish_gate=true,required_policy_version='question-quality@2' WHERE singleton")
    try {
      // Even an APPROVED decision for the wrong hash must not unlock publication.
      const insertDecision = testHash => client.query("INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,run_id,decided_at) VALUES($1,$2,$3,'question-quality@2','APPROVED','[]','TEST ONLY',$4,clock_timestamp())",[draft.questionId,draft.revisionId,testHash,randomUUID()])
      await insertDecision('0'.repeat(64))
      expect((await state()).readyToPublish).toBe(false)
      await err(() => rpc(publishCall,publishArgs),'22023')
      await insertDecision(hash)
      expect((await state()).readyToPublish).toBe(true)
      await err(() => client.query('UPDATE public.questions SET is_active=true WHERE id=$1',[draft.questionId]),'42501')
      expect(await rpc(publishCall,publishArgs)).toMatchObject({status:'published',replayed:false})
      expect(await rpc(publishCall,publishArgs)).toMatchObject({status:'published',replayed:true})
      expect((await client.query('SELECT is_active,published_revision_id,content FROM public.questions WHERE id=$1',[draft.questionId])).rows[0]).toEqual({is_active:true,published_revision_id:draft.revisionId,content})
      expect((await client.query('SELECT outcome_id FROM public.question_outcomes WHERE question_id=$1',[draft.questionId])).rows).toEqual([{outcome_id:mappedOutcome}])
      // Revision immutability is a client/service privilege boundary, not an
      // assertion that the database owner cannot repair its own tables.
      await client.query('SET ROLE service_role')
      try {
        await err(() => client.query("UPDATE public.question_content_revisions SET content='{}'::jsonb WHERE id=$1",[draft.revisionId]),'42501')
      } finally { await client.query('RESET ROLE') }
      expect((await client.query('SELECT content FROM public.question_content_revisions WHERE id=$1',[draft.revisionId])).rows[0].content).toEqual(content)
      await err(() => client.query("UPDATE public.question_revision_source_reviews SET report='{}'::jsonb WHERE revision_id=$1",[draft.revisionId]),'42501')
    } finally {
      await client.query('UPDATE public.question_validation_runtime SET enforce_publish_gate=$1,required_policy_version=$2 WHERE singleton',[previous.enforce_publish_gate,previous.required_policy_version])
    }
  })
  it('AI owner: real RBAC, concurrent replay, source/year validation and quality-gated publication', async () => {
    await client.query(aiOwnerMigration)
    // Reuse the synthetic catalog/report above, not any production source evidence.
    const report = (await client.query("SELECT report FROM public.question_revision_source_reviews WHERE report->'curriculumBinding'->'mappings'->0->>'canonicalId'='fixture@2018:grade8:LGS:8.2.2'")).rows[0].report
    const mappedOutcome = report.curriculumBinding.mappings[0].outcomeId
    const content = {question:'TEST ONLY owner flow: 2 + 3?',options:['3','4','5','6'],answer:2,solution:'TEST ONLY: 2 + 3 = 5.'}
    const draft = await rpc('public.create_governed_question($1,$2::jsonb,$3)', [author,JSON.stringify({
      content,metadata:{game:'sosyal',category:'din_kulturu',difficulty:2,examRef:'LGS'},
      outcomes:[{outcomeId:mappedOutcome,weight:1,primary:true}],
      source:{kind:'original',title:'TEST ONLY AI owner',licenseCode:'INTERNAL',provenanceRef:'fixture:ai-owner'},
      changeKind:'create',summary:'Synthetic AI owner governance test',
    }),randomUUID()])
    const pinned = (await client.query('SELECT content_sha256,prepared_by,outcomes_prepared_by FROM public.question_content_revisions WHERE id=$1',[draft.revisionId])).rows[0]
    Object.assign(report,{questionId:draft.questionId,revisionId:draft.revisionId,contentSha256:pinned.content_sha256})
    const state = () => rpc('public.get_question_revision_source_review($1,$2)',[author,draft.revisionId])
    expect((await state()).canAcceptAiPrepared).toBe(false)
    const preparation={version:'ai-preparation-declaration@1',agent:'TEST ONLY AI',evidenceRef:'fixture:ai-preparation',evidenceSha256:'9'.repeat(64),
      revisionEvidenceFingerprint:(await client.query('SELECT public.question_source_review_fingerprint($1) AS value',[draft.revisionId])).rows[0].value,
      acknowledgesNonIndependentReview:true,acceptsResponsibility:true}
    const call='public.accept_question_revision_ai_source_review($1,$2,$3::jsonb,$4,$5,$6::jsonb)'
    const args=[author,draft.revisionId,JSON.stringify(report),'TEST ONLY non-independent owner acceptance',randomUUID(),JSON.stringify(preparation)]
    await err(()=>rpc(call,args),'42501') // Existing prepare + stage1 alone is insufficient.
    await client.query("INSERT INTO public.role_permissions(role_id,permission) SELECT id,'content.publish' FROM public.roles WHERE slug='author' ON CONFLICT DO NOTHING")
    const previous=(await client.query('SELECT enforce_publish_gate,required_policy_version FROM public.question_validation_runtime WHERE singleton')).rows[0]
    try {
      await client.query("UPDATE public.question_validation_runtime SET enforce_publish_gate=true,required_policy_version='question-quality@2' WHERE singleton")
      expect(await state()).toMatchObject({canAcceptAiPrepared:true,evidenceFingerprint:preparation.revisionEvidenceFingerprint,accepted:false,readyToPublish:false})
      await err(()=>userRpc(author,'aal2',call,args),'42501')
      await err(()=>rpc('public.accept_question_revision_source_review($1,$2,$3::jsonb,$4,$5)',args.slice(0,5)),'22023')
      const wrongYear=structuredClone(report);wrongYear.curriculumBinding.examYear=2027
      await err(()=>rpc(call,[...args.slice(0,2),JSON.stringify(wrongYear),...args.slice(3)]),'22023')
      expect((await client.query('SELECT count(*)::int AS n FROM public.question_revision_approvals WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(0)
      const results=await concurrentReplay(call,args)
      expect(results.map(r=>r.replayed)).toEqual([false,true])
      expect(results[0]).toMatchObject({status:'stage1_approved',acceptanceMode:'ai_assisted_owner'})
      expect(await state()).toMatchObject({accepted:true,acceptanceMode:'ai_assisted_owner',canAcceptAiPrepared:false,readyToPublish:false})
      const publishCall='public.publish_question_content_revision($1,$2,$3)'
      const publishArgs=[author,draft.revisionId,randomUUID()]
      await err(()=>rpc(publishCall,publishArgs),'22023')
      const insertDecision=testHash=>client.query("INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,run_id,decided_at) VALUES($1,$2,$3,'question-quality@2','APPROVED','[]','TEST ONLY',$4,clock_timestamp())",[draft.questionId,draft.revisionId,testHash,randomUUID()])
      await insertDecision('0'.repeat(64));await err(()=>rpc(publishCall,publishArgs),'22023')
      await insertDecision(pinned.content_sha256)
      expect((await state()).readyToPublish).toBe(true)
      expect(await rpc(publishCall,publishArgs)).toMatchObject({status:'published',replayed:false})
      expect(await rpc(publishCall,publishArgs)).toMatchObject({status:'published',replayed:true})
      expect((await client.query('SELECT is_active,published_revision_id,content FROM public.questions WHERE id=$1',[draft.questionId])).rows[0]).toEqual({is_active:true,published_revision_id:draft.revisionId,content})
      expect((await client.query('SELECT prepared_by,outcomes_prepared_by FROM public.question_content_revisions WHERE id=$1',[draft.revisionId])).rows[0]).toEqual({prepared_by:pinned.prepared_by,outcomes_prepared_by:pinned.outcomes_prepared_by})
      expect((await client.query('SELECT stage,reviewer_id FROM public.question_revision_approvals WHERE revision_id=$1',[draft.revisionId])).rows).toEqual([{stage:1,reviewer_id:author}])
      const evidence=(await client.query('SELECT acceptance_mode,policy_version,ai_preparation FROM public.question_revision_source_reviews WHERE revision_id=$1',[draft.revisionId])).rows
      expect(evidence).toEqual([{acceptance_mode:'ai_assisted_owner',policy_version:'source-review-ai-owner@1',ai_preparation:preparation}])
      await client.query(aiOwnerMigration) // Replay on a real accepted row preserves history.
      expect((await state()).readyToPublish).toBe(true)
      await err(()=>client.query("UPDATE public.question_revision_source_reviews SET ai_preparation='{}' WHERE revision_id=$1",[draft.revisionId]),'42501')
    } finally {
      await client.query("DELETE FROM public.role_permissions WHERE permission='content.publish' AND role_id IN (SELECT id FROM public.roles WHERE slug='author')")
      await client.query('UPDATE public.question_validation_runtime SET enforce_publish_gate=$1,required_policy_version=$2 WHERE singleton',[previous.enforce_publish_gate,previous.required_policy_version])
    }
  })

  it('146/213: never lets a confirmed case push a reporter past 300 coins of quality rewards in one Istanbul day', async () => {
    // Bu dava hedefi karantinaya alir; sonraki emeklilik testleri ydtQuestion'in aktif kalmasina
    // dayanir. Kimlikler randomUUID oldugu icin ORDER BY q.id onu bazen seciyordu (PR #713 CI).
    const target = (await client.query(`SELECT q.id AS question_id,r.id AS revision_id,r.content_sha256,r.game
      FROM public.questions q JOIN public.question_content_revisions r ON r.id=q.published_revision_id
      WHERE q.is_active AND NOT EXISTS (SELECT 1 FROM public.question_quality_cases c WHERE c.revision_id=r.id)
        AND q.id<>ALL($1::uuid[])
      ORDER BY q.id LIMIT 1`,[[ydtQuestion,ydtLegacyNullQuestion]])).rows[0]
    expect(target).toBeDefined()
    const capCase = (await client.query('INSERT INTO public.question_quality_cases(question_id,revision_id,content_sha256) VALUES($1,$2,$3) RETURNING id',[target.question_id,target.revision_id,target.content_sha256])).rows[0].id
    const reporters = Array.from({ length: 5 }, () => randomUUID())
    await client.query('INSERT INTO public.profiles SELECT unnest($1::uuid[])',[reporters])
    // Quality rewards already earned today. The rule skips a reward that would
    // exceed 300; it does not truncate it, and exactly 300 is allowed.
    const earlierToday = [100, 290, 291, 300, 0]
    for (const [index, reporter] of reporters.entries()) {
      if (earlierToday[index] > 0) {
        await client.query(`INSERT INTO public.reward_ledger(user_id,source_type,source_id,reward_type,reward_key,amount,metadata)
          VALUES($1,'question_quality_claim',$2,'coin','confirmed_corroboration',$3,'{}'::jsonb)`,[reporter,randomUUID(),earlierToday[index]])
      }
      await client.query(`INSERT INTO public.question_quality_worker_profiles(user_id,domain,resolved_total,flawed_controls,flawed_controls_correct,clean_controls,clean_controls_correct,correction_checks,correction_checks_correct,trust_state) VALUES($1,$2,40,20,20,20,20,20,20,'trusted')`,[reporter,target.game])
      const independenceKey = (index + 201).toString(16).padStart(64,'0')
      const mission = (await client.query(`INSERT INTO public.question_quality_missions(user_id,case_id,question_id,revision_id,content_sha256,source,status,independence_key,locked_answer_index,locked_at,submitted_at)
        VALUES($1,$2,$3,$4,$5,'assigned_review','submitted',$6,1,clock_timestamp(),clock_timestamp()) RETURNING id`,[reporter,capCase,target.question_id,target.revision_id,target.content_sha256,independenceKey])).rows[0].id
      // Inserted in order: reporters[0] is the first claim (discovery 75 + accepted correction 125).
      await client.query(`INSERT INTO public.question_quality_claims(mission_id,case_id,user_id,revision_id,solved_answer_index,verdict,reason_code,proposed_answer_index,correction_fingerprint,explanation,confidence,independence_key)
        VALUES($1,$2,$3,$4,1,'flawed','wrong_key',1,$5,'Bağımsız çözüm işaretli anahtarla uyuşmuyor.',95,$6)`,[mission,capCase,reporter,target.revision_id,'d'.repeat(64),independenceKey])
    }
    const coinsBefore = async () => (await client.query('SELECT id,coins FROM public.profiles WHERE id=ANY($1::uuid[])',[reporters])).rows
      .reduce((map,row) => ({ ...map, [row.id]: row.coins }), {})
    const before = await coinsBefore()

    expect(await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,capCase,'community-quality@2',randomUUID()])).toEqual(expect.objectContaining({ state:'quarantined' }))
    await rpc('public.record_question_quality_external_proof($1,$2,$3,$4,$5::jsonb,$6)',[publisher,capCase,'deterministic','supports_flaw',JSON.stringify({ rule:'independent proof for the daily cap case',version:1 }),randomUUID()])
    expect(await rpc('public.record_question_quality_consensus($1,$2,$3,$4)',[publisher,capCase,'community-quality@2',randomUUID()])).toEqual(expect.objectContaining({ state:'confirmed',replayed:false }))

    const after = await coinsBefore()
    // 100+75=175 and 175+125=300 both fit; 290+10=300 fits; 291+10 and 300+10 do not; 0+10 fits.
    expect(reporters.map((reporter) => after[reporter] - before[reporter])).toEqual([200, 10, 0, 0, 10])
    const today = (await client.query(`SELECT user_id,sum(amount)::int AS total FROM public.reward_ledger
      WHERE user_id=ANY($1::uuid[]) AND source_type='question_quality_claim' AND reward_type='coin'
        AND (created_at AT TIME ZONE 'Europe/Istanbul')::date=(clock_timestamp() AT TIME ZONE 'Europe/Istanbul')::date
      GROUP BY user_id`,[reporters])).rows
    expect(today.every((row) => row.total <= 300)).toBe(true)
    expect((await client.query(`SELECT reward_key,amount FROM public.reward_ledger WHERE source_type='question_quality_claim' AND metadata->>'caseId'=$1 ORDER BY amount,reward_key`,[capCase])).rows)
      .toEqual([
        { reward_key:'confirmed_corroboration', amount:10 },
        { reward_key:'confirmed_corroboration', amount:10 },
        { reward_key:'confirmed_discovery', amount:75 },
        { reward_key:'accepted_correction', amount:125 },
      ])
  }, 15_000)

  it('retires an unchanged quarantined split-scope question without inventing outcomes and still needs two reviewers', async () => {
    const sql = (name) => readFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'migrations', name), 'utf8')
    await client.query(sql('20261011203500_revision_bound_fen_quality_policy.sql'))
    await client.query(sql('227_quarantined_retirement_scope.sql'))
    const q = (await client.query(`SELECT id,published_revision_id,content,is_active,
      jsonb_strip_nulls(jsonb_build_object('game',game,'category',category,'subcategory',subcategory,
        'topic',topic,'difficulty',difficulty,'levelTag',level_tag,'examRef',exam_ref,'isBoss',is_boss)) AS metadata
      FROM public.questions WHERE id=$1`, [ydtQuestion])).rows[0]
    expect(q.is_active).toBe(true)
    const retirement = { content:q.content,metadata:q.metadata,outcomes:[],
      source:{ kind:'original',title:'Fixture original source',licenseCode:'INTERNAL' },
      changeKind:'retire',summary:'Already quarantined question needs formal retirement' }
    const create = (value=retirement) => rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',
      [author,q.id,q.published_revision_id,JSON.stringify(value),randomUUID()])
    const review = (id,stage,user) => rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',
      [user,id,stage,'approved','Independent fixture review.',randomUUID()])
    const publish = (id,request=randomUUID()) => rpc('public.publish_question_content_revision($1,$2,$3)',[publisher,id,request])
    const draft = await create()
    await review(draft.revisionId,1,reviewer1)
    // Active, unmapped content never gets the retirement exception.
    await err(() => review(draft.revisionId,2,reviewer2),'22023')
    await rpc('public.quarantine_question_content($1,$2,$3,$4)',[publisher,q.id,'Fixture containment before retirement.',randomUUID()])
    await err(() => publish(draft.revisionId),'22023') // One approval still cannot retire.
    await err(() => review(draft.revisionId,2,reviewer1),'22023') // Reviewer independence is retained.
    const authorDraft=await create()
    await err(() => review(authorDraft.revisionId,1,author),'22023')

    for (const [label,change] of [
      ['edit',{ changeKind:'edit' }],
      ['answer',{ content:{ ...q.content,answer:((q.content.answer??q.content.correct)+1)%q.content.options.length } }],
      ['solution',{ content:{ ...q.content,solution:'Unreviewed changed solution' } }],
      ['category',{ metadata:{ ...q.metadata,category:'grammar' } }],
      ['exam',{ metadata:{ ...q.metadata,examRef:'TYT' } }],
      ['difficulty',{ metadata:{ ...q.metadata,difficulty:q.metadata.difficulty===1?2:1 } }],
    ]) {
      const bad=await create({ ...retirement,...change,summary:'Reject retirement bypass '+label })
      await review(bad.revisionId,1,reviewer1)
      await err(() => review(bad.revisionId,2,reviewer2),'22023')
      expect((await client.query('SELECT status FROM public.question_content_revisions WHERE id=$1',[bad.revisionId])).rows[0].status).toBe('stage1_approved')
    }
    // Retain a second approved base to prove stale retirement cannot publish later.
    const stale=await create()
    await review(stale.revisionId,1,reviewer1);await review(stale.revisionId,2,reviewer2)
    await review(draft.revisionId,2,reviewer2)
    expect((await client.query('SELECT public.question_revision_outcomes_valid($1) valid',[draft.revisionId])).rows[0].valid).toBe(false)
    // A state change after review cannot reuse the exception at publication.
    await client.query('BEGIN')
    await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')",[q.id])
    await client.query('UPDATE public.questions SET is_active=true WHERE id=$1',[q.id])
    await client.query('SELECT public.content_governance_clear_question_write($1)',[q.id])
    await client.query('COMMIT')
    await err(() => publish(draft.revisionId),'22023')
    await rpc('public.quarantine_question_content($1,$2,$3,$4)',[publisher,q.id,'Fixture containment restored.',randomUUID()])
    const request=randomUUID()
    expect(await publish(draft.revisionId,request)).toEqual(expect.objectContaining({ status:'published',replayed:false }))
    expect(await publish(draft.revisionId,request)).toEqual(expect.objectContaining({ status:'published',replayed:true }))
    await err(() => publish(stale.revisionId),'22023')
    const after=(await client.query('SELECT content,is_active,published_revision_id FROM public.questions WHERE id=$1',[q.id])).rows[0]
    expect(after).toEqual({ content:q.content,is_active:false,published_revision_id:draft.revisionId })
    expect((await client.query('SELECT count(*)::int n FROM public.question_outcomes WHERE question_id=$1',[q.id])).rows[0].n).toBe(0)
    expect((await client.query('SELECT count(*)::int n FROM public.question_validation_decisions WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(0)
    expect((await client.query(`SELECT has_function_privilege('anon','public.publish_question_content_revision(uuid,uuid,uuid)','EXECUTE') anon,
      has_function_privilege('authenticated','public.review_question_content_revision(uuid,uuid,smallint,text,text,uuid)','EXECUTE') authenticated,
      has_function_privilege('service_role','public.publish_question_content_revision(uuid,uuid,uuid)','EXECUTE') service`,[])).rows[0]).toEqual({ anon:false,authenticated:false,service:true })
    await client.query(sql('227_quarantined_retirement_scope.sql'))
    expect((await client.query('SELECT content,is_active,published_revision_id FROM public.questions WHERE id=$1',[q.id])).rows[0]).toEqual(after)
  }, 20_000)
  it('228: explicit owner retirement preserves source history, permission, hash, CAS, separate publish and rollback boundaries', async () => {
    const sql=name=>readFileSync(join(dirname(fileURLToPath(import.meta.url)),'..','migrations',name),'utf8')
    const before=(await client.query('SELECT count(*)::int n FROM public.question_revision_approvals')).rows[0].n
    await client.query(sql('228_ai_owner_retirement_acceptance.sql'))
    await client.query(sql('228_ai_owner_retirement_acceptance.sql'))
    expect((await client.query('SELECT count(*)::int n FROM public.question_revision_approvals')).rows[0].n).toBe(before)
    const ownerRole=randomUUID()
    await client.query("INSERT INTO public.roles(id,slug,name,is_system) VALUES($1,'owner-retirement-fixture','Owner fixture',true)",[ownerRole])
    await client.query("INSERT INTO public.role_permissions(role_id,permission) VALUES($1,'content.publish')",[ownerRole])
    const readQuestion=async id=>(await client.query(`SELECT q.*,
      jsonb_strip_nulls(jsonb_build_object('game',game,'category',category,'subcategory',subcategory,'topic',topic,'difficulty',difficulty,'levelTag',level_tag,'examRef',exam_ref,'isBoss',is_boss)) metadata,
      (SELECT COALESCE(jsonb_agg(jsonb_build_object('outcomeId',outcome_id,'weight',weight,'primary',is_primary)),'[]'::jsonb)
       FROM public.question_outcomes WHERE question_id=q.id) outcomes FROM public.questions q WHERE id=$1`,[id])).rows[0]
    const make=async(id=question,patch={})=>{const q=await readQuestion(id);return rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',
      [author,q.id,q.published_revision_id,JSON.stringify({content:q.content,metadata:q.metadata,outcomes:q.outcomes,
        source:{kind:'original',title:'Isolated retirement fixture',licenseCode:'INTERNAL',provenanceRef:'fixture:owner-retirement'},
        changeKind:'retire',summary:'Isolated explicit owner retirement fixture',...patch}),randomUUID()])}
    const evidence=async(id,reason='invalid_content',survivor=null)=>{const r=(await client.query('SELECT * FROM public.question_content_revisions WHERE id=$1',[id])).rows[0];return {version:'retirement-evidence@1',questionId:r.question_id,revisionId:r.id,contentSha256:r.content_sha256,baseRevisionId:r.base_revision_id,reason,evidenceRef:'fixture:retirement',evidenceSha256:'c'.repeat(64),survivor}}
    const preparation=async id=>({version:'ai-preparation-declaration@1',agent:'Isolated test fixture AI',evidenceRef:'fixture:retirement',evidenceSha256:'c'.repeat(64),revisionEvidenceFingerprint:(await client.query('SELECT public.question_retirement_fingerprint($1) value',[id])).rows[0].value,acknowledgesNonIndependentReview:true,acceptsResponsibility:true})
    const accept=async(id,e,p,user=author,request=randomUUID(),rationale='Actual fixture owner inspected retirement')=>rpc('public.accept_question_revision_retirement_review($1,$2,$3::jsonb,$4,$5,$6::jsonb)',[user,id,JSON.stringify(e),rationale,request,JSON.stringify(p)])
    const publish=id=>rpc('public.publish_question_content_revision($1,$2,$3)',[author,id,randomUUID()])
    const ready=async id=>(await client.query('SELECT public.question_revision_single_review_ready($1) value',[id])).rows[0].value
    // Most production candidates are active: exercise a real active->inactive transition,
    // rather than relying only on the pre-existing quarantined fixture state.
    await client.query('BEGIN')
    await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')",[question])
    await client.query('UPDATE public.questions SET is_active=true WHERE id=$1',[question])
    await client.query('SELECT public.content_governance_clear_question_write($1)',[question])
    await client.query('COMMIT')
    expect((await readQuestion(question)).is_active).toBe(true)
    const draft=await make(),e=await evidence(draft.revisionId),p=await preparation(draft.revisionId)
    await err(()=>accept(draft.revisionId,e,p),'42501')
    await client.query('INSERT INTO public.user_roles(user_id,role_id) VALUES($1,$2)',[author,ownerRole])
    await err(()=>accept(draft.revisionId,e,p,publisher),'42501')
    for(const changed of [{acceptsResponsibility:false},{acknowledgesNonIndependentReview:false},{revisionEvidenceFingerprint:'f'.repeat(64)},{evidenceSha256:'d'.repeat(64)}]) await err(()=>accept(draft.revisionId,e,{...p,...changed}),'22023')
    for(const changed of [{revisionId:randomUUID()},{baseRevisionId:randomUUID()},{contentSha256:'f'.repeat(64)},{reason:'duplicate'},{survivor:{}},{unexpected:true}]) await err(()=>accept(draft.revisionId,{...e,...changed},p),'22023')
    expect(await ready(draft.revisionId)).toBe(false)
    await err(()=>publish(draft.revisionId),'22023')
    // Content and metadata changes cannot be smuggled under a retirement label.
    const q=await readQuestion(question)
    for(const patch of [{content:{...q.content,solution:'Changed unreviewed solution'}},{metadata:{...q.metadata,difficulty:q.difficulty===1?2:1}},{changeKind:'edit',content:{...q.content,solution:'Changed edit fixture'}}]){
      const bad=await make(question,patch);const badE=await evidence(bad.revisionId),badP=await preparation(bad.revisionId);await err(()=>accept(bad.revisionId,badE,badP),'22023')
    }
    const request=randomUUID(),call='public.accept_question_revision_retirement_review($1,$2,$3::jsonb,$4,$5,$6::jsonb)'
    const [first,replay]=await concurrentReplay(call,[author,draft.revisionId,JSON.stringify(e),'Actual fixture owner inspected retirement',request,JSON.stringify(p)])
    expect(first).toMatchObject({status:'stage1_approved',acceptanceMode:'ai_assisted_owner_retirement',replayed:false})
    expect(replay.replayed).toBe(true)
    await err(()=>accept(draft.revisionId,e,p,author,request,'Different request payload'),'22023')
    expect(await ready(draft.revisionId)).toBe(true)
    expect((await readQuestion(question)).published_revision_id).toBe(q.published_revision_id)
    expect((await client.query('SELECT count(*)::int n FROM public.question_revision_approvals WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(1)
    expect((await client.query('SELECT count(*)::int n FROM public.question_validation_decisions WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(0)
    // Evidence is immutable even for the owner; source drift invalidates readiness.
    await err(()=>client.query("UPDATE public.question_revision_retirement_reviews SET acceptance_mode=acceptance_mode WHERE revision_id=$1",[draft.revisionId]),'42501')
    await client.query('BEGIN')
    await client.query("UPDATE public.question_revision_sources SET provenance_ref='fixture:changed' WHERE revision_id=$1",[draft.revisionId])
    expect(await ready(draft.revisionId)).toBe(false)
    await err(()=>client.query('SELECT public.publish_question_content_revision($1,$2,$3)',[author,draft.revisionId,randomUUID()]),'22023')
    await client.query('ROLLBACK')
    expect(await ready(draft.revisionId)).toBe(true)
    expect(await publish(draft.revisionId)).toMatchObject({status:'published'})
    expect(await readQuestion(question)).toMatchObject({content:q.content,is_active:false,published_revision_id:draft.revisionId})
    const history=(await client.query('SELECT * FROM public.question_revision_retirement_reviews WHERE revision_id=$1',[draft.revisionId])).rows[0]
    expect(history.ai_preparation.acceptsResponsibility).toBe(true)
    expect((await client.query("SELECT public_reason FROM public.question_governance_events WHERE revision_id=$1 AND event_type='published'",[draft.revisionId])).rows[0].public_reason).toContain('not independent review')
    // Duplicate evidence pins a distinct survivor, its current base and exact content.
    const duplicate=await make(),survivor=await readQuestion(candidateQuestion)
    const survivorPin={questionId:survivor.id,publishedRevisionId:survivor.published_revision_id,contentSha256:(await client.query("SELECT encode(extensions.digest(content::text,'sha256'),'hex') value FROM public.questions WHERE id=$1",[survivor.id])).rows[0].value}
    const dupE=await evidence(duplicate.revisionId,'duplicate',survivorPin),dupP=await preparation(duplicate.revisionId)
    for(const change of [{questionId:question},{publishedRevisionId:randomUUID()},{contentSha256:'f'.repeat(64)}]) await err(()=>accept(duplicate.revisionId,{...dupE,survivor:{...survivorPin,...change}},dupP),'22023')
    await accept(duplicate.revisionId,dupE,dupP);expect(await ready(duplicate.revisionId)).toBe(true)
    // Simultaneously retiring the protected survivor through this path is forbidden.
    const protectedDraft=await make(candidateQuestion),protectedE=await evidence(protectedDraft.revisionId),protectedP=await preparation(protectedDraft.revisionId)
    await err(()=>accept(protectedDraft.revisionId,protectedE,protectedP),'22023')
    await client.query('BEGIN')
    await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')",[survivor.id])
    await client.query("UPDATE public.questions SET content=content||jsonb_build_object('solution','Changed survivor') WHERE id=$1",[survivor.id])
    await client.query('SELECT public.content_governance_clear_question_write($1)',[survivor.id])
    expect(await ready(duplicate.revisionId)).toBe(false)
    await err(()=>client.query('SELECT public.publish_question_content_revision($1,$2,$3)',[author,duplicate.revisionId,randomUUID()]),'22023')
    await client.query('ROLLBACK')
    expect(await ready(duplicate.revisionId)).toBe(true)
    // A different fully privileged account still cannot accept the author's own draft.
    await client.query("INSERT INTO public.role_permissions(role_id,permission) VALUES($1,'content.prepare'),($1,'content.review.stage1')",[ownerRole])
    await client.query('INSERT INTO public.user_roles(user_id,role_id) VALUES($1,$2)',[learner,ownerRole])
    const foreign=await make(),foreignE=await evidence(foreign.revisionId),foreignP=await preparation(foreign.revisionId)
    await err(()=>accept(foreign.revisionId,foreignE,foreignP,learner),'22023')
    // A valid acceptance cannot be reused after another base wins publication.
    await client.query('BEGIN')
    await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')",[question])
    await client.query('UPDATE public.questions SET published_revision_id=$2 WHERE id=$1',[question,foreign.revisionId])
    await client.query('SELECT public.content_governance_clear_question_write($1)',[question])
    expect(await ready(duplicate.revisionId)).toBe(false)
    await err(()=>client.query('SELECT public.publish_question_content_revision($1,$2,$3)',[author,duplicate.revisionId,randomUUID()]),'22023')
    await client.query('ROLLBACK')
    // Source presence alone is insufficient if provenance is still a legacy marker.
    const missing=await make(question,{source:{kind:'original',title:'Fixture incomplete provenance',licenseCode:'INTERNAL'}})
    const missingE=await evidence(missing.revisionId),missingP=await preparation(missing.revisionId)
    await err(()=>accept(missing.revisionId,missingE,missingP),'22023')
    // The accepted survivor row remains locked through publication's readiness check.
    const other=new pg.Client({connectionString:url});await other.connect()
    try{
      await client.query('BEGIN')
      await client.query('SELECT public.publish_question_content_revision($1,$2,$3)',[author,duplicate.revisionId,randomUUID()])
      await other.query("SET lock_timeout='100ms'")
      await err(()=>other.query('SELECT id FROM public.questions WHERE id=$1 FOR UPDATE',[survivor.id]),'55P03')
    }finally{await client.query('ROLLBACK');await other.end()}
    // The unchanged already-inactive, unmapped 227 path still works without invented outcomes.
    const inactive=await make(ydtQuestion),inactiveE=await evidence(inactive.revisionId),inactiveP=await preparation(inactive.revisionId)
    expect((await readQuestion(ydtQuestion)).is_active).toBe(false)
    // No broad exception for active unmapped questions or partial invalid mappings.
    await client.query('BEGIN')
    await client.query("SELECT public.content_governance_authorize_question_write($1,'publish')",[ydtQuestion])
    await client.query('UPDATE public.questions SET is_active=true WHERE id=$1',[ydtQuestion])
    await client.query('SELECT public.content_governance_clear_question_write($1)',[ydtQuestion])
    expect((await client.query('SELECT public.question_retirement_evidence_valid($1,$2::jsonb) value',[inactive.revisionId,JSON.stringify(inactiveE)])).rows[0].value).toBe(false)
    await client.query('ROLLBACK')
    await client.query('BEGIN')
    // Withdraw the node behind an existing valid, nonempty mapping. Inactivity is not a bypass for partial/invalid mappings.
    expect((await client.query('SELECT count(*)::int n FROM public.question_revision_outcomes WHERE revision_id=$1',[foreign.revisionId])).rows[0].n).toBeGreaterThan(0)
    await client.query('UPDATE public.curriculum_nodes SET is_active=false WHERE id IN (SELECT o.node_id FROM public.question_revision_outcomes ro JOIN public.curriculum_outcomes o ON o.id=ro.outcome_id WHERE ro.revision_id=$1)',[foreign.revisionId])
    expect((await client.query('SELECT public.question_retirement_evidence_valid($1,$2::jsonb) value',[foreign.revisionId,JSON.stringify(foreignE)])).rows[0].value).toBe(false)
    await client.query('ROLLBACK')
    await accept(inactive.revisionId,inactiveE,inactiveP);expect(await ready(inactive.revisionId)).toBe(true)
    // Rollback disables new and pending owner acceptances without erasing history.
    await client.query(readFileSync(join(dirname(fileURLToPath(import.meta.url)),'..','rollback','228_ai_owner_retirement_acceptance.sql'),'utf8'))
    expect(await ready(inactive.revisionId)).toBe(false)
    await err(()=>accept(inactive.revisionId,inactiveE,inactiveP),'42501')
    expect((await client.query('SELECT * FROM public.question_revision_retirement_reviews WHERE revision_id=$1',[draft.revisionId])).rows[0]).toEqual(history)
    await client.query(sql('228_ai_owner_retirement_acceptance.sql'))
    expect(await ready(inactive.revisionId)).toBe(true)
    for(const role of ['anon','authenticated']){
      expect((await client.query("SELECT has_function_privilege($1,'public.accept_question_revision_retirement_review(uuid,uuid,jsonb,text,uuid,jsonb)','EXECUTE') allowed",[role])).rows[0].allowed).toBe(false)
      expect((await client.query("SELECT has_table_privilege($1,'public.question_revision_retirement_reviews','SELECT,INSERT,UPDATE,DELETE') allowed",[role])).rows[0].allowed).toBe(false)
    }
  },60_000)
  it('232: preparer withdraws own unpublished draft; review, approval and publish rules stay intact', async () => {
    const sql=name=>readFileSync(join(dirname(fileURLToPath(import.meta.url)),'..','migrations',name),'utf8')
    await client.query(sql('232_question_revision_author_withdraw.sql'))
    await client.query(sql('232_question_revision_author_withdraw.sql'))
    const base=(await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0].published_revision_id
    const status=async id=>(await client.query('SELECT status FROM public.question_content_revisions WHERE id=$1',[id])).rows[0].status
    const withdraw=(user,id,request=randomUUID(),why='duplicate draft')=>rpc('public.withdraw_question_content_revision($1,$2,$3,$4)',[user,id,why,request])
    const approvals=async id=>(await client.query('SELECT count(*)::int n FROM public.question_revision_approvals WHERE revision_id=$1',[id])).rows[0].n
    const draft=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,base,JSON.stringify(payload(2)),randomUUID()])
    // The self-review rule is unchanged: the author still cannot approve or reject through review.
    await err(()=>rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[author,draft.revisionId,1,'approved','self',randomUUID()]),'22023')
    // Someone else cannot withdraw the author's draft; invalid input is refused.
    await err(()=>withdraw(reviewer1,draft.revisionId),'22023')
    await err(()=>withdraw(author,draft.revisionId,randomUUID(),' '),'22023')
    await err(()=>withdraw(legacyLearner,draft.revisionId),'42501')
    expect(await status(draft.revisionId)).toBe('draft')
    const request=randomUUID()
    const [first,replay]=await concurrentReplay('public.withdraw_question_content_revision($1,$2,$3,$4)',[author,draft.revisionId,'duplicate draft',request])
    expect(first).toMatchObject({revisionId:draft.revisionId,status:'rejected',withdrawn:true,replayed:false})
    expect(replay.replayed).toBe(true)
    await err(()=>withdraw(author,draft.revisionId,request,'different payload'),'22023')
    expect(await status(draft.revisionId)).toBe('rejected')
    expect(await approvals(draft.revisionId)).toBe(0)
    await err(()=>withdraw(author,draft.revisionId),'22023')
    await err(()=>rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer1,draft.revisionId,1,'approved','closed',randomUUID()]),'22023')
    // stage1_approved may still be withdrawn; stage2_approved and published may not.
    const s1=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,base,JSON.stringify(payload(3)),randomUUID()])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer1,s1.revisionId,1,'approved','ok',randomUUID()])
    expect(await withdraw(author,s1.revisionId)).toMatchObject({status:'rejected'})
    const s2=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,base,JSON.stringify(payload(0)),randomUUID()])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer1,s2.revisionId,1,'approved','ok',randomUUID()])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer2,s2.revisionId,2,'approved','ok',randomUUID()])
    await err(()=>withdraw(author,s2.revisionId),'22023')
    expect(await status(s2.revisionId)).toBe('stage2_approved')
    await err(()=>withdraw(author,base),'22023')
    expect((await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0].published_revision_id).toBe(base)
    for(const role of ['anon','authenticated']) expect((await client.query("SELECT has_function_privilege($1,'public.withdraw_question_content_revision(uuid,uuid,text,uuid)','EXECUTE') allowed",[role])).rows[0].allowed).toBe(false)
    await client.query(readFileSync(join(dirname(fileURLToPath(import.meta.url)),'..','rollback','232_question_revision_author_withdraw.sql'),'utf8'))
    expect((await client.query("SELECT to_regprocedure('public.withdraw_question_content_revision(uuid,uuid,text,uuid)') fn")).rows[0].fn).toBeNull()
    expect(await status(draft.revisionId)).toBe('rejected')
    await client.query(sql('232_question_revision_author_withdraw.sql'))
  },30_000)

  it('233: single authority publishes an unpublished draft with rationale; other paths unchanged', async () => {
    const dir=dirname(fileURLToPath(import.meta.url))
    const sql=name=>readFileSync(join(dir,'..','migrations',name),'utf8')
    const publishSrc=async()=>(await client.query("SELECT md5(prosrc) m FROM pg_proc WHERE oid='public.publish_question_content_revision(uuid,uuid,uuid)'::regprocedure")).rows[0].m
    const before=await publishSrc()
    await client.query(sql('233_question_revision_single_authority_publish.sql'))
    await client.query(sql('233_question_revision_single_authority_publish.sql'))
    const live=async()=>(await client.query('SELECT content,published_revision_id FROM public.questions WHERE id=$1',[question])).rows[0]
    const status=async id=>(await client.query('SELECT status FROM public.question_content_revisions WHERE id=$1',[id])).rows[0].status
    const byAuthority=(user,id,request=randomUUID(),why='answer key verified')=>rpc('public.publish_question_content_revision_by_authority($1,$2,$3,$4)',[user,id,why,request])
    const base=(await live()).published_revision_id
    const draft=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,base,JSON.stringify(payload(2)),randomUUID()])
    const stale=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,base,JSON.stringify(payload(3)),randomUUID()])
    // Plain publish of an unreviewed draft is still refused.
    await err(()=>rpc('public.publish_question_content_revision($1,$2,$3)',[publisher,draft.revisionId,randomUUID()]),'22023')
    await err(()=>byAuthority(legacyLearner,draft.revisionId),'42501')
    await err(()=>byAuthority(reviewer1,draft.revisionId),'42501')
    await err(()=>byAuthority(publisher,draft.revisionId,randomUUID(),' '),'22023')
    expect(await status(draft.revisionId)).toBe('draft')
    expect((await live()).published_revision_id).toBe(base)
    const request=randomUUID()
    const first=await byAuthority(publisher,draft.revisionId,request)
    expect(first).toMatchObject({revisionId:draft.revisionId,status:'published',singleAuthority:true,replayed:false})
    expect((await byAuthority(publisher,draft.revisionId,request)).replayed).toBe(true)
    await err(()=>byAuthority(publisher,draft.revisionId,request,'different'),'22023')
    expect(await status(draft.revisionId)).toBe('published')
    expect(await status(base)).toBe('superseded')
    const now=await live(); expect(now.published_revision_id).toBe(draft.revisionId); expect(now.content.answer).toBe(2)
    const rec=(await client.query('SELECT actor_id,rationale FROM public.question_revision_authority_publishes WHERE revision_id=$1',[draft.revisionId])).rows
    expect(rec).toEqual([{actor_id:publisher,rationale:'answer key verified'}])
    const ev=(await client.query("SELECT public_reason FROM public.question_governance_events WHERE revision_id=$1 AND event_type='published'",[draft.revisionId])).rows
    expect(ev).toEqual([{public_reason:'Single authority publish; no independent review'}])
    expect((await client.query('SELECT count(*)::int n FROM public.question_revision_approvals WHERE revision_id=$1',[draft.revisionId])).rows[0].n).toBe(0)
    await err(()=>client.query('UPDATE public.question_revision_authority_publishes SET rationale=$2 WHERE revision_id=$1',[draft.revisionId,'x']),'42501')
    await err(()=>client.query('DELETE FROM public.question_revision_authority_publishes WHERE revision_id=$1',[draft.revisionId]),'42501')
    // Published, stale and rejected revisions cannot use the path.
    await err(()=>byAuthority(publisher,draft.revisionId),'22023')
    await err(()=>byAuthority(publisher,stale.revisionId),'22023')
    expect(await status(stale.revisionId)).toBe('draft')
    expect((await client.query('SELECT count(*)::int n FROM public.question_revision_authority_publishes WHERE revision_id=$1',[stale.revisionId])).rows[0].n).toBe(0)
    // stage1_approved drafts may also be published by the authority.
    const s1=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,question,draft.revisionId,JSON.stringify(payload(1)),randomUUID()])
    await rpc('public.review_question_content_revision($1,$2,$3::smallint,$4,$5,$6)',[reviewer1,s1.revisionId,1,'approved','ok',randomUUID()])
    expect(await byAuthority(publisher,s1.revisionId)).toMatchObject({status:'published'})
    expect((await live()).published_revision_id).toBe(s1.revisionId)
    for(const role of ['anon','authenticated']) expect((await client.query("SELECT has_function_privilege($1,'public.publish_question_content_revision_by_authority(uuid,uuid,text,uuid)','EXECUTE') allowed",[role])).rows[0].allowed).toBe(false)
    for(const role of ['anon','authenticated','service_role']) expect((await client.query("SELECT has_table_privilege($1,'public.question_revision_authority_publishes','SELECT') allowed",[role])).rows[0].allowed).toBe(false)
    await client.query(readFileSync(join(dir,'..','rollback','233_question_revision_single_authority_publish.sql'),'utf8'))
    expect((await client.query("SELECT to_regprocedure('public.publish_question_content_revision_by_authority(uuid,uuid,text,uuid)') fn")).rows[0].fn).toBeNull()
    expect(await publishSrc()).toBe(before)
    await client.query(sql('233_question_revision_single_authority_publish.sql'))
  },30_000)
  it('234: single authority publishes a governed TYT math draft; trigger rollback restores the 23514 refusal', async () => {
    const dir=dirname(fileURLToPath(import.meta.url))
    const sql=name=>readFileSync(join(dir,'..','migrations',name),'utf8')
    const trgSrc=async()=>(await client.query("SELECT md5(prosrc) m FROM pg_proc WHERE oid='public.trg_sync_taxonomy_auto_question_outcomes()'::regprocedure")).rows[0].m
    await client.query(sql('20261011124426_governed_math_outcome_projection.sql'))
    // The shared fixture never attached the 096 trigger; attach it here the way 096 does.
    await client.query('DROP TRIGGER IF EXISTS trg_sync_taxonomy_auto_question_outcomes ON public.questions; CREATE TRIGGER trg_sync_taxonomy_auto_question_outcomes AFTER INSERT OR UPDATE OF game,exam_ref,category,is_active ON public.questions FOR EACH ROW EXECUTE FUNCTION public.trg_sync_taxonomy_auto_question_outcomes()')
    const governed=await trgSrc()
    const mathQ=(await client.query("SELECT id,published_revision_id FROM public.questions WHERE game='matematik' AND exam_ref='TYT' AND category='Registry'")).rows[0]
    const mathOutcome=(await client.query("SELECT id FROM public.curriculum_outcomes WHERE code='MAT-REG-01'")).rows[0].id
    const tyt=answer=>({ content:{ question:'3 + 4 kac eder?', options:['6','7','8','9','10'], answer, solution:'Yedi.' }, metadata:{ game:'matematik', category:'Registry', difficulty:2, examRef:'TYT' }, outcomes:[{ outcomeId:mathOutcome, weight:1, primary:true }], source:{ kind:'original', title:'TYT fixture', licenseCode:'INTERNAL' }, changeKind:'correct_answer', summary:'TYT key fix' })
    const byAuthority=(id,request=randomUUID())=>rpc('public.publish_question_content_revision_by_authority($1,$2,$3,$4)',[publisher,id,'answer key verified',request])
    const live=async()=>(await client.query('SELECT published_revision_id FROM public.questions WHERE id=$1',[mathQ.id])).rows[0].published_revision_id
    const d1=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,mathQ.id,mathQ.published_revision_id,JSON.stringify(tyt(1)),randomUUID()])
    // Before 234 the governed TYT trigger refuses the draft branch and the whole call rolls back.
    await err(()=>byAuthority(d1.revisionId),'23514')
    expect(await live()).toBe(mathQ.published_revision_id)
    expect((await client.query('SELECT count(*)::int n FROM public.question_revision_authority_publishes WHERE revision_id=$1',[d1.revisionId])).rows[0].n).toBe(0)
    await client.query(sql('234_authority_publish_governed_tyt_outcomes.sql'))
    await client.query(sql('234_authority_publish_governed_tyt_outcomes.sql'))
    expect(await byAuthority(d1.revisionId)).toMatchObject({ status:'published', singleAuthority:true })
    expect(await live()).toBe(d1.revisionId)
    expect((await client.query('SELECT outcome_id,is_primary FROM public.question_outcomes WHERE question_id=$1',[mathQ.id])).rows).toEqual([{ outcome_id:mathOutcome, is_primary:true }])
    // A draft without an authority row still cannot reach the governed UPDATE through plain publish.
    const d2=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,mathQ.id,d1.revisionId,JSON.stringify(tyt(2)),randomUUID()])
    await err(()=>rpc('public.publish_question_content_revision($1,$2,$3)',[publisher,d2.revisionId,randomUUID()]),'22023')
    for(const role of ['anon','authenticated','service_role']) expect((await client.query("SELECT has_function_privilege($1,'public.trg_sync_taxonomy_auto_question_outcomes()','EXECUTE') allowed",[role])).rows[0].allowed).toBe(false)
    await client.query(readFileSync(join(dir,'..','rollback','234_authority_publish_governed_tyt_outcomes.sql'),'utf8'))
    expect(await trgSrc()).toBe(governed)
    await err(()=>byAuthority(d2.revisionId),'23514')
    expect(await live()).toBe(d1.revisionId)
    await client.query('DROP TRIGGER trg_sync_taxonomy_auto_question_outcomes ON public.questions')
  },30_000)
  it('235: difficulty-only reclassification carries the @2 decision, changes nothing else and refuses bound evidence', async () => {
    const dir=dirname(fileURLToPath(import.meta.url))
    const sql=name=>readFileSync(join(dir,'..','migrations',name),'utf8')
    const one=async(text,values=[])=>(await client.query(text,values)).rows[0]
    await client.query(sql('231_revision_bound_tyt_quality_policy.sql'))
    await client.query(sql('234_authority_publish_governed_tyt_outcomes.sql'))
    await client.query('DROP TRIGGER IF EXISTS trg_sync_taxonomy_auto_question_outcomes ON public.questions; CREATE TRIGGER trg_sync_taxonomy_auto_question_outcomes AFTER INSERT OR UPDATE OF game,exam_ref,category,is_active ON public.questions FOR EACH ROW EXECUTE FUNCTION public.trg_sync_taxonomy_auto_question_outcomes()')
    // 205 ve 216 bu fiksturde yok; engel sorgusunun okudugu sutunla dikis.
    await client.query('CREATE TABLE IF NOT EXISTS public.question_revision_exam_role_candidates(revision_id uuid NOT NULL); CREATE TABLE IF NOT EXISTS public.social_discovery_pack_candidates(revision_id uuid NOT NULL)')
    await client.query(sql('235_question_difficulty_reclassification.sql'))
    await client.query(sql('235_question_difficulty_reclassification.sql'))
    await client.query("INSERT INTO public.role_permissions(role_id,permission) SELECT ur.role_id,'content.prepare' FROM public.user_roles ur WHERE ur.user_id=$1 ON CONFLICT DO NOTHING",[publisher])
    const runtimeBefore=await one('SELECT enforce_publish_gate,required_policy_version FROM public.question_validation_runtime WHERE singleton')
    await client.query("UPDATE public.question_validation_runtime SET enforce_publish_gate=true,required_policy_version='question-quality@2' WHERE singleton")

    const mathOutcome=(await one("SELECT id FROM public.curriculum_outcomes WHERE code='MAT-REG-01'")).id
    const live=id=>one('SELECT * FROM public.questions WHERE id=$1',[id])
    const decide=async(id,verdict='APPROVED',policy='question-quality@2',at='now()')=>client.query(`INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,blind_consensus_index,blind_agreement_ratio,run_id,decided_at)
      SELECT question_id,id,content_sha256,$2,$3,'[]','fixture audit',1,1,gen_random_uuid(),${at} FROM public.question_content_revisions WHERE id=$1`,[id,policy,verdict])
    const makeQuestion=async(text,difficulty=5)=>{
      const created=await rpc('public.create_governed_question($1,$2::jsonb,$3)',[author,JSON.stringify({ content:{ question:text, options:['6','7','8','9','10'], answer:1, solution:'Yedi.' }, metadata:{ game:'matematik', category:'Registry', topic:'Sayilar', difficulty, examRef:'TYT' }, outcomes:[{ outcomeId:mathOutcome, weight:1, primary:true }], source:{ kind:'original', title:'TYT fixture', licenseCode:'INTERNAL' }, changeKind:'create', summary:'fixture' }),randomUUID()])
      await decide(created.revisionId)
      await rpc('public.publish_question_content_revision_by_authority($1,$2,$3,$4)',[publisher,created.revisionId,'fixture publish',randomUUID()])
      return { id:created.questionId, base:created.revisionId }
    }
    const sha='a'.repeat(64)
    const CALL='public.publish_question_difficulty_reclassification($1,$2,$3,$4::smallint,$5,$6,$7,$8)'
    const args=(q,difficulty,over={})=>[over.user??publisher,q.id,over.base??q.base,difficulty,over.rubric??'difficulty-rubric@1',over.sha??sha,over.why??'uc model ortancasi 2',over.request??randomUUID()]
    const reclassify=(q,difficulty,over)=>rpc(CALL,args(q,difficulty,over))
    const preview=async(q,difficulty=2)=>(await rpc('public.preview_question_difficulty_reclassification($1,$2::jsonb)',[publisher,JSON.stringify([{ questionId:q.id, baseRevisionId:q.base, difficulty }])]))[0].blocker
    const blocked=async(q,code,difficulty=2)=>{
      expect(await preview(q,difficulty)).toBe(code)
      let caught; try { await reclassify(q,difficulty) } catch(e){ caught=e }
      expect(caught?.code).toBe('22023'); expect(caught?.message).toContain(`blocked: ${code}`)
    }

    // Basarili yol: kapi acikken yalniz zorluk, XP tabani ve revizyon degisir.
    const a=await makeQuestion('3 + 4 kac eder? (A)')
    const before=await live(a.id)
    expect(await preview(a)).toBeNull()
    const request=randomUUID()
    const [first,replay]=await concurrentReplay(CALL,args(a,2,{ request }))
    expect(first).toMatchObject({ questionId:a.id, oldDifficulty:5, newDifficulty:2, status:'published', replayed:false })
    expect(replay).toMatchObject({ revisionId:first.revisionId, replayed:true })
    await err(()=>reclassify(a,3,{ request }),'22023')
    const after=await live(a.id)
    const volatileKeys=['difficulty','base_points','published_revision_id','updated_at']
    const rest=row=>Object.fromEntries(Object.entries(row).filter(([key])=>!volatileKeys.includes(key)))
    expect(rest(after)).toEqual(rest(before))
    expect(after).toMatchObject({ difficulty:2, published_revision_id:first.revisionId })
    const pair=(await client.query('SELECT * FROM public.question_content_revisions WHERE id=ANY($1) ORDER BY revision_no',[[a.base,first.revisionId]])).rows
    const revisionRest=({ game,category,subcategory,topic,level_tag,exam_ref,is_boss,content,content_sha256 })=>({ game,category,subcategory,topic,level_tag,exam_ref,is_boss,content,content_sha256 })
    expect(revisionRest(pair[1])).toEqual(revisionRest(pair[0]))
    expect(pair.map(row=>[row.status,row.difficulty])).toEqual([['superseded',5],['published',2]])
    expect((await client.query('SELECT outcome_id,is_primary FROM public.question_outcomes WHERE question_id=$1',[a.id])).rows).toEqual([{ outcome_id:mathOutcome, is_primary:true }])
    const decision=await one('SELECT * FROM public.question_validation_decisions WHERE revision_id=$1',[first.revisionId])
    const origin=await one('SELECT * FROM public.question_validation_decisions WHERE revision_id=$1',[a.base])
    expect(decision).toMatchObject({ verdict:'APPROVED', policy_version:'question-quality@2', run_id:origin.run_id })
    expect(decision.rationale).toContain(`Carried over from revision ${a.base}`)
    expect(decision.rationale).toContain('does not validate difficulty')
    expect(await one('SELECT base_revision_id,old_difficulty,new_difficulty,rubric_version,grading_sha256,published_by FROM public.question_difficulty_reclassifications WHERE revision_id=$1',[first.revisionId]))
      .toEqual({ base_revision_id:a.base, old_difficulty:5, new_difficulty:2, rubric_version:'difficulty-rubric@1', grading_sha256:sha, published_by:publisher })
    for(const statement of ['UPDATE public.question_difficulty_reclassifications SET new_difficulty=3','DELETE FROM public.question_difficulty_reclassifications']) await err(()=>client.query(statement),'42501')
    // Geri alma ayni yoldan ters yonde calisir.
    const undone=await reclassify({ id:a.id, base:first.revisionId },5)
    expect(await live(a.id)).toMatchObject({ difficulty:5, published_revision_id:undone.revisionId })

    // Yetki ve bicim.
    const b=await makeQuestion('3 + 4 kac eder? (B)')
    await err(()=>reclassify(b,2,{ user:reviewer1 }),'42501')
    await err(()=>reclassify(b,2,{ user:legacyLearner }),'42501')
    await err(()=>rpc('public.preview_question_difficulty_reclassification($1,$2::jsonb)',[legacyLearner,'[{}]']),'42501')
    await err(()=>rpc('public.preview_question_difficulty_reclassification($1,$2::jsonb)',[publisher,'[]']),'22023')
    await err(()=>rpc('public.preview_question_difficulty_reclassification($1,$2::jsonb)',[publisher,JSON.stringify([{ questionId:'x', baseRevisionId:b.base, difficulty:2 }])]),'22023')
    for(const over of [{ rubric:'v1' },{ sha:'x' },{ why:' ' },{ why:'x'.repeat(801) }]) await err(()=>reclassify(b,2,over),'22023')
    // En uzun gecerli gerekce 233'un 1000 karakter sinirina takilmaz; islem geri alinir.
    await client.query('BEGIN'); await client.query(`SELECT ${CALL}`,args(b,2,{ why:'x'.repeat(800) })); await client.query('ROLLBACK')

    // Engeller: onizleme ve yayin ayni kodu verir, hicbir satir yazilmaz.
    const counts=()=>one(`SELECT (SELECT count(*)::int FROM public.question_content_revisions) r,(SELECT count(*)::int FROM public.question_difficulty_reclassifications) l,
      (SELECT count(*)::int FROM public.question_validation_decisions) d,(SELECT count(*)::int FROM public.question_revision_authority_publishes) a`)
    const stable=await counts()
    await blocked(b,'same_difficulty',5)
    await blocked(b,'invalid_difficulty',6)
    await blocked({ id:randomUUID(), base:b.base },'unknown_question')
    await blocked({ id:b.id, base:a.base },'stale_base')
    const temporarily=async(change,code)=>{
      await client.query('BEGIN')
      try {
        for(const [text,values] of change) await client.query(text,values)
        expect((await one('SELECT public.question_difficulty_reclassification_blocker($1,$2,2::smallint) v',[b.id,b.base])).v).toBe(code)
        await err(()=>client.query(`SELECT ${CALL}`,args(b,2)),'22023')
      } finally { await client.query('ROLLBACK') }
    }
    const write=(text)=>[['SELECT public.content_governance_authorize_question_write($1,$2)',[b.id,'publish']],[text,[b.id]],['SELECT public.content_governance_clear_question_write($1)',[b.id]]]
    await temporarily(write('UPDATE public.questions SET is_active=false WHERE id=$1'),'inactive')
    await temporarily(write("UPDATE public.questions SET topic='Baska' WHERE id=$1"),'live_revision_drift')
    await temporarily([['UPDATE public.question_outcomes SET weight=0.5 WHERE question_id=$1',[b.id]]],'outcome_mapping_drift')
    await temporarily([['ALTER TABLE public.question_revision_outcomes DISABLE TRIGGER USER',[]],['DELETE FROM public.question_revision_outcomes WHERE revision_id=$1',[b.base]],['DELETE FROM public.question_outcomes WHERE question_id=$1',[b.id]]],'evidence_incomplete')
    await temporarily([['ALTER TABLE public.question_content_revisions DISABLE TRIGGER USER',[]],["UPDATE public.question_content_revisions SET content_sha256=repeat('f',64) WHERE id=$1",[b.base]]],'content_hash_mismatch')
    // Eski soru: revizyonda esleme yok, canlida var. Yol acik, canli esleme aynen kalir; karar ozeti eski serilestirmeden farkli olabilir.
    await client.query('BEGIN')
    try {
      await client.query('ALTER TABLE public.question_revision_outcomes DISABLE TRIGGER USER')
      await client.query('DELETE FROM public.question_revision_outcomes WHERE revision_id=$1',[b.base])
      await client.query('ALTER TABLE public.question_revision_outcomes ENABLE TRIGGER USER')
      await client.query("UPDATE public.question_validation_decisions SET content_sha256=repeat('e',64) WHERE revision_id=$1",[b.base])
      const mapping=async()=>(await client.query('SELECT outcome_id,weight,is_primary FROM public.question_outcomes WHERE question_id=$1',[b.id])).rows
      const mapped=await mapping(); expect(mapped).toHaveLength(1)
      expect((await one(`SELECT ${CALL} AS result`,args(b,2))).result).toMatchObject({ newDifficulty:2 })
      expect(await mapping()).toEqual(mapped)
    } finally { await client.query('ROLLBACK') }
    await temporarily([["INSERT INTO public.question_revision_approvals(revision_id,stage,reviewer_id,decision,rationale) VALUES($1,1,$2,'approved','ok')",[b.base,reviewer1]]],'revision_bound_acceptance')
    await temporarily([['INSERT INTO public.question_revision_exam_role_candidates(revision_id) VALUES($1)',[b.base]]],'revision_bound_acceptance')
    await temporarily([['INSERT INTO public.social_discovery_pack_candidates(revision_id) VALUES($1)',[b.base]]],'revision_bound_acceptance')
    await temporarily([["UPDATE public.question_validation_decisions SET verdict='NEEDS_REVIEW' WHERE revision_id=$1",[b.base]]],'quality_not_approved')
    await temporarily([['DELETE FROM public.question_validation_decisions WHERE revision_id=$1',[b.base]]],'quality_not_approved')
    // Baglantisiz @5 karari: 231 cozucusu NULL doner, eski @2 onayi kullanilamaz.
    await temporarily([["INSERT INTO public.question_validation_decisions(question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,run_id,decided_at) SELECT question_id,id,content_sha256,'question-quality@5','APPROVED','[]','x',gen_random_uuid(),now() FROM public.question_content_revisions WHERE id=$1",[b.base]]],'revision_bound_policy')
    const draft=await rpc('public.create_question_content_revision($1,$2,$3,$4::jsonb,$5)',[author,b.id,b.base,JSON.stringify({ content:{ question:'3 + 4 kac eder? (B2)', options:['6','7','8','9','10'], answer:1, solution:'Yedi.' }, metadata:{ game:'matematik', category:'Registry', difficulty:5, examRef:'TYT' }, outcomes:[{ outcomeId:mathOutcome, weight:1, primary:true }], source:{ kind:'original', title:'TYT fixture', licenseCode:'INTERNAL' }, changeKind:'edit', summary:'open' }),randomUUID()])
    await blocked(b,'open_draft')
    await rpc('public.withdraw_question_content_revision($1,$2,$3,$4)',[author,draft.revisionId,'fixture',randomUUID()])
    expect(await counts()).toEqual({ ...stable, r:stable.r+1 })
    await blocked({ id:question, base:(await live(question)).published_revision_id },'out_of_scope')

    // Es zamanlilik: farkli sorular kilitlenme uretmez; ayni sorunun ikinci istegi bayat tabanla reddedilir.
    const c=await makeQuestion('3 + 4 kac eder? (C)')
    const left=new pg.Client({ connectionString:url }),right=new pg.Client({ connectionString:url })
    await Promise.all([left.connect(),right.connect()])
    try {
      await Promise.all([left.query('SET ROLE service_role'),right.query('SET ROLE service_role')])
      const pid=(await right.query('SELECT pg_backend_pid() pid')).rows[0].pid
      const waits=async()=>{ for(let i=0;i<100;i+=1){ if((await one('SELECT cardinality(pg_blocking_pids($1)) n',[pid])).n>0) return true; await new Promise(done=>setTimeout(done,20)) } return false }
      await left.query('BEGIN')
      await left.query(`SELECT ${CALL}`,args(b,3))
      const other=right.query(`SELECT ${CALL} AS result`,args(c,1))
      expect(await waits()).toBe(true)
      await left.query('COMMIT')
      expect((await other).rows[0].result).toMatchObject({ newDifficulty:1 })
      const fresh=(await live(c.id)).published_revision_id
      await left.query('BEGIN')
      await left.query(`SELECT ${CALL}`,args({ id:c.id, base:fresh },2))
      const loser=right.query(`SELECT ${CALL}`,args({ id:c.id, base:fresh },3)).then(()=>null,error=>error)
      expect(await waits()).toBe(true)
      await left.query('COMMIT')
      expect((await loser)?.message).toContain('stale_base')
      expect((await live(c.id)).difficulty).toBe(2)
      // Asil yaris: iki islem de ayni anda baslar.
      const d=await makeQuestion('3 + 4 kac eder? (D)'),e=await makeQuestion('3 + 4 kac eder? (E)')
      const race=await Promise.allSettled([left.query(`SELECT ${CALL}`,args(d,1)),right.query(`SELECT ${CALL}`,args(e,1))])
      expect(race.map(result=>result.status)).toEqual(['fulfilled','fulfilled'])
    } finally { await Promise.allSettled([left.query('ROLLBACK'),right.query('ROLLBACK')]); await Promise.all([left.end(),right.end()]) }

    // Yetkiler.
    const publishFn='public.publish_question_difficulty_reclassification(uuid,uuid,uuid,smallint,text,text,text,uuid)'
    const can=async(role,fn)=>(await one("SELECT has_function_privilege($1,$2,'EXECUTE') v",[role,fn])).v
    for(const role of ['anon','authenticated']) for(const fn of [publishFn,'public.preview_question_difficulty_reclassification(uuid,jsonb)']) expect(await can(role,fn)).toBe(false)
    expect(await can('service_role',publishFn)).toBe(true)
    expect(await can('service_role','public.question_difficulty_reclassification_blocker(uuid,uuid,smallint)')).toBe(false)
    for(const role of ['anon','authenticated','service_role']) expect((await one("SELECT has_table_privilege($1,'public.question_difficulty_reclassifications','SELECT,INSERT,UPDATE,DELETE') v",[role])).v).toBe(false)

    // Rollback yolu kapatir, kaydi ve yayimlanmis seviyeyi korur.
    const ledger=(await one('SELECT count(*)::int n FROM public.question_difficulty_reclassifications')).n
    await client.query(readFileSync(join(dir,'..','rollback','235_question_difficulty_reclassification.sql'),'utf8'))
    expect((await one('SELECT to_regprocedure($1) fn',[publishFn])).fn).toBeNull()
    expect((await one('SELECT count(*)::int n FROM public.question_difficulty_reclassifications')).n).toBe(ledger)
    expect((await live(c.id)).difficulty).toBe(2)
    await client.query(sql('235_question_difficulty_reclassification.sql'))
    await client.query('UPDATE public.question_validation_runtime SET enforce_publish_gate=$1,required_policy_version=$2 WHERE singleton',[runtimeBefore.enforce_publish_gate,runtimeBefore.required_policy_version])
    await client.query('DROP TRIGGER trg_sync_taxonomy_auto_question_outcomes ON public.questions')
  },60_000)
})
