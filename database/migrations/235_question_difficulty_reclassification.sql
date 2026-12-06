-- Migration 235: Yalniz zorlugu degistiren dar yayin yolu.
--
-- Gerekce: 6 Aralik 2026 derecelendirmesinde (docs/quality/tyt-difficulty-regrade-20261206.md)
-- seviye 4-5 etiketli 631 TYT sorusunun 626'si asagi indi. Her zorluk degisimi yeni
-- revizyondur; icerik ayni kaldigi halde yeni revizyonun kalite karari yoktur ve yayin
-- kapisi reddeder. Bu migration soru, zorluk veya yayin durumu DEGISTIRMEZ; yalniz yolu acar.
--
-- Sinirlar:
--   * Istemci yalniz yeni zorlugu verir. Icerik ve diger butun metadata tabandan kopyalanir.
--   * Karar devri: question-quality@2 denetim istemleri, kor gorunum ve karar kodu difficulty
--     alanini hic kullanmaz (679a3d64 ve bugunku kod). Bu yuzden @2 APPROVED zorluk degisince
--     gecersizlesmez. Devralinan karar zorlugu ONAYLAMAZ; zorlugun dayanagi
--     question_difficulty_reclassifications kaydidir.
--   * Revizyona bagli politika (231 @5), bagsiz @5 karari, onaysiz/eski karar, revizyona bagli
--     insan kabulu (asama onayi, kaynak incelemesi/istisnasi, sinav rolu, kesif paketi) veya
--     acik taslak varsa yol kapalidir: kabul yeni revizyona sessizce tasinamaz, taslak bayatlamaz.
--   * Kazanim eslemesi CANLI question_outcomes'tan kopyalanir: yayin canli eslemeyi revizyondakiyle
--     degistirir, eski revizyonlarin cogunda ise esleme yoktur (164 geri doldurmadi). 6 Aralik
--     olcumu: 393 adayin 284'unde revizyon eslemesi bos, 205'inde canli esleme dolu.
--   * Karar revizyon kimligine baglidir (215/218/230 gibi). Karar ozeti taban ozetiyle
--     karsilastirilmaz: 22 Agustos denetimi ayni icerigi bosluksuz JSON ile ozetledi.
--   * Yayin govdesi kopyalanmaz: 233 tek yetkili yayini cagrilir. Bayatlik, kaynak, kazanim ve
--     mufredat kontrolleri ile 234 TYT tetikleyicisi aynen uygulanir.
BEGIN;
SET LOCAL lock_timeout='5s';
SET LOCAL statement_timeout='60s';

CREATE TABLE IF NOT EXISTS public.question_difficulty_reclassifications (
  revision_id uuid PRIMARY KEY REFERENCES public.question_content_revisions(id) ON DELETE RESTRICT,
  question_id uuid NOT NULL REFERENCES public.questions(id) ON DELETE RESTRICT,
  base_revision_id uuid NOT NULL REFERENCES public.question_content_revisions(id) ON DELETE RESTRICT,
  old_difficulty smallint NOT NULL CHECK (old_difficulty BETWEEN 1 AND 5),
  new_difficulty smallint NOT NULL CHECK (new_difficulty BETWEEN 1 AND 5),
  rubric_version text NOT NULL CHECK (rubric_version ~ '^difficulty-rubric@[0-9]{1,4}$'),
  grading_sha256 text NOT NULL CHECK (grading_sha256 ~ '^[0-9a-f]{64}$'),
  rationale text NOT NULL CHECK (char_length(btrim(rationale)) BETWEEN 1 AND 800),
  published_by uuid NOT NULL REFERENCES public.profiles(id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
  CHECK (old_difficulty <> new_difficulty)
);
ALTER TABLE public.question_difficulty_reclassifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON TABLE public.question_difficulty_reclassifications FROM PUBLIC,anon,authenticated,service_role;
COMMENT ON TABLE public.question_difficulty_reclassifications IS
  'Append-only evidence for difficulty-only revisions. Basis for the level; not a content review.';

CREATE OR REPLACE FUNCTION public.question_difficulty_reclassification_immutable() RETURNS trigger
LANGUAGE plpgsql SET search_path = pg_catalog AS $fn$
BEGIN
  RAISE EXCEPTION 'difficulty reclassification record is append-only' USING ERRCODE='42501';
END $fn$;
DROP TRIGGER IF EXISTS question_difficulty_reclassification_immutable ON public.question_difficulty_reclassifications;
CREATE TRIGGER question_difficulty_reclassification_immutable BEFORE UPDATE OR DELETE
ON public.question_difficulty_reclassifications FOR EACH ROW
EXECUTE FUNCTION public.question_difficulty_reclassification_immutable();

-- NULL = uygun; aksi halde ilk engelin kodu. Onizleme ve yayin ayni fonksiyonu kullanir.
CREATE OR REPLACE FUNCTION public.question_difficulty_reclassification_blocker(
  p_question_id uuid,p_base_revision_id uuid,p_difficulty smallint
)
RETURNS text
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $fn$
DECLARE
  q public.questions%ROWTYPE;
  base public.question_content_revisions%ROWTYPE;
  v_verdict text;
BEGIN
  IF p_difficulty IS NULL OR p_difficulty NOT BETWEEN 1 AND 5 THEN RETURN 'invalid_difficulty'; END IF;
  SELECT * INTO q FROM public.questions WHERE id=p_question_id;
  IF NOT FOUND THEN RETURN 'unknown_question'; END IF;
  IF p_base_revision_id IS NULL OR q.published_revision_id IS DISTINCT FROM p_base_revision_id THEN
    RETURN 'stale_base';
  END IF;
  IF NOT q.is_active THEN RETURN 'inactive'; END IF;
  SELECT * INTO base FROM public.question_content_revisions
  WHERE id=p_base_revision_id AND question_id=p_question_id AND status='published';
  IF NOT FOUND THEN RETURN 'stale_base'; END IF;
  IF base.exam_ref IS DISTINCT FROM 'TYT' OR base.game NOT IN ('matematik','turkce','fen','sosyal') THEN
    RETURN 'out_of_scope';
  END IF;
  -- Yayin, canli satiri revizyondan yeniden yazar; sapma varsa zorluk disi alan da degisirdi.
  IF ROW(base.content,base.game,base.category,base.subcategory,base.topic,base.difficulty,
         base.level_tag,base.exam_ref,base.is_boss)
    IS DISTINCT FROM
     ROW(q.content,q.game::text,q.category::text,q.subcategory::text,q.topic::text,q.difficulty,
         q.level_tag::text,q.exam_ref::text,q.is_boss) THEN
    RETURN 'live_revision_drift';
  END IF;
  IF base.content_sha256 IS DISTINCT FROM encode(extensions.digest(base.content::text,'sha256'),'hex') THEN
    RETURN 'content_hash_mismatch';
  END IF;
  -- Revizyonda esleme varsa canliyla ayni olmali; yoksa canli esleme esas alinir.
  IF EXISTS (SELECT 1 FROM public.question_revision_outcomes m WHERE m.revision_id=base.id)
    AND EXISTS (
      (SELECT outcome_id,weight,is_primary FROM public.question_revision_outcomes WHERE revision_id=base.id
       EXCEPT SELECT outcome_id,weight,is_primary FROM public.question_outcomes WHERE question_id=p_question_id)
      UNION ALL
      (SELECT outcome_id,weight,is_primary FROM public.question_outcomes WHERE question_id=p_question_id
       EXCEPT SELECT outcome_id,weight,is_primary FROM public.question_revision_outcomes WHERE revision_id=base.id)
    ) THEN
    RETURN 'outcome_mapping_drift';
  END IF;
  IF base.difficulty=p_difficulty THEN RETURN 'same_difficulty'; END IF;
  IF EXISTS (SELECT 1 FROM public.question_content_revisions d
    WHERE d.question_id=p_question_id AND d.status IN ('draft','stage1_approved','stage2_approved')) THEN
    RETURN 'open_draft';
  END IF;
  IF EXISTS (SELECT 1 FROM public.question_revision_approvals a WHERE a.revision_id=base.id)
    OR EXISTS (SELECT 1 FROM public.question_revision_source_reviews s WHERE s.revision_id=base.id)
    OR EXISTS (SELECT 1 FROM public.question_revision_source_exceptions x WHERE x.revision_id=base.id)
    OR EXISTS (SELECT 1 FROM public.question_revision_exam_role_candidates c WHERE c.revision_id=base.id)
    OR EXISTS (SELECT 1 FROM public.social_discovery_pack_candidates p WHERE p.revision_id=base.id) THEN
    RETURN 'revision_bound_acceptance';
  END IF;
  -- 231 cozucusu bagli revizyonda @5, bagsiz @5 karari varsa NULL doner; ikisi de burada elenir.
  IF EXISTS (SELECT 1 FROM public.question_validation_revision_policies b WHERE b.revision_id=base.id)
    OR public.question_revision_validation_policy(base.id) IS DISTINCT FROM 'question-quality@2' THEN
    RETURN 'revision_bound_policy';
  END IF;
  SELECT d.verdict INTO v_verdict FROM public.question_validation_decisions d
  WHERE d.revision_id=base.id AND d.policy_version='question-quality@2'
  ORDER BY d.decided_at DESC,d.created_at DESC LIMIT 1;
  IF v_verdict IS DISTINCT FROM 'APPROVED' THEN RETURN 'quality_not_approved'; END IF;
  IF NOT EXISTS (SELECT 1 FROM public.question_revision_sources s WHERE s.revision_id=base.id)
    OR NOT public.question_active_outcome_mapping_valid(p_question_id) THEN
    RETURN 'evidence_incomplete';
  END IF;
  RETURN NULL;
END
$fn$;

CREATE OR REPLACE FUNCTION public.preview_question_difficulty_reclassification(p_user_id uuid,p_items jsonb)
RETURNS jsonb
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = pg_catalog
AS $fn$
BEGIN
  IF NOT public.content_governance_has_permission(p_user_id,'content.prepare') THEN
    RAISE EXCEPTION 'content prepare permission required' USING ERRCODE='42501';
  END IF;
  IF jsonb_typeof(p_items) IS DISTINCT FROM 'array' OR jsonb_array_length(p_items) NOT BETWEEN 1 AND 100 THEN
    RAISE EXCEPTION 'preview requires 1-100 items' USING ERRCODE='22023';
  END IF;
  IF EXISTS (
    SELECT 1 FROM jsonb_array_elements(p_items) entry(item)
    WHERE jsonb_typeof(item)<>'object'
      OR COALESCE(item->>'questionId','') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
      OR COALESCE(item->>'baseRevisionId','') !~* '^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$'
      OR COALESCE(item->>'difficulty','') !~ '^[0-9]$'
  ) THEN
    RAISE EXCEPTION 'invalid preview item' USING ERRCODE='22023';
  END IF;
  RETURN (
    SELECT jsonb_agg(jsonb_build_object(
      'questionId',item->>'questionId',
      'blocker',public.question_difficulty_reclassification_blocker(
        (item->>'questionId')::uuid,(item->>'baseRevisionId')::uuid,(item->>'difficulty')::smallint)
    ) ORDER BY position)
    FROM jsonb_array_elements(p_items) WITH ORDINALITY AS entry(item,position)
  );
END
$fn$;

CREATE OR REPLACE FUNCTION public.publish_question_difficulty_reclassification(
  p_user_id uuid,
  p_question_id uuid,
  p_base_revision_id uuid,
  p_difficulty smallint,
  p_rubric_version text,
  p_grading_sha256 text,
  p_rationale text,
  p_request_id uuid
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog
AS $fn$
DECLARE
  base public.question_content_revisions%ROWTYPE;
  r public.question_content_revisions%ROWTYPE;
  d public.question_validation_decisions%ROWTYPE;
  old public.content_governance_requests%ROWTYPE;
  v_blocker text;
  h text;
  n integer;
  out jsonb;
BEGIN
  IF NOT public.content_governance_has_permission(p_user_id,'content.prepare')
    OR NOT public.content_governance_has_permission(p_user_id,'content.publish') THEN
    RAISE EXCEPTION 'content prepare and publish permissions required' USING ERRCODE='42501';
  END IF;
  IF p_question_id IS NULL OR p_base_revision_id IS NULL OR p_request_id IS NULL OR p_difficulty IS NULL
    OR p_rubric_version IS NULL OR p_rubric_version !~ '^difficulty-rubric@[0-9]{1,4}$'
    OR p_grading_sha256 IS NULL OR p_grading_sha256 !~ '^[0-9a-f]{64}$'
    OR p_rationale IS NULL OR char_length(btrim(p_rationale)) NOT BETWEEN 1 AND 800 THEN
    RAISE EXCEPTION 'invalid difficulty reclassification request' USING ERRCODE='22023';
  END IF;
  -- Asagidaki tablo kilidi butun esleme yazimlarini siraya sokar; bekleme sinirli kalsin.
  PERFORM set_config('lock_timeout','5s',true);
  PERFORM public.content_governance_lock_request(p_user_id,'difficulty_reclassification',p_request_id);
  h:=public.content_governance_hash(jsonb_build_object(
    'questionId',p_question_id,'baseRevisionId',p_base_revision_id,'difficulty',p_difficulty,
    'rubricVersion',p_rubric_version,'gradingSha256',p_grading_sha256,'rationale',p_rationale
  ));
  SELECT * INTO old FROM public.content_governance_requests
  WHERE user_id=p_user_id AND operation='difficulty_reclassification' AND request_id=p_request_id;
  IF FOUND THEN
    IF old.payload_hash<>h THEN
      RAISE EXCEPTION 'difficulty reclassification payload mismatch' USING ERRCODE='22023';
    END IF;
    RETURN old.result||jsonb_build_object('replayed',true);
  END IF;

  PERFORM pg_advisory_xact_lock(hashtextextended('content-revision:'||p_question_id::text,0));
  PERFORM pg_advisory_xact_lock(hashtextextended('content-publish:'||p_question_id::text,0));
  PERFORM 1 FROM public.questions WHERE id=p_question_id FOR UPDATE;
  -- Yayin fonksiyonu bu tabloyu SHARE ile kilitler (164). Once satir ekleyip sonra SHARE
  -- istemek iki es zamanli istekte kilitlenme dogurur; guclu kilit bastan alinir.
  LOCK TABLE public.question_revision_outcomes IN SHARE ROW EXCLUSIVE MODE;
  PERFORM 1 FROM public.question_outcomes WHERE question_id=p_question_id FOR SHARE;
  PERFORM 1 FROM public.question_validation_runtime WHERE singleton FOR SHARE;
  PERFORM 1 FROM public.question_validation_decisions WHERE revision_id=p_base_revision_id FOR SHARE;

  v_blocker:=public.question_difficulty_reclassification_blocker(p_question_id,p_base_revision_id,p_difficulty);
  IF v_blocker IS NOT NULL THEN
    RAISE EXCEPTION 'difficulty reclassification blocked: %',v_blocker USING ERRCODE='22023';
  END IF;

  SELECT * INTO STRICT base FROM public.question_content_revisions WHERE id=p_base_revision_id;
  SELECT * INTO STRICT d FROM public.question_validation_decisions
  WHERE revision_id=base.id AND policy_version='question-quality@2'
  ORDER BY decided_at DESC,created_at DESC LIMIT 1;
  SELECT COALESCE(max(revision_no),0)+1 INTO n
  FROM public.question_content_revisions WHERE question_id=p_question_id;

  INSERT INTO public.question_content_revisions(
    question_id,revision_no,base_revision_id,game,category,subcategory,topic,difficulty,level_tag,
    exam_ref,is_boss,content,content_sha256,change_kind,change_summary,prepared_by,outcomes_prepared_by
  ) VALUES (
    p_question_id,n,base.id,base.game,base.category,base.subcategory,base.topic,p_difficulty,base.level_tag,
    base.exam_ref,base.is_boss,base.content,base.content_sha256,'edit',
    format('Zorluk %s -> %s (%s); icerik degismedi',base.difficulty,p_difficulty,p_rubric_version),
    p_user_id,base.outcomes_prepared_by
  ) RETURNING * INTO r;
  INSERT INTO public.question_revision_sources(
    revision_id,source_kind,source_title,source_url,license_code,license_url,attribution,provenance_ref
  )
  SELECT r.id,source_kind,source_title,source_url,license_code,license_url,attribution,provenance_ref
  FROM public.question_revision_sources WHERE revision_id=base.id;
  INSERT INTO public.question_revision_outcomes(revision_id,outcome_id,weight,is_primary)
  SELECT r.id,outcome_id,weight,is_primary
  FROM public.question_outcomes WHERE question_id=p_question_id;
  INSERT INTO public.question_validation_decisions(
    question_id,revision_id,content_sha256,policy_version,verdict,findings,rationale,
    blind_consensus_index,blind_agreement_ratio,run_id,decided_at
  ) VALUES (
    p_question_id,r.id,r.content_sha256,d.policy_version,d.verdict,d.findings,
    'Carried over from revision '||base.id::text
      ||' by migration 235 (difficulty-only change; content identical; does not validate difficulty). '||d.rationale,
    d.blind_consensus_index,d.blind_agreement_ratio,d.run_id,clock_timestamp()
  );
  INSERT INTO public.question_difficulty_reclassifications(
    revision_id,question_id,base_revision_id,old_difficulty,new_difficulty,rubric_version,
    grading_sha256,rationale,published_by
  ) VALUES (
    r.id,p_question_id,base.id,base.difficulty,p_difficulty,p_rubric_version,p_grading_sha256,
    btrim(p_rationale),p_user_id
  );

  PERFORM public.publish_question_content_revision_by_authority(
    p_user_id,r.id,format('Zorluk %s -> %s (%s): %s',base.difficulty,p_difficulty,p_rubric_version,btrim(p_rationale)),
    gen_random_uuid()
  );

  out:=jsonb_build_object(
    'questionId',p_question_id,'revisionId',r.id,'oldDifficulty',base.difficulty,
    'newDifficulty',p_difficulty,'status','published','replayed',false
  );
  INSERT INTO public.content_governance_requests
  VALUES(p_user_id,'difficulty_reclassification',p_request_id,h,out,clock_timestamp());
  RETURN out;
END
$fn$;

REVOKE ALL ON FUNCTION public.question_difficulty_reclassification_immutable(),
  public.question_difficulty_reclassification_blocker(uuid,uuid,smallint),
  public.preview_question_difficulty_reclassification(uuid,jsonb),
  public.publish_question_difficulty_reclassification(uuid,uuid,uuid,smallint,text,text,text,uuid)
  FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.preview_question_difficulty_reclassification(uuid,jsonb),
  public.publish_question_difficulty_reclassification(uuid,uuid,uuid,smallint,text,text,text,uuid)
  TO service_role;
NOTIFY pgrst,'reload schema';
COMMIT;
