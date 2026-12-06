/**
 * Soru zorluk ölçütü — tek kaynak.
 * Açıklamalı belge: docs/quality/tyt-difficulty-rubric.md
 * Kullanan: /api/admin/generate-questions.
 *
 * Ölçüt sınavın kendi ölçeğine göredir: 3 = sınavın sıradan sorusu,
 * 4 = seçici soru, 5 = en çok eleyen soru. Arayüz adları (Kolay…Uzman) değişmez.
 */
export const DIFFICULTY_RUBRIC_VERSION = 'difficulty-rubric@1'

export const STEP_DEFINITION =
  'ADIM: öğrencinin kendisinin karar verdiği ve sonucu bir sonraki işleme giren ara çıkarımdır. Dört işlem, sadeleştirme ve verilen sayıyı formüle yazmak ayrı adım sayılmaz.'

export const DIFFICULTY_LEVELS = {
  1: {
    label: 'Kolay',
    steps: '1 adım',
    outcomes: 'tek kazanım',
    demand: 'Tanım, kural veya tek işlem doğrudan uygulanır.',
    distractors: 'Çeldiriciler temel kavram karışıklığını yoklar.',
  },
  2: {
    label: 'Orta',
    steps: '1-2 adım',
    outcomes: 'tek kazanım',
    demand: 'Bilinen bir formül veya kural tanıdık bir durumda kullanılır; yöntem kökten hemen anlaşılır.',
    distractors: 'En az 2 çeldirici tipik bir hatanın sonucudur.',
  },
  3: {
    label: 'Zor',
    steps: '2-3 adım',
    outcomes: '1-2 kazanım',
    demand: 'Sınavın sıradan sorusu: öğrenci verilenleri ifadeye çevirir veya metinden çıkarım yapar, sonra çözer.',
    distractors: 'En az 3 çeldirici tipik bir hatanın sonucudur.',
  },
  4: {
    label: 'Çok Zor',
    steps: '3-4 adım',
    outcomes: 'en az 2 kazanım birlikte ya da tek kazanımda alışılmadık strateji',
    demand: 'Seçici soru: yöntem kökten okunmaz; ilişkiyi öğrenci kurar. Formülü bilmek tek başına sonuca götürmez.',
    distractors: 'En az 3 çeldirici, çözümün belirli bir adımında yapılan gerçek bir öğrenci hatasının sonucudur.',
  },
  5: {
    label: 'Uzman',
    steps: 'en az 4 adım',
    outcomes: 'en az 2 kazanım birlikte',
    demand: 'En çok eleyen soru: en az bir karar noktası vardır (durumlara ayırma, örtük koşulu fark etme, sondan başa kurma veya uygun olmayan çözümü eleme). Koşullardan biri atlanırsa yanlış bir şıkka ulaşılır.',
    distractors: 'Dört çeldirici de atlanan bir koşulun ya da yarıda bırakılan bir çözümün sonucudur.',
  },
}

export const DIFFICULTY_CAPS = [
  'Tek formülün ya da tek tanımın doğrudan uygulanması en fazla 2 sayılır; sayıların büyük veya kesirli olması seviyeyi yükseltmez.',
  'Yalnız hatırlamaya dayanan bilgi sorusu en fazla 2 sayılır; bilginin nadir olması zorluk değildir.',
  'Uzun metin tek başına zorluk değildir: hikâye çıkarıldığında tek işlem kalıyorsa soru en fazla 2 sayılır.',
  'Öğretim programı dışındaki konu zorluk aracı değildir; böyle soru derecelendirilmez, kapsam dışı işaretlenir.',
]

export const SUBJECT_DEMANDS = {
  matematik: 'Zorluğu işlem yükünden değil, koşulların birlikte kurulmasından üret. Sayılar elde hesaplanabilir kalsın.',
  turkce: 'Zorluğu metnin örtük anlamından ve birbirine yakın, metinle kısmen desteklenen şıklardan üret; nadir sözcükten üretme.',
  fen: 'Zorluğu değişkenler arası ilişkiden, deney yorumundan ve birlikte değerlendirilen öncüllerden üret; ezber ayrıntısından üretme.',
  sosyal: 'Zorluğu kaynak metin yorumundan, neden-sonuç zincirinden ve kavramların ayırt edilmesinden üret; tarih veya isim ezberinden üretme.',
}

// TYT 2027'ye girecek kuşak 2018 öğretim programına tabidir (9. ve 10. sınıf + ortaokul temeli).
export const TYT_SCOPE_LIMITS = {
  matematik: 'TYT SINIRI: ortaokul temeli ile 9. ve 10. sınıf kazanımları. Trigonometrik özdeşlik, logaritma, dizi, limit, türev, integral, parabol grafiği, ikinci dereceden eşitsizlik ve koşullu olasılık KULLANMA.',
  turkce: 'TYT SINIRI: sözcükte, cümlede ve paragrafta anlam ile temel dil bilgisi, yazım ve noktalama. Edebiyat tarihi, yazar-eser ve edebî akım bilgisi KULLANMA.',
  fen: 'TYT SINIRI: 9. ve 10. sınıf fizik, kimya, biyoloji kazanımları. 11. ve 12. sınıf konuları (ör. atışlar, tork, kimyasal denge, organik kimya, sistemlerin ayrıntılı fizyolojisi) KULLANMA.',
  sosyal: 'TYT SINIRI: ortak tarih, coğrafya, felsefe ve din kültürü dersleri. Sosyoloji, psikoloji, seçmeli ders ve AYT düzeyi alan ayrıntısı KULLANMA.',
}

/** @param {unknown} value @returns {1 | 2 | 3 | 4 | 5 | null} */
export function parseDifficulty(value) {
  const numeric = typeof value === 'string' && /^[1-5]$/.test(value.trim()) ? Number(value) : value
  return numeric === 1 || numeric === 2 || numeric === 3 || numeric === 4 || numeric === 5 ? numeric : null
}

/**
 * Üretim istemine eklenecek zorluk bölümü.
 * wordquest zorluğu CEFR rehberiyle belirlendiği için boş döner.
 *
 * @param {{ game: string, difficulty: unknown, examRef?: string | null }} input
 * @returns {string}
 */
export function buildDifficultyPrompt({ game, difficulty, examRef = null }) {
  const level = parseDifficulty(difficulty)
  const subjectDemand = SUBJECT_DEMANDS[/** @type {keyof typeof SUBJECT_DEMANDS} */ (game)]
  if (!level || !subjectDemand) return ''

  const spec = DIFFICULTY_LEVELS[level]
  const lines = [
    '',
    '',
    `ZORLUK ÖLÇÜTÜ (${DIFFICULTY_RUBRIC_VERSION}) — HEDEF SEVİYE ${level}/5 (${spec.label}):`,
    `- ${STEP_DEFINITION}`,
    `- Çözüm uzunluğu: ${spec.steps}; kapsam: ${spec.outcomes}.`,
    `- Beklenen düşünme: ${spec.demand}`,
    `- Çeldirici: ${spec.distractors}`,
    `- ${subjectDemand}`,
    ...DIFFICULTY_CAPS.map((cap) => `- ${cap}`),
  ]
  const scope = examRef === 'TYT' ? TYT_SCOPE_LIMITS[/** @type {keyof typeof TYT_SCOPE_LIMITS} */ (game)] : null
  if (scope) lines.push(`- ${scope} Yukarıdaki konu listesinde bu sınırla çelişen başlık varsa o başlığı kullanma.`)
  if (level >= 4) {
    lines.push(
      `- YAZMADAN ÖNCE DENETLE: soruyu kendin çöz ve adımları say. ${spec.steps} çıkmıyorsa ya da bir formülle hemen bitiyorsa soruyu at, yenisini kur.`,
      '- "solution" alanında adımları sırayla yaz; her çeldiricinin hangi hatadan doğduğunu değeriyle birlikte kısaca belirt.',
    )
  }
  return lines.join('\n')
}
