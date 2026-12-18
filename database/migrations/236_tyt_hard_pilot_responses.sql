-- Migration 236: TYT zor soru pilotu cevaplari (Asama A, docs/quality/tyt-difficulty-apply-plan.md)
--
-- Pilot sayfasi (/arena/pilot/tyt-zor) gonullu ogrencinin 20 soruluk kagit
-- denemesindeki cevap, sure, algilanan zorluk ve hatali soru isaretlerini
-- toplar. Kullanici basina tek kayit. Soru icerigine dokunmaz.
-- RLS: kullanici yalnizca KENDI kaydini okur; yazma yalnizca service-role
-- (Madde 9 proxy paterni: /api/pilot/tyt-zor server-side auth + dogrulama).

BEGIN;

CREATE TABLE IF NOT EXISTS public.tyt_hard_pilot_responses (
  user_id    uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  -- 20 elemanli dizi: { cevap, sure_dk, zorluk, tahmin, hatali }
  answers    jsonb NOT NULL CHECK (jsonb_typeof(answers) = 'array' AND jsonb_array_length(answers) = 20),
  -- kitapcigin "Bitirince" bolumu
  feedback   jsonb NOT NULL DEFAULT '{}'::jsonb CHECK (jsonb_typeof(feedback) = 'object'),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.tyt_hard_pilot_responses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS tyt_hard_pilot_responses_select_own ON public.tyt_hard_pilot_responses;
CREATE POLICY tyt_hard_pilot_responses_select_own
  ON public.tyt_hard_pilot_responses FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Yazma yalnizca service-role; client SELECT-only
REVOKE ALL ON public.tyt_hard_pilot_responses FROM anon;
REVOKE ALL ON public.tyt_hard_pilot_responses FROM authenticated;
GRANT SELECT ON public.tyt_hard_pilot_responses TO authenticated;

NOTIFY pgrst, 'reload schema';

COMMIT;
