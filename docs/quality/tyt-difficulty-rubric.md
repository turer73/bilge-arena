# TYT soru zorluk ölçütü

Sürüm: `difficulty-rubric@1` · 6 Aralık 2026

Makinenin okuduğu tek kaynak [`src/lib/admin/question-difficulty-rubric.mjs`](../../src/lib/admin/question-difficulty-rubric.mjs) dosyasıdır. Üretim istemi bu dosyayı kullanır; test, bu belgenin aynı metni taşıdığını denetler. Ölçüt değişirse sürüm artırılır.

## Neden gerekti?

TYT'ye hazırlanan bir öğrenci en üst seviyedeki soruları bile kolay buldu. Canlı bankada zorluk etiketi bugüne kadar yazılı bir ölçüte bağlı değildi: "iki nokta arasındaki uzaklık" sorusu 5, çok adımlı bir problem 4 etiketi taşıyabiliyordu.

## Dayanak: son dört yılın gerçek sınavı

Depodaki yerel katalogda 2023-2026 TYT'den metne dökülebilen 125 matematik sorusu var (katalog telif nedeniyle git dışındadır). Katalog yalnız yapı ölçmek için kullanıldı; hiçbir soru metni kopyalanmadı.

| Ölçü | Gerçek TYT matematik | Canlı banka, seviye 4 | Canlı banka, seviye 5 |
| --- | ---: | ---: | ---: |
| Soru kökü uzunluğu, medyan karakter | 418 | 78,5 | 66,5 |
| 120 karakterden kısa soru | 3 / 125 | 65 / 92 | 36 / 42 |

Katalogda tablo ve basit şekiller sözle anlatıldığı için gerçek soru uzunluğu bir miktar şişkindir. Uzunluk zorluk demek de değildir. Yine de farkın büyüklüğü gerçek sınavın kurduğu durumun bankada bulunmadığını gösteriyor. Gerçek sorularda öne çıkan yapılar:

- **Durumu ifadeye çevirme:** formül kökte verilmez, ilişkiyi öğrenci kurar.
- **Yeni tanım:** soru kısa bir kural tanımlar, öğrenci kuralı o anda öğrenip uygular.
- **Tam sayı veya aralık koşulu:** denklem birden çok çözüm verir, koşul birini bırakır.
- **Geriye doğru kurma:** sonuç verilir, başlangıç istenir.
- **Durumlara ayırma:** olasılıklardan biri çelişkiyle elenir.
- **Küçük sayılar:** zorluk hesap yükünden değil, kurulumdan gelir.

## Adım nedir?

ADIM: öğrencinin kendisinin karar verdiği ve sonucu bir sonraki işleme giren ara çıkarımdır. Dört işlem, sadeleştirme ve verilen sayıyı formüle yazmak ayrı adım sayılmaz.

## Seviyeler

Ölçek sınavın kendisine göredir: 3 sınavın sıradan sorusu, 4 seçici sorusu, 5 en çok eleyen sorusudur. Arayüzdeki adlar değişmez.

| Seviye | Adım | Kazanım | Beklenen düşünme ve bağlam | Çeldirici |
| --- | --- | --- | --- | --- |
| 1 · Kolay | 1 adım | tek kazanım | Tanım, kural veya tek işlem doğrudan uygulanır. | Çeldiriciler temel kavram karışıklığını yoklar. |
| 2 · Orta | 1-2 adım | tek kazanım | Bilinen bir formül veya kural tanıdık bir durumda kullanılır; yöntem kökten hemen anlaşılır. | En az 2 çeldirici tipik bir hatanın sonucudur. |
| 3 · Zor | 2-3 adım | 1-2 kazanım | Sınavın sıradan sorusu: öğrenci verilenleri ifadeye çevirir veya metinden çıkarım yapar, sonra çözer. | En az 3 çeldirici tipik bir hatanın sonucudur. |
| 4 · Çok Zor | 3-4 adım | en az 2 kazanım birlikte ya da tek kazanımda alışılmadık strateji | Seçici soru: yöntem kökten okunmaz; ilişkiyi öğrenci kurar. Formülü bilmek tek başına sonuca götürmez. | En az 3 çeldirici, çözümün belirli bir adımında yapılan gerçek bir öğrenci hatasının sonucudur. |
| 5 · Uzman | en az 4 adım | en az 2 kazanım birlikte | En çok eleyen soru: en az bir karar noktası vardır (durumlara ayırma, örtük koşulu fark etme, sondan başa kurma veya uygun olmayan çözümü eleme). Koşullardan biri atlanırsa yanlış bir şıkka ulaşılır. | Dört çeldirici de atlanan bir koşulun ya da yarıda bırakılan bir çözümün sonucudur. |

## Tavan kuralları

- Tek formülün ya da tek tanımın doğrudan uygulanması en fazla 2 sayılır; sayıların büyük veya kesirli olması seviyeyi yükseltmez.
- Yalnız hatırlamaya dayanan bilgi sorusu en fazla 2 sayılır; bilginin nadir olması zorluk değildir.
- Uzun metin tek başına zorluk değildir: hikâye çıkarıldığında tek işlem kalıyorsa soru en fazla 2 sayılır.
- Öğretim programı dışındaki konu zorluk aracı değildir; böyle soru derecelendirilmez, kapsam dışı işaretlenir.

## Yeni nesil bağlam

Bağlam, çözüm için kullanılması gereken en az bir ilişki taşımalıdır. Sınama: hikâyedeki adları ve nesneleri silin. Koşullar hâlâ birlikte düşünülmek zorundaysa bağlam gerçektir; tek işlem kalıyorsa süstür ve seviyeyi yükseltmez. Bağlamsız cebir veya sayı sorusu da 4-5 olabilir; hikâye zorunlu değildir.

## Derslere göre zorluğun kaynağı

| Ders | 4-5'te zorluk nereden gelir | Zorluk sayılmayan |
| --- | --- | --- |
| Matematik | Koşulların birlikte kurulması, durum ayırma | Büyük sayı, uzun işlem |
| Türkçe | Örtük anlam, metinle kısmen desteklenen yakın şıklar | Nadir sözcük, parçasız tanım |
| Fen | Değişken ilişkisi, deney yorumu, birlikte değerlendirilen öncüller | Ezber ayrıntısı |
| Sosyal | Kaynak yorumu, neden-sonuç zinciri, kavram ayrımı | Tarih ve isim ezberi |

Metin gerektiren Türkçe sorusunda parça `content.passage` alanında ya da kökün içinde bulunmalıdır. İkisi de yoksa soru derecelendirilmez, kusurlu işaretlenir.

## TYT öğretim programı sınırı

Temel Matematik için sınır, ortaokul temeli ile 9. ve 10. sınıf kazanımlarıdır. Bu sınırın dayanağı iki parçadır:

- Yerel katalogdaki 125 gerçek TYT matematik sorusunun hiçbirinde logaritma, limit, türev, integral, parabol, dizi veya koordinat geometrisi anahtar sözcüğü geçmiyor.
- 9-10. sınıf kapsamı ikincil kaynaklarda tutarlı, ancak ÖSYM kılavuzundaki kapsam metni bu çalışmada doğrudan doğrulanmadı. 2027 kılavuzu yayımlanınca yeniden bakılmalı.

| Karar | Anlamı | Matematik örnekleri |
| --- | --- | --- |
| `ic` | Program içinde | Sayılar, denklem, problemler, kümeler, mantık, fonksiyon, sayma, olasılık, üçgen, dörtgen, prizma |
| `sinirda` | Sınavda seyrek veya program yeri tartışmalı; insan kararı ister | Çember, silindir, koni, küre, doğrunun analitiği |
| `dis` | TYT etiketiyle kalmamalı | Trigonometrik özdeşlik, logaritma, dizi, limit, türev, integral, parabol, ikinci dereceden eşitsizlik, koşullu olasılık |

Sosyolojinin resmî TYT Sosyal kapsamı dışında olması önceki karardır: [formal-tyt-social-completion-20261006.md](formal-tyt-social-completion-20261006.md).

## Nasıl derecelendirilir?

1. Soruyu mevcut etiketi görmeden çöz.
2. Adımları tek tek yaz ve say.
3. Tavan kurallarını uygula.
4. Adım, kazanım ve çeldirici koşullarının **hepsini** sağlayan en yüksek seviyeyi ver. Biri eksikse bir alt seviyeye in.
5. Kapsamı ayrı alana yaz; kapsam dışılığı seviyeyle karıştırma.
6. İki bağımsız derecelendirme 2 veya daha çok seviye ayrışırsa üçüncü kişi karar verir.

Öğrenci verisi sonradan denetim sağlar. Boş bırakma ve süre aşımı ayrılmadan doğru oranı tek başına seviye değiştirmez; öğrenci verisine dayanan soru bazlı değişiklik için en az 30 cevaplanmış deneme gerekir. Bu ölçütle yapılan ilk derecelendirme öğrenci verisine dayanmaz ve geçicidir.
