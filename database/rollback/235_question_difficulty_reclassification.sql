-- 235 rollback: dar yolu kapatir. Yayimlanmis revizyonlar ve salt-ekleme kayit tablosu korunur;
-- eski seviyeye donus, rollback'ten ONCE ayni yoldan ters yonde yeni revizyonla yapilir.
BEGIN;
SET LOCAL lock_timeout='5s';
DROP FUNCTION IF EXISTS public.publish_question_difficulty_reclassification(uuid,uuid,uuid,smallint,text,text,text,uuid);
DROP FUNCTION IF EXISTS public.preview_question_difficulty_reclassification(uuid,jsonb);
DROP FUNCTION IF EXISTS public.question_difficulty_reclassification_blocker(uuid,uuid,smallint);
NOTIFY pgrst,'reload schema';
COMMIT;
