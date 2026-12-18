-- 236 rollback: pilot cevap tablosunu kaldirir. Once sonuclari disa aktar;
-- tablo baska bir nesneye bagli degil.
BEGIN;
SET LOCAL lock_timeout='5s';
DROP TABLE IF EXISTS public.tyt_hard_pilot_responses;
NOTIFY pgrst,'reload schema';
COMMIT;
