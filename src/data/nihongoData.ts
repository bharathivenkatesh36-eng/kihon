import type {
  CurriculumUnit,
  JLPTLevel,
  KanjiEntry,
  ModerationItem,
  UserProfile,
  VocabEntry,
} from '../types';

export const DESIGN_IMAGES = {
  mtFujiHero:
    'https://lh3.googleusercontent.com/aida/ALJJyrCxn_SIipXZUO_Sbgro_pQ8vCn9gwHi79BkuP5yA8FoDSTHsjAZ_V0A0sQ9H7hD2L1Gtm6sXmh29cq5e0fFhwgObMPIj8Rf7NmvKCfzVRKU7LwHSjqj9RjPtGjOQb7WSFKI529kPz4sAYfAONGHrwYp6jK4KjZ6CUHqLL9g8hyzeMYc_Fe-czbV-0X51mS53TfRV09poX-VendTWtMqGCkYDMJSQ1KBzbjaonYtq3RoVWJaHKcvev6WxU48',
  tokyoTwilight:
    'https://lh3.googleusercontent.com/aida/ALJJyrDqxxUv-3Xh7rl89PEA45Ic2Z4A9GqurS-LhFJy6La1udGcFJTPhEcxSF9x-V4Zu-AcYq3Nkce6ZQ7CM7k5Jl0Dh8kkCrDyWAScZcebGKJcxN6YLZZTmH09X9pp7G3_jEPD2FT8gh1GfbHqV7gcwlbexDapDOm64TZbGKwFvqUNmFpJ8GLfJdmO1Dy3yU-Yf2NY9gs7_Z_gk_OowwSvElx3yzGSkKDWOpHbhM1bwtSk96Me6lTHyeL7cLUGxsmNncmX6LE',
  audioStudio:
    'https://lh3.googleusercontent.com/aida/ALJJyrDmVP7796CzTPm7NrObYdsfr3yRWBqLSaXqBzpA46K-ND0tsqHvPlOoimgZzTM_yUiEaw8We_v_ceSMfm9alswKoEnAXCucfSQSUPbY7tiPtThvAXuzvHtlm8BaOZ3QL3Uozlc1rUEoxUhLgzhLeRESV-VaVUtiX02tp4bmEiTZTc4aXLGgS5Y3WJGWK2xIdzni5FyrxcHRim_WfGHxOWrXAA9snlb5iR44bqDD0Uwxn3yebu-JHRsnG20dCg',
  matchaCafe:
    'https://lh3.googleusercontent.com/aida/ALJJyrDCvzufB5zUcR9ukxqzcAAbJCidSI11VBTXuZCnMfJyhIZ3AXCaeWrTPRXJnLl49KXAr60H32L_NiU57D8zB80wqxJFzKbqi0syVuGV52Sh0kjQwI03j8Thdk0_Smini8a75I4i2wU0ZBSB51A410VeP9KqMUBoBZC6Bez8ayQn32VwmiYsmkkAE2OVmzOTF55kPIx_pBqIX948oZqwjXozttzMeD_ywVWUcXhLIueKE0VaL4dNZndRRMJPw-8A',
  toriiSakura:
    'https://lh3.googleusercontent.com/aida/ALJJyrClzoGxjhZv7rLJEj9m6bmUljOH6mKmlsSlDud9ANWqD5h-G5H2eHkmzjXmCM52lBXVwFY315nJjRbkLoXOsdoSJ2j8yjpjisbhvU6bIHR7BRGeXcVw_0REW4cWliCUn_YTrC4C8PqHCbe_MEYE6iqwK_398L9J3XMrkSLqR42tAqJtluPcXinevhX59efL2AOxUEOEJo2WQY9CdwQk9nE9g028esqKLEC6SEA4zwswGa45UVJ28-zjk3RTmVqx',
  kyotoGarden:
    'https://lh3.googleusercontent.com/aida/ALJJyrDgaR4qTKz7Y5_PCcZ0JQiC1cJiHE8m4RV4MP42NZKGv9_8Kl9qW1E_YZOgcMcY4F5xEVddIJgzqQxFQUhDTzDj5GkthLPeyOKKOf10ypsg_ZVLJnQnfw-d5t3js3up2b6dNKtgOJheitxVLsYdboTP28vn0s6rSueJcfhB7FXG5YzaJefpy7Cxa47TO38IfdbEmD1eqDo_v5DIWDhtqModUDSsYPPx4G7FWNtpjtdPMgCjwVcYtq5BvMWGEA',
  avatarAoi:
    'https://lh3.googleusercontent.com/aida/ALJJyrC3B6B2ebA740928yBZ9aoTgWZd3_tN5joZrqhTimeKN6Kg3qiFFfgNMrYb1s_rjy_G6l0I8BimhI7IpTLgIBxtQhZd3_HAlFHlPFms56anhyGAFIZpUPlLXho6W3I0q-Z9URxafDHJuL4KQiPNd9inLLi_1VlXlczheB9I3M2sTz1XpOlJxoRgGx1SOb8BU-MM9Z7805-5nG-mUmiuI4Sm0xskDB4lMKt9Y3aWEvnp-FeXCcCNzWw',
  avatarKenji:
    'https://lh3.googleusercontent.com/aida/ALJJyrDXzCRtBPzzokvfnOnTqq-65wws7XBe4kYnYm0uh65pAE8R4yLZw3i4b8nxutjjtjOrTNyZDnTr27E9cBmkojY5LS-1Su8ApjUbfEikHQePB-fECZzfK4BZ6sD17nhfjFo1ocv-isoBY_MpnkfL24Aa8xvg-UjfQ0XlgJ_N54XPg8ugP0e3LprBjTBqr0vPq541dmWIHsVtwJya33IZnNE0n798nms-D4TstxQ8156krYcTOi35ZA',
};

export const DEFAULT_USER_PROFILE: UserProfile = {
  name: 'Aoi Sato (佐藤 葵)',
  email: 'aoi.sato@example.com',
  level: 'N4',
  dailyMinutesGoal: 30,
  paceLabel: '30 min · Steady',
  streakDays: 14,
  xp: 1420,
  kanjiMastered: 317,
  dailyReminder: true,
  voiceRoomAlerts: true,
  offlinePacks: ['n4-core'],
};

export interface JLPTPathInfo {
  level: JLPTLevel;
  tabLabel: string;
  badge: string;
  badgeBg: string;
  badgeText: string;
  title: string;
  kanji: string;
  vocab: string;
  grammar: string;
  duration: string;
  objectives: string;
  reading: string;
  prereq: string;
  topics: string[];
  exam: string;
  next: string;
}

export const JLPT_PATHS: Record<JLPTLevel, JLPTPathInfo> = {
  N5: {
    level: 'N5',
    tabLabel: 'N5 Beginner',
    badge: 'JLPT N5 · 入門',
    badgeBg: 'bg-matcha-green',
    badgeText: 'text-ink-black',
    title: 'Foundation & Everyday Japanese',
    kanji: '103',
    vocab: '800',
    grammar: '65',
    duration: '12 Weeks',
    objectives:
      'Master Hiragana and Katakana, introduce yourself politely, ask for directions, order food, and read simple sentences written with basic kanji.',
    reading:
      'Slow-paced daily dialogues with furigana support, short restaurant menus, train signs, and 45-minute mock comprehension drills.',
    prereq: 'Prerequisite: None (starts with Hiragana & Katakana Studio).',
    topics: [
      'Particles は・が・を・に・で',
      'ます / ません / ました',
      'い & な Adjectives',
      '〜てください Requests',
    ],
    exam: 'Includes 3 full-length timed JLPT N5 mock exams (Language Knowledge + Listening) with instant weak-topic diagnostics.',
    next: 'Pass the N5 benchmark (80%+) to unlock JLPT N4 Elementary and earn your Nihongo Journey N5 Completion Certificate.',
  },
  N4: {
    level: 'N4',
    tabLabel: 'N4 Elementary',
    badge: 'JLPT N4 · 初級',
    badgeBg: 'bg-sky-blue',
    badgeText: 'text-ink-black',
    title: 'Conversational & Travel Fluency',
    kanji: '300',
    vocab: '1,500',
    grammar: '110',
    duration: '16 Weeks',
    objectives:
      'Navigate daily life in Japan, express intentions, give reasons, use plain vs. polite forms naturally, and read short multi-paragraph stories.',
    reading:
      'Natural-speed everyday conversations, Kyoto travel itineraries, email invitations, and 60-minute mock exams.',
    prereq: 'Prerequisite: JLPT N5 or Placement Check score >= 75%.',
    topics: [
      'Plain / Dictionary Form',
      '〜てみる & 〜てしまう',
      'Potential & Passive Verbs',
      '〜そうに / 〜らしい',
    ],
    exam: 'Includes 4 timed JLPT N4 mock exams with listening transcript review and AI Sensei error analysis.',
    next: 'Complete N4 to bridge into intermediate JLPT N3 reading and unassisted conversation rooms.',
  },
  N3: {
    level: 'N3',
    tabLabel: 'N3 Intermediate',
    badge: 'JLPT N3 · 中級',
    badgeBg: 'bg-golden-sand',
    badgeText: 'text-ink-black',
    title: 'Intermediate Reading & Nuance',
    kanji: '650',
    vocab: '3,750',
    grammar: '160',
    duration: '24 Weeks',
    objectives:
      'Read newspaper summaries, understand TV dialogue on familiar topics, and express nuanced opinions, regrets, and hypotheticals.',
    reading:
      'Contemporary Japanese essays, manga/magazine excerpts without full furigana, and natural-speed interviews.',
    prereq: 'Prerequisite: JLPT N4 mastery.',
    topics: [
      'Causative-Passive 〜させられる',
      'Keigo Foundations (尊敬語・謙譲語)',
      '〜わけにはいかない',
      'Conjunctions & Discourse',
    ],
    exam: 'Includes 4 full JLPT N3 mock exams with section-by-section pacing analytics.',
    next: 'Advance to JLPT N2 Upper Intermediate for business Japanese and native media.',
  },
  N2: {
    level: 'N2',
    tabLabel: 'N2 Upper Intermediate',
    badge: 'JLPT N2 · 中上級',
    badgeBg: 'bg-sakura-pink',
    badgeText: 'text-ink-black',
    title: 'Professional & Media Fluency',
    kanji: '1,000',
    vocab: '6,000',
    grammar: '195',
    duration: '28 Weeks',
    objectives:
      'Read editorials and critiques, follow fast-paced native discussions, and write structured business emails in appropriate Keigo.',
    reading:
      'Long-form journalism, workplace memos, radio podcasts, and abstract argumentation passages.',
    prereq: 'Prerequisite: JLPT N3 mastery.',
    topics: [
      'Formal Written 〜に際して',
      'Business Keigo Registers',
      '〜ざるを得ない',
      'Complex Clause Embedding',
    ],
    exam: 'Includes 5 full JLPT N2 timed mock exams calibrated to official scoring curves.',
    next: 'Unlock JLPT N1 Advanced—the pinnacle of Japanese literary and professional mastery.',
  },
  N1: {
    level: 'N1',
    tabLabel: 'N1 Advanced',
    badge: 'JLPT N1 · 上級',
    badgeBg: 'bg-light-primary',
    badgeText: 'text-pure-white',
    title: 'Native-Level Literary & Academic Mastery',
    kanji: '2,136',
    vocab: '10,000+',
    grammar: '220+',
    duration: '36 Weeks',
    objectives:
      'Comprehend complex literature, legal/academic prose, subtle irony, and nuanced spoken debates at full native speed.',
    reading:
      'Classical-influenced idioms, literary fiction, university lectures, and unscripted panel debates.',
    prereq: 'Prerequisite: JLPT N2 mastery.',
    topics: [
      'Literary 〜ごとき / 〜まじき',
      'Classical Auxiliaries',
      'Rhetorical Inversion',
      'Nuanced Idiomatic Compounds',
    ],
    exam: 'Includes 5 full JLPT N1 endurance mock exams with deep reading-speed telemetry.',
    next: 'Graduate with the Nihongo Journey N1 Mastery Certificate and mentor newer learners in Community.',
  },
};

export const KANJI_DATA: KanjiEntry[] = [
  { ch: '日', on: 'ニチ・ジツ', kun: 'ひ・か', mean: 'Day, Sun', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '日 (sun) · 日本 (Japan), 毎日 (every day)' },
  { ch: '月', on: 'ゲツ・ガツ', kun: 'つき', mean: 'Month, Moon', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '月 (moon) · 一月 (January), 今月 (this month)' },
  { ch: '火', on: 'カ', kun: 'ひ', mean: 'Fire', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '火 (fire) · 火曜日 (Tuesday), 花火 (fireworks)' },
  { ch: '水', on: 'スイ', kun: 'みず', mean: 'Water', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '水 (water) · 水曜日 (Wednesday), お水 (water)' },
  { ch: '木', on: 'モク・ボク', kun: 'き', mean: 'Tree, Wood', strokes: 4, level: 'JLPT N5', jlpt: 'N5', rad: '木 (tree) · 木曜日 (Thursday), 大木 (big tree)' },
  { ch: '金', on: 'キン・コン', kun: 'かね', mean: 'Gold, Money', strokes: 8, level: 'JLPT N5', jlpt: 'N5', rad: '金 (gold) · 金曜日 (Friday), お金 (money)' },
  { ch: '土', on: 'ド・ト', kun: 'つち', mean: 'Earth, Soil', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '土 (earth) · 土曜日 (Saturday), 土地 (land)' },
  { ch: '山', on: 'サン', kun: 'やま', mean: 'Mountain', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '山 (mountain) · 富士山 (Mt. Fuji), 登山 (climbing)' },
  { ch: '川', on: 'セン', kun: 'かわ', mean: 'River', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '川 (river) · 小川 (stream), 川口 (river mouth)' },
  { ch: '人', on: 'ジン・ニン', kun: 'ひと', mean: 'Person', strokes: 2, level: 'JLPT N5', jlpt: 'N5', rad: '人 (person) · 日本人 (Japanese person), 一人 (one person)' },
  { ch: '口', on: 'コウ・ク', kun: 'くち', mean: 'Mouth, Gate', strokes: 3, level: 'JLPT N5', jlpt: 'N5', rad: '口 (mouth) · 入口 (entrance), 出口 (exit)' },
  { ch: '本', on: 'ホン', kun: 'もと', mean: 'Book, Origin', strokes: 5, level: 'JLPT N5', jlpt: 'N5', rad: '木 (tree) · 日本 (Japan), 本屋 (bookstore)' },
  { ch: '旅', on: 'リョ', kun: 'たび', mean: 'Journey, Travel', strokes: 10, level: 'JLPT N4', jlpt: 'N4', rad: '方 (direction) · 旅行 (travel), 旅館 (ryokan)' },
  { ch: '駅', on: 'エキ', kun: '—', mean: 'Train Station', strokes: 14, level: 'JLPT N4', jlpt: 'N4', rad: '馬 (horse) · 駅前 (station front), 東京駅 (Tokyo Station)' },
  { ch: '音', on: 'オン・イン', kun: 'おと・ね', mean: 'Sound, Music', strokes: 9, level: 'JLPT N4', jlpt: 'N4', rad: '音 (sound) · 音楽 (music), 発音 (pronunciation)' },
  { ch: '空', on: 'クウ', kun: 'そら・あ(く)', mean: 'Sky, Empty', strokes: 8, level: 'JLPT N4', jlpt: 'N4', rad: '穴 (hole) · 空港 (airport), 青空 (blue sky)' },
  { ch: '海', on: 'カイ', kun: 'うみ', mean: 'Sea, Ocean', strokes: 9, level: 'JLPT N4', jlpt: 'N4', rad: '水 (water) · 海外 (overseas), 日本海 (Sea of Japan)' },
  { ch: '花', on: 'カ', kun: 'はな', mean: 'Flower', strokes: 7, level: 'JLPT N4', jlpt: 'N4', rad: '艹 (grass) · 花見 (flower viewing), 花火 (fireworks)' },
  { ch: '雨', on: 'ウ', kun: 'あめ', mean: 'Rain', strokes: 8, level: 'JLPT N5', jlpt: 'N5', rad: '雨 (rain) · 大雨 (heavy rain), 雨天 (rainy weather)' },
  { ch: '電', on: 'デン', kun: '—', mean: 'Electricity', strokes: 13, level: 'JLPT N5', jlpt: 'N5', rad: '雨 (rain) · 電車 (train), 電話 (telephone)' },
  { ch: '車', on: 'シャ', kun: 'くるま', mean: 'Car, Vehicle', strokes: 7, level: 'JLPT N5', jlpt: 'N5', rad: '車 (vehicle) · 電車 (train), 自転車 (bicycle)' },
  { ch: '読', on: 'ドク・トク', kun: 'よ(む)', mean: 'Read', strokes: 14, level: 'JLPT N5', jlpt: 'N5', rad: '言 (speech) · 読書 (reading), 読み方 (reading way)' },
  { ch: '書', on: 'ショ', kun: 'か(く)', mean: 'Write', strokes: 10, level: 'JLPT N5', jlpt: 'N5', rad: '曰 (say) · 辞書 (dictionary), 図書館 (library)' },
  { ch: '桜', on: 'オウ', kun: 'さくら', mean: 'Cherry Blossom', strokes: 10, level: 'JLPT N4', jlpt: 'N4', rad: '木 (tree) · 桜餅 (sakuramochi), 夜桜 (night sakura)' },
];

export const FEATURED_KANJI_CHARS = ['旅', '駅', '桜', '音'];

export type KanaEntry = [string, string, string, string] | null;

export const GOJUON_DATA: KanaEntry[] = [
  ['あ', 'ア', 'a', 'bg-washi-white'], ['い', 'イ', 'i', 'bg-washi-white'], ['う', 'ウ', 'u', 'bg-washi-white'], ['え', 'エ', 'e', 'bg-washi-white'], ['お', 'オ', 'o', 'bg-washi-white'],
  ['か', 'カ', 'ka', 'bg-sakura-pink/25'], ['き', 'キ', 'ki', 'bg-sakura-pink/25'], ['く', 'ク', 'ku', 'bg-sakura-pink/25'], ['け', 'ケ', 'ke', 'bg-sakura-pink/25'], ['こ', 'コ', 'ko', 'bg-sakura-pink/25'],
  ['さ', 'サ', 'sa', 'bg-sky-blue/25'], ['し', 'シ', 'shi', 'bg-sky-blue/25'], ['す', 'ス', 'su', 'bg-sky-blue/25'], ['せ', 'セ', 'se', 'bg-sky-blue/25'], ['そ', 'ソ', 'so', 'bg-sky-blue/25'],
  ['た', 'タ', 'ta', 'bg-golden-sand/25'], ['ち', 'チ', 'chi', 'bg-golden-sand/25'], ['つ', 'ツ', 'tsu', 'bg-golden-sand/25'], ['て', 'テ', 'te', 'bg-golden-sand/25'], ['と', 'ト', 'to', 'bg-golden-sand/25'],
  ['な', 'ナ', 'na', 'bg-matcha-green/25'], ['に', 'ニ', 'ni', 'bg-matcha-green/25'], ['ぬ', 'ヌ', 'nu', 'bg-matcha-green/25'], ['ね', 'ネ', 'ne', 'bg-matcha-green/25'], ['の', 'ノ', 'no', 'bg-matcha-green/25'],
  ['は', 'ハ', 'ha', 'bg-washi-white'], ['ひ', 'ヒ', 'hi', 'bg-washi-white'], ['ふ', 'フ', 'fu', 'bg-washi-white'], ['へ', 'ヘ', 'he', 'bg-washi-white'], ['ほ', 'ホ', 'ho', 'bg-washi-white'],
  ['ま', 'マ', 'ma', 'bg-sakura-pink/25'], ['み', 'ミ', 'mi', 'bg-sakura-pink/25'], ['む', 'ム', 'mu', 'bg-sakura-pink/25'], ['め', 'メ', 'me', 'bg-sakura-pink/25'], ['も', 'モ', 'mo', 'bg-sakura-pink/25'],
  ['や', 'ヤ', 'ya', 'bg-sky-blue/25'], null, ['ゆ', 'ユ', 'yu', 'bg-sky-blue/25'], null, ['よ', 'ヨ', 'yo', 'bg-sky-blue/25'],
  ['ら', 'ラ', 'ra', 'bg-golden-sand/25'], ['り', 'リ', 'ri', 'bg-golden-sand/25'], ['る', 'ル', 'ru', 'bg-golden-sand/25'], ['れ', 'レ', 're', 'bg-golden-sand/25'], ['ろ', 'ロ', 'ro', 'bg-golden-sand/25'],
  ['わ', 'ワ', 'wa', 'bg-matcha-green/25'], null, null, null, ['を', 'ヲ', 'wo', 'bg-matcha-green/25'],
  ['ん', 'ン', 'n', 'bg-golden-sand/40'], null, null, null, null,
];

export const DAKUTEN_DATA: KanaEntry[] = [
  ['が', 'ガ', 'ga', 'bg-washi-white'], ['ぎ', 'ギ', 'gi', 'bg-washi-white'], ['ぐ', 'グ', 'gu', 'bg-washi-white'], ['げ', 'ゲ', 'ge', 'bg-washi-white'], ['ご', 'ゴ', 'go', 'bg-washi-white'],
  ['ざ', 'ザ', 'za', 'bg-sakura-pink/25'], ['じ', 'ジ', 'ji', 'bg-sakura-pink/25'], ['ず', 'ズ', 'zu', 'bg-sakura-pink/25'], ['ぜ', 'ゼ', 'ze', 'bg-sakura-pink/25'], ['ぞ', 'ゾ', 'zo', 'bg-sakura-pink/25'],
  ['だ', 'ダ', 'da', 'bg-sky-blue/25'], ['ぢ', 'ヂ', 'ji (di)', 'bg-sky-blue/25'], ['づ', 'ヅ', 'zu (du)', 'bg-sky-blue/25'], ['で', 'デ', 'de', 'bg-sky-blue/25'], ['ど', 'ド', 'do', 'bg-sky-blue/25'],
  ['ば', 'バ', 'ba', 'bg-golden-sand/25'], ['び', 'ビ', 'bi', 'bg-golden-sand/25'], ['ぶ', 'ブ', 'bu', 'bg-golden-sand/25'], ['べ', 'ベ', 'be', 'bg-golden-sand/25'], ['ぼ', 'ボ', 'bo', 'bg-golden-sand/25'],
  ['ぱ', 'パ', 'pa', 'bg-matcha-green/25'], ['ぴ', 'ピ', 'pi', 'bg-matcha-green/25'], ['ぷ', 'プ', 'pu', 'bg-matcha-green/25'], ['ぺ', 'ペ', 'pe', 'bg-matcha-green/25'], ['ぽ', 'ポ', 'po', 'bg-matcha-green/25'],
];

export const YOON_DATA: KanaEntry[] = [
  ['きゃ', 'キャ', 'kya', 'bg-washi-white'], ['きゅ', 'キュ', 'kyu', 'bg-washi-white'], ['きょ', 'キョ', 'kyo', 'bg-washi-white'],
  ['しゃ', 'シャ', 'sha', 'bg-sakura-pink/25'], ['しゅ', 'シュ', 'shu', 'bg-sakura-pink/25'], ['しょ', 'ショ', 'sho', 'bg-sakura-pink/25'],
  ['ちゃ', 'チャ', 'cha', 'bg-sky-blue/25'], ['ちゅ', 'チュ', 'chu', 'bg-sky-blue/25'], ['ちょ', 'チョ', 'cho', 'bg-sky-blue/25'],
  ['にゃ', 'ニャ', 'nya', 'bg-golden-sand/25'], ['にゅ', 'ニュ', 'nyu', 'bg-golden-sand/25'], ['にょ', 'ニョ', 'nyo', 'bg-golden-sand/25'],
  ['ひゃ', 'ヒャ', 'hya', 'bg-matcha-green/25'], ['ひゅ', 'ヒュ', 'hyu', 'bg-matcha-green/25'], ['ひょ', 'ヒョ', 'hyo', 'bg-matcha-green/25'],
  ['みゃ', 'ミャ', 'mya', 'bg-washi-white'], ['みゅ', 'ミュ', 'myu', 'bg-washi-white'], ['みょ', 'ミョ', 'myo', 'bg-washi-white'],
  ['りゃ', 'リャ', 'rya', 'bg-sakura-pink/25'], ['りゅ', 'リュ', 'ryu', 'bg-sakura-pink/25'], ['りょ', 'リョ', 'ryo', 'bg-sakura-pink/25'],
  ['ぎゃ', 'ギャ', 'gya', 'bg-sky-blue/25'], ['ぎゅ', 'ギュ', 'gyu', 'bg-sky-blue/25'], ['ぎょ', 'ギョ', 'gyo', 'bg-sky-blue/25'],
  ['じゃ', 'ジャ', 'ja', 'bg-golden-sand/25'], ['じゅ', 'ジュ', 'ju', 'bg-golden-sand/25'], ['じょ', 'ジョ', 'jo', 'bg-golden-sand/25'],
  ['びゃ', 'ビャ', 'bya', 'bg-matcha-green/25'], ['びゅ', 'ビュ', 'byu', 'bg-matcha-green/25'], ['びょ', 'ビョ', 'byo', 'bg-matcha-green/25'],
  ['ぴゃ', 'ピャ', 'pya', 'bg-washi-white'], ['ぴゅ', 'ピュ', 'pyu', 'bg-washi-white'], ['ぴょ', 'ピョ', 'pyo', 'bg-washi-white'],
];

export const VOCAB_DATA: VocabEntry[] = [
  {
    id: 'omiyage',
    word: 'お土産',
    reading: 'おみやげ',
    pitchLabel: 'Pitch [0] Heiban',
    pitchSteps: [0, 1, 1, 1, 1],
    meaning: 'Souvenir, gift brought back from a trip.',
    exampleJp: '京都でお土産を買いました。',
    exampleEn: 'I bought souvenirs in Kyoto.',
    level: 'N4',
    register: 'Polite',
  },
  {
    id: 'yoyaku',
    word: '予約',
    reading: 'よやく',
    pitchLabel: 'Pitch [0] Noun / する',
    pitchSteps: [0, 1, 1],
    meaning: 'Reservation, booking (hotels, restaurants, trains).',
    exampleJp: '明日の夜、二人で予約したいです。',
    exampleEn: 'I would like to make a reservation for two tomorrow evening.',
    level: 'N4',
    register: 'Standard',
  },
  {
    id: 'shuppatsu',
    word: '出発',
    reading: 'しゅっぱつ',
    pitchLabel: 'Pitch [0] Noun / する',
    pitchSteps: [0, 1, 1, 1],
    meaning: 'Departure, setting off on a journey.',
    exampleJp: '新幹線は九時に出発します。',
    exampleEn: 'The Shinkansen departs at nine o’clock.',
    level: 'N4',
    register: 'Standard',
  },
  {
    id: 'annai',
    word: '案内',
    reading: 'あんない',
    pitchLabel: 'Pitch [3] Nakadaka',
    pitchSteps: [0, 1, 1, 0],
    meaning: 'Guidance, showing someone around, information.',
    exampleJp: '京都駅を案内していただけませんか。',
    exampleEn: 'Could you kindly show me around Kyoto Station?',
    level: 'N4',
    register: 'Keigo-friendly',
  },
];

export const QUIZ_QUESTIONS = [
  {
    prompt: 'Choose the correct particle: 図書館（　）本を借ります。',
    options: ['A. に', 'B. で', 'C. を', 'D. へ'],
    correctIndex: 1,
    feedback: 'Correct! で marks the location where an action (borrowing a book) takes place.',
  },
  {
    prompt: 'Choose the polite favor form: 駅まで送って（　）。',
    options: ['A. ください', 'B. いただけませんか', 'C. みろ', 'D. しまう'],
    correctIndex: 1,
    feedback: '〜ていただけませんか is the softest polite request ("Could you kindly take me...").',
  },
  {
    prompt: 'Which particle marks a destination of movement: 来月、京都（　）行きます。',
    options: ['A. で', 'B. から', 'C. に', 'D. は'],
    correctIndex: 2,
    feedback: 'に (or へ) marks the destination of movement verbs like 行く, 来る, and 帰る.',
  },
  {
    prompt: 'Pick the reading for 出発 (Departure):',
    options: ['A. しゅつはつ', 'B. しゅっぱつ', 'C. であい', 'D. しっぱつ'],
    correctIndex: 1,
    feedback: '出発 is read しゅっぱつ with a small っ (sokuon) and p-sound (handakuten).',
  },
  {
    prompt: 'Choose the particle for existing location: 駅の前（　）カフェがあります。',
    options: ['A. で', 'B. を', 'C. に', 'D. の'],
    correctIndex: 2,
    feedback: 'With existence verbs (ある・いる), use に for the location where something exists.',
  },
];

export const SRS_DECK = [
  { word: '出発', reading: 'しゅっぱつ', meaning: 'Departure', level: 'JLPT N4' },
  { word: '予約', reading: 'よやく', meaning: 'Reservation / Booking', level: 'JLPT N4' },
  { word: '旅館', reading: 'りょかん', meaning: 'Traditional Japanese Inn', level: 'JLPT N4' },
  { word: '切符', reading: 'きっぷ', meaning: 'Ticket (train / bus)', level: 'JLPT N5' },
  { word: 'お土産', reading: 'おみやげ', meaning: 'Travel Souvenir', level: 'JLPT N4' },
  { word: '案内', reading: 'あんない', meaning: 'Guidance / Information', level: 'JLPT N4' },
];

export const KANA_DRILL_BANK = [
  { h: 'あ', k: 'ア', r: 'a', d: ['a', 'i', 'o', 'u'] },
  { h: 'き', k: 'キ', r: 'ki', d: ['ki', 'sa', 'chi', 'ri'] },
  { h: 'し', k: 'シ', r: 'shi', d: ['shi', 'tsu', 'so', 'n'] },
  { h: 'つ', k: 'ツ', r: 'tsu', d: ['tsu', 'shi', 'su', 'te'] },
  { h: 'ね', k: 'ネ', r: 'ne', d: ['ne', 'wa', 're', 'nu'] },
  { h: 'は', k: 'ハ', r: 'ha', d: ['ha', 'ho', 'ma', 'pa'] },
  { h: 'む', k: 'ム', r: 'mu', d: ['mu', 'su', 'mo', 'me'] },
  { h: 'よ', k: 'ヨ', r: 'yo', d: ['yo', 'yu', 'ya', 'ko'] },
  { h: 'ら', k: 'ラ', r: 'ra', d: ['ra', 'fu', 'ta', 'wa'] },
  { h: 'を', k: 'ヲ', r: 'wo', d: ['wo', 'a', 'n', 'o'] },
];

export const INITIAL_CURRICULUM_UNITS: CurriculumUnit[] = [
  {
    id: 'n4-u4',
    title: 'JLPT N4 · Unit 4: Polite Requests (〜ていただけますか)',
    level: 'N4',
    kanjiCount: 12,
    vocabCount: 35,
    mediaNote: '1 Audio Dialogue',
    status: 'Published',
  },
  {
    id: 'n3-u9',
    title: 'JLPT N3 · Unit 9: Business Keigo Foundations',
    level: 'N3',
    kanjiCount: 18,
    vocabCount: 42,
    mediaNote: 'Draft Audio',
    status: 'In Review',
  },
  {
    id: 'n5-u1',
    title: 'JLPT N5 · Unit 1: First Greetings & Self-Introductions',
    level: 'N5',
    kanjiCount: 10,
    vocabCount: 28,
    mediaNote: '2 Audio Dialogues',
    status: 'Published',
  },
];

export const INITIAL_MODERATION_QUEUE: ModerationItem[] = [
  {
    id: 'mod-1',
    title: 'Voice Room Host Application · Haruki M.',
    description: 'Native Kyoto speaker applying to host N3/N4 evening conversation rooms.',
    applicant: 'Haruki M.',
    status: 'pending',
  },
  {
    id: 'mod-2',
    title: 'Community Study Guide Review · Kana Mnemonics',
    description: 'Illustrated katakana シ vs ツ visual guide submitted for the N5 Starter Pack.',
    applicant: 'Mina K.',
    status: 'pending',
  },
];

export function speakJapaneseText(text: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'ja-JP';
        utter.rate = 0.85;
        utter.onend = () => resolve();
        utter.onerror = () => resolve();
        window.speechSynthesis.speak(utter);
        setTimeout(() => resolve(), 2200);
        return;
      } catch {
        // Fallback silently below
      }
    }
    setTimeout(() => resolve(), 900);
  });
}
