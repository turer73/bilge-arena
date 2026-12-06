# TYT zorluk düzeltmesini canlıya uygulama planı

Durum: **öneri.** Bu belge uygulama onayı değildir. Canlı şema değişikliği, zorluk güncellemesi, soru emekliliği ve yayın ayrı ayrı kullanıcı onayı ister. B ve D aşamaları için ayrı teknik tasarım ve ayrı PR gerekir; burada yalnız sınırları yazılıdır.

Girdiler: [ölçüt](tyt-difficulty-rubric.md), [derecelendirme raporu](tyt-difficulty-regrade-20261206.md) ve depo dışındaki soru bazlı liste (`derecelendirme-631.csv`; `soru_id`, `eski_seviye`, `onerilen_seviye`, `kapsam`, `tekrar_grubu`, `gerekce` sütunları).

Terimler:

- **Seviye / zorluk:** `difficulty` sütunu, 1-5.
- **Seviye etiketi:** `level_tag` sütunu, CEFR. TYT'de kullanılmaz.
- **`@2` ve `@5`:** `question-quality` denetim politikasının sürümleri. Yürürlükteki zorunlu sürüm `@2`'dir.
- **Bağlantı:** bir revizyonu `@5` denetimine bağlayan `question_validation_revision_policies` satırı (migration 231).
- **Dar yol:** D aşamasında önerilen, yalnız zorluğu değiştiren yayın fonksiyonu.

## Neden tek bir UPDATE yetmez?

1. **Doğrudan yazma kapalı.** `questions.difficulty` yalnız yayın bağlamı içinde değişir (migration 106 ve 163). `PATCH /api/questions` 409 döner.
2. **Her zorluk değişimi yeni revizyondur.** Yayın kapısı kalite kararını revizyon kimliğine göre arar. İçerik aynı kalsa bile yeni revizyonun kararı yoktur ve yayın reddedilir.
3. **Zorluk metadata hash'inin parçasıdır.** [231 politikası](revision-bound-tyt-policy.md) `@5` bağlantısında `difficulty` alanını da hash'e katar. Zorluğu değişen revizyon eski bağlantıyı kullanamaz ve eski `@2` kararına da düşemez.
4. **XP kendiliğinden değişir.** `base_points` sütunu `difficulty * 10` olarak üretilir (`database/schema.sql`). Seviye 5'ten 1'e inen soru 50 yerine 10 puan verir. Geçmiş denemeler verilen revizyonun kopyasını taşıdığı için geriye dönük değişmez.

## 6 Aralık 2026 salt-okuma durumu

631 sorunun 5'i aynı seviyede kalıyor, 626'sı değişiyor. Değişenlerin dağılımı:

| Güncel revizyonun en yeni kararı | Soru | Yol |
| --- | ---: | --- |
| `@2` APPROVED | 587 | Aşağıdaki kırılıma göre |
| `@2` NEEDS_REVIEW | 38 | Önce içerik incelemesi; zorluk aynı revizyonda düzelir |
| `@5` kararı ve bağlantısı var | 1 | Yeni `@5` denetimi ve yeni bağlantı |

587 sorunun kırılımı:

| Durum | Soru | Yapılacak |
| --- | ---: | --- |
| Kapsam içi, tekrarı yok | 364 | Dar yola aday |
| Kapsam içi, birebir tekrar grubunda | 118 | Önce hangi kaydın kalacağı seçilir, kalan kayıt dar yola girer |
| Kapsamı sınırda | 40 | Konu uzmanı kararı |
| Kapsam dışı | 65 | Emeklilik veya sınav değişikliği kararı |

587'nin 171'i sosyal sorusudur. Migration 230 onaylı TYT sosyal revizyonlarını dışarıda bırakıyor, çünkü metin değiştiriyor. Yalnız zorluk değişince bu gerekçe kendiliğinden geçerli olmaz; ancak sınav rolü ve kaynak kabulleri revizyona bağlı olabilir. D tasarımı kaç sosyal sorunun böyle bir kabul taşıdığını saymalı ve kuralı buna göre seçmelidir.

Bu sayılar uygulama günü yeniden okunur.

## Asıl risk: seviye 4 ve 5 havuzu boşalır

Derecelendirme olduğu gibi uygulanırsa TYT'nin tamamında seviye 4'te 9 soru kalır ve bunların biri kapsam dışıdır. Seviye 5'te soru kalmaz. `GET /api/questions/random` zorluk süzgecini kesin uygular ve başka seviyeden soru eklemez; öğrenci "Uzman" seçince soru bulamaz. `/api/profile/difficulty` ise doğruluğu %85 ve üstü olan öğrenciye seviye 5 önerir.

Zorluğa göre soru seçen başka yüzeyler de var ve B aşamasında tek tek denetlenmelidir: odalar (soruları VPS'teki ayrı kopyadan okur, `questions-sync.sh` ile güncellenir), öğretmen ödevleri, kâğıt modu, seviye testi ve çalışma planı.

Bu yüzden sıra: **önce boş seviye davranışı, sonra toplu indirme.** Zor soru üretimi ikisiyle paralel sürer, çünkü 4 derste iki seviyeye 30'ar soru 240 yeni soru demektir; indirmeyi bu kadar bekletmek yanlış etiketi aylarca canlıda tutar.

## Aşamalar

### A. Öğrenci denemesi (canlı değişiklik yok)

- 20 soruluk pilot paket en az 5 TYT öğrencisine basılı veya PDF olarak verilir.
- Her soru için süre, cevap, boş bırakma ve 1-5 algılanan zorluk yazılır. Ölçek sınava göredir: 3 sıradan TYT sorusu, 5 TYT'nin en zor soruları.
- Geçme koşulu: hatalı veya belirsiz bulunan soru kalmaması **ve** en az 5 öğrencinin 3'ünde paketin ortanca algılanan zorluğunun 4 veya üstü olması.
- Aynı öğrencilere, seviyesi 4-5'ten 1-2'ye inecek 10 sorudan oluşan karışık bir liste de gösterilir. Çoğunluğun 3 veya üstü verdiği soru indirme listesinden çıkarılıp yeniden incelenir.
- Beş kişi soru bazında istatistik için yetmez; bu aşama kaba yanlışları yakalar.

### B. Boş seviye davranışı (kod, ayrı tasarım ve PR)

- Ders, sınav ve seviye başına aktif, tekrarsız soru sayısı tek bir sunucu fonksiyonundan okunur ve önbelleklenir. Seviye seçicisi ile `/api/profile/difficulty` aynı fonksiyonu kullanır. Bugünkü profil ucu sınav bilgisini almıyor; sözleşmesi değişecektir.
- Eşik altındaki seviye "hazırlanıyor" olarak görünür ve seçilemez. Başlangıç önerisi 30 sorudur; bu, 10 soruluk üç tekrarsız tur demektir ve ürün kararıdır.
- Eşik altı seviyede sessizce kolay soru verilmez; bu, bugünkü şikâyeti geri getirir.

### C. Zor soru üretimi ve yayını (paralel)

- Pilot sorular ve sonraki paketler normal yönetişim yolundan girer: `create_governed_question` taslağı, kazanım eşleşmesi, kaynak kaydı, kalite denetimi, yayın incelemesi.
- TYT için yeni denetim `@5` ile koşulursa bağlantı **zorluk kesinleştikten sonra** kurulur. Bağlantıdan sonra zorluk değişirse denetim ve bağlantı yenilenir.
- Yeni soruların metni ve anahtarı bu depoya yazılmaz.
- Öncelik matematik ve fendir. 20 soruluk pilotun üretim, düzeltme ve denetim süresi ölçülmeden 240 soru için tarih verilmez.

### D. Yalnız zorluğu değiştiren dar yayın yolu (sıradaki boş migration numarası, ayrı tasarım, PR ve onay)

İçerik değişmediği için yeni içerik denetimi gerekmez. Öneri, [migration 230](../../database/migrations/230_question_minor_text_correction.sql) kalıbını izleyen `publish_question_difficulty_reclassification` fonksiyonudur.

Karar devralmanın dayanağı: `@2` denetimini tanımlayan sürümde (`679a3d64`) ve bugünkü kodda denetçi istemleri, kör görünüm ve karar kodu `difficulty` alanını hiç kullanmıyor. Yani `@2` onayı zorluk hakkında bir şey söylemez ve zorluk değişince geçersizleşmez. Devralınan karar da zorluğun onaylandığı anlamına gelmez; zorluğun dayanağı ayrı derecelendirme kaydıdır.

Fonksiyonun koşulları:

- `content.prepare` ve `content.publish` yetkisi, `request_id` ile tekrar güvenliği, 230 ile aynı kilit sırası.
- Taban revizyon canlı revizyonla aynı, soru aktif ve sınavı TYT.
- İstemciden yalnız soru, taban revizyon, yeni `difficulty`, gerekçe ve istek kimliği alınır. İçerik, `content_sha256`, `game`, `category`, `subcategory`, `topic`, `exam_ref`, `level_tag`, `is_boss`, kaynak ve kazanım kayıtları tabandan kopyalanır.
- `question_revision_validation_policy(taban)` sonucu `question-quality@2` olmalı. Bu denetim, bağlantısı olan ve bağlantısı olmadan `@5` kararı taşıyan revizyonları birlikte dışlar. En yeni `@2` kararı APPROVED değilse veya karar yoksa istek reddedilir.
- `questions` güncellenmeden önce yeni revizyon için `question_validation_decisions` tablosuna devralınmış APPROVED satırı yazılır; yoksa yayın tetikleyicisi işlemi durdurur. `rationale` taban revizyonu ve "yalnız zorluk değişti" bilgisini taşır.
- `questions` üzerinde hem `difficulty` hem `published_revision_id` güncellenir. 230 yalnız içeriği güncellediği için bu satır oradan kopyalanamaz.
- Ölçüt sürümü, eski ve yeni `difficulty`, gerekçe ve derecelendirme listesinin SHA-256 özeti RLS ile kapalı, salt-ekleme bir tabloya yazılır.
- Ortak tetikleyiciler yeniden tanımlanmaz. Zorunlu olursa başlangıç noktası canlıdaki güncel tanımdır, 230 dosyası değil.

Gerekli testler: zorluk dışında alan değiştirme denemesi, aynı seviyeyi gönderme, bayat taban, `@2` onayından sonra gelen NEEDS_REVIEW, bağlantılı ve bağlantısız `@5` kararı, aynı isteğin tekrarı, iki eşzamanlı istek, yetkisiz rol ve geri alma.

### E. Toplu uygulama

Bu ilk indirme ölçüte dayanır, öğrenci istatistiğine değil: 631 sorunun hiçbirinde 30 cevap yok. Seviyeler F aşamasına kadar geçicidir.

1. Canlı yeniden okunur. `eski_seviye` veya yayımlı revizyon değişmişse soru atlanır ve raporlanır.
2. Önce kapsam dışı ve birebir tekrar listeleri karara bağlanır. Emekli edilecek soruya zorluk revizyonu açılmaz; emeklilik mevcut yolundan yürür.
3. Parti ancak şu koşulda başlar: B canlıda ve parti sonunda eşiğin altına inen her seviye o derste seçilemez durumda.
4. İlk parti tek dersten 20 sorudur. Bir gün izlenir. Hata, içerik özeti farkı veya soru seçme hatası varsa durulur.
5. Sonra ders başına en çok 100 soruluk partiler gelir. Her partiden sonra değişen satır sayısı, `content_sha256` eşitliği, `base_points`, soru seçme isteği, oda kopyasının eşitlenmesi ve hata günlüğü denetlenir.

### F. Sonrasını ölçme

- Doğru oranı, boş ve süre aşımı ayrı hesaplanır. Öğrenci verisine dayanan soru bazlı seviye değişikliği için en az 30 cevaplanmış deneme gerekir.
- Seviye arttıkça doğru oranı düşmüyorsa ölçüt yeniden kalibre edilir.
- Kalite denetimi bugün zorluğu hiç sınamıyor. Aynı sorunun geri gelmemesi için yeni sorularda ölçüte göre kör derecelendirme yayın incelemesine eklenmelidir; bu ayrı bir politika kararıdır.

## Geri alma

Zorluk değişimi aynı dar yolla eski seviyeye yeni bir revizyon açılarak geri alınır. Eski revizyona işaret etmek veya kayıt silmek kullanılmaz. Derecelendirme tablosu eski seviyeyi tuttuğu için geri alma listesi oradan üretilir. Verilmiş XP geri alınmaz.

## Üretim istemi (bu PR'da yapıldı)

| Değişiklik | Yer |
| --- | --- |
| Hedef seviyenin ölçütü sistem isteminin sonuna eklenir; `QUESTION_GEN_PROMPT_TEMPLATE` tanımlı olsa da geçerlidir | `src/lib/admin/question-difficulty-rubric.mjs`, `generate-questions/route.ts` |
| TYT kazanımında öğretim programı sınırı eklenir, LGS ve AYT'de eklenmez. Kazanım okunamazsa model çağrılmadan 503 döner | `generate-questions/route.ts` |
| YKS derslerinde zorluk 4-5 istenince bankadan örnek soru konmaz; banka örnekleri hedef seviyeyi temsil etmiyor. İngilizce CEFR ile yönetildiği için değişmez | `generate-questions/route.ts` |
| Çıktı sınırı 4096'dan 32768'e çıkar; zorluk 4-5'te tek istek en çok 5 soru | `generate-questions/route.ts` |
| Rota süresi 120 saniyeden 300 saniyeye çıkar | `vercel.json` |

Dayanak ölçüm tek koşudur (6 Aralık, zorluk 5, 5 soru, depodaki yedek şablon): 4096 sınırında eski istem de yeni istem de yarıda kesildi; 32768 ile yeni istem 144 saniyede tamamlandı. Üretim ortamındaki şablon gizli olduğu için onunla sınanmadı. İstemin soru zorluğuna etkisi bu tek koşuyla kanıtlanmış sayılmaz; üretilen her soru taslaktır ve bağımsız çözümle doğrulanmalıdır.

## Kullanıcının vermesi gereken kararlar

1. Paketin hangi öğrencilere verileceği.
2. Boş kalan seviyelerin geçici olarak kapatılması (B) ve 30 soruluk eşik.
3. Dar yayın yolu ve karar devralma (D).
4. 28 fen/matematik sorusunun ve sosyoloji kategorisinin TYT'den çıkarılması.
5. 361 tekrar kaydının emekliye ayrılması.
