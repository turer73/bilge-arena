# TYT seviye 4-5 yeniden derecelendirme — 6 Aralık 2026

Ölçüt: [`difficulty-rubric@1`](tyt-difficulty-rubric.md). Canlı veritabanı yalnız okundu. Hiçbir soru, zorluk veya yayın kaydı değiştirilmedi.

Bu depo herkese açıktır. Soru bazındaki liste gerekçelerle birlikte canlı soruların çözümünü ele verdiği için depoya konmadı; pilot sorular ve cevap anahtarları da aynı nedenle depo dışındadır.

## Sonuç

Aktif 3330 TYT sorusunun 631'i seviye 4-5 etiketi taşıyor. Ölçüte göre **9'u seviye 4, hiçbiri seviye 5**. Yalnız 5 sorunun etiketi aynı kalıyor; 626 soru (%99,2) en az bir seviye aşağı iniyor.

| Eski etiket | Öneri 1 | Öneri 2 | Öneri 3 | Öneri 4 | Öneri 5 | Toplam |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 4 (Çok Zor) | 236 | 123 | 47 | 5 | 0 | 411 |
| 5 (Uzman) | 122 | 71 | 23 | 4 | 0 | 220 |
| **Toplam** | **358** | **194** | **70** | **9** | **0** | **631** |

| Ders | Öneri 1 | Öneri 2 | Öneri 3 | Öneri 4 |
| --- | ---: | ---: | ---: | ---: |
| Matematik | 31 | 61 | 39 | 3 |
| Türkçe | 101 | 54 | 8 | 0 |
| Fen | 88 | 46 | 18 | 6 |
| Sosyal | 138 | 33 | 5 | 0 |

Ayrı listeler:

- **Kapsam:** 69 soru TYT dışı. Bunların 41'i sosyoloji kategorisinden geliyor ve [6 Ekim kararını](formal-tyt-social-completion-20261006.md) izliyor; kalan 28'in 21'i fen, 7'si matematik. 41 soru ise sınırda ve insan kararı bekliyor. Fen ve matematik dışı kararlar konu uzmanına gösterilmeden uygulanmamalı.
- **Birebir tekrar (3330 sorunun tamamında):** 337 grup, 361 fazla kayıt. 38 grupta aynı soru farklı seviyede. 4-5 etiketli 141 kayıt bir tekrar grubunda. Karşılaştırma ders, parça, kök ve sırasından bağımsız şıklar üzerinden yapıldı; bütün gruplarda doğru cevap metni aynı.
- **Anahtar şüphesi:** en az iki modelin anahtardan farklı cevap verdiği veya çözemediği 12 soru. Bunlar kusur kararı değil, inceleme kuyruğudur.

## Yöntem

1. Üç model her soruyu eski etiketi, cevap anahtarını ve çözümü görmeden çözdü, adımları saydı, seviye ve kapsam verdi: Claude Sonnet, Gemini 4 Argon, DeepSeek V4 Pro. Her model 631 sorunun tamamını derecelendirdi.
2. Öneri, üç oyun ortancasıdır. Birebir tekrarlar tek seviye alsın diye grubun bütün oyları birlikte kullanıldı.
3. 366 soruda üç oy aynı, 255 soruda bir seviye, 10 soruda iki seviye açıklık var. Açıklığı iki olan 10 soru, öneri 4 alan bütün sorular ve 34 soruluk rastgele örneklem Claude oturumunda okundu; bir soruda ortanca 4 yerine 3 yazıldı.
4. Kapsam dışılık için oyların en az üçte ikisi arandı.

Codex kotası iki paketten sonra dolduğu için Codex oyları sonuca katılmadı.

## Ölçüt doğru yeri mi ölçüyor?

Ölçütün kendisini sınamak için 53 gerçek TYT matematik sorusu (2025 ve 2026, ilk 29 soru içinden metne dökülebilenler), bankadan 20 soru (sayılar ve problemler, etiket 4-5) ve 20 pilot soru karıştırıldı. Dört model kaynağı bilmeden derecelendirdi.

| Grup | Soru | Ortalama seviye | Çeyrekler |
| --- | ---: | ---: | --- |
| Canlı banka, etiket 4-5 | 20 | 1,77 | 1,31 · 1,75 · 2,25 |
| Gerçek TYT 2025-2026 | 53 | 2,98 | 2,38 · 3,00 · 3,50 |
| Pilot paket | 20 | 3,88 | 3,75 · 3,75 · 4,00 |

Ölçütte 3 "sınavın sıradan sorusu" olarak tanımlıdır ve gerçek sınav 2,98 aldı. Bankanın en zor etiketli soruları gerçek sınavın alt çeyreğinin altında kalıyor.

## Pilot paket

20 özgün soru: 10 sayılar, 10 problemler; 16'sı seviye 4, 4'ü seviye 5. Her anahtar, çözüm metninden bağımsız bir kaba kuvvet veya benzetim koduyla doğrulandı ve cevabın tek olduğu gösterildi. Çeldiricilerin hangi hatadan doğduğu paket içinde yazılıdır.

İlk sürümün kör ortalaması 3,40 idi ve gerçek sınavın zor sorularına ulaşmıyordu. 14 soru yeniden yazıldı.

## Sınırlar

- Derecelendirme modellere aittir; öğrenci ölçümü değildir. Seviye etiketi öğrenci denemesinden sonra yeniden tartılmalı.
- Pilot sorular kör ölçüm görüldükten sonra iyileştirildi ve aynı modellerle yeniden ölçüldü. 3,88 değeri bu yüzden iyimser olabilir.
- Gerçek sınav örneklemi şekle bağlı soruları içermiyor. Sınavın en zor sorularının bir kısmı dışarıda kalmış olabilir.
- 1 ile 2 arasındaki ayrım, 3 ile 4 arasındakinden daha gürültülüdür.
- Öğrenci verisi henüz çapraz denetim sağlamıyor: 631 sorunun hiçbirinde 30 cevap yok, en çok cevaplananı 27 cevap almış.
- Seviye 1-3 etiketli 2699 soru derecelendirilmedi; o etiketlerin de doğru olduğu varsayılmamalı.
