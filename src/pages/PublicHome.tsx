import { ArrowRight } from 'lucide-react';
import type { RouteId } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface PublicHomeProps {
  onNavigate: (route: RouteId, hash?: string) => void;
}

export function PublicHome({ onNavigate }: PublicHomeProps) {
  return (
    <>
      {/* Band 1: Vibrant Deep Indigo Hero with Mt. Fuji & Sakura */}
      <section className="bg-deep-indigo text-pure-white border-b border-ink-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6 flex flex-col gap-6">
            <div className="inline-flex items-center gap-2 self-start px-3.5 py-1.5 bg-golden-sand text-ink-black rounded-sm">
              <span className="font-label text-label-sm tracking-wide">
                日本語の旅 · Complete Learning Ecosystem
              </span>
            </div>

            <h1 className="font-headline text-display-lg-mobile md:text-display-lg text-pure-white text-balance">
              Your journey to understanding Japanese.
            </h1>

            <p className="font-body text-body-lg text-washi-white max-w-prose text-pretty">
              Master JLPT N5–N1 with expressive Kanji &amp; Kana studios, pitch-accent audio labs,
              an adaptive AI Sensei, and live Kyoto &amp; Tokyo conversation rooms.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('auth', 'register')}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                Begin Your Journey
              </button>
              <button
                type="button"
                onClick={() => onNavigate('paths')}
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] bg-pure-white text-ink-black rounded-sm font-label text-label-lg hover:bg-washi-white transition-colors"
              >
                Explore Learning Paths
              </button>
            </div>

            <div className="pt-6 border-t border-sky-blue/30 grid grid-cols-3 gap-6">
              <div>
                <p className="font-headline text-headline-md text-golden-sand tabular-nums">N5–N1</p>
                <p className="font-body text-body-sm text-washi-white">Structured JLPT paths</p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-sakura-pink tabular-nums">2,136</p>
                <p className="font-body text-body-sm text-washi-white">Jōyō Kanji &amp; strokes</p>
              </div>
              <div>
                <p className="font-headline text-headline-md text-sky-blue tabular-nums">24/7</p>
                <p className="font-body text-body-sm text-washi-white">AI Sensei &amp; voice rooms</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <figure className="border-2 border-golden-sand rounded-lg overflow-hidden bg-ink-black p-2">
              <SafeImage
                src={DESIGN_IMAGES.mtFujiHero}
                alt="Mount Fuji at dawn reflected in calm lake waters framed by cherry blossoms"
                fallbackKanji="富士"
                fallbackLabel="富士山と桜 · Yamanashi, Japan"
                className="w-full h-[360px] lg:h-[460px] object-cover rounded-md"
              />
              <figcaption className="pt-2 px-2 pb-1 flex items-center justify-between text-body-sm text-washi-white">
                <span>富士山と桜 · Yamanashi, Japan</span>
                <span className="px-2 py-0.5 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm">
                  学習の旅
                </span>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Band 2: Five Core Skills (Washi White + Vibrant Colour-Blocked Pillars) */}
      <section id="features" className="bg-washi-white border-b border-ink-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end mb-12">
            <div className="lg:col-span-7">
              <span className="inline-block px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-2">
                Five Core Skills · 五つの基礎
              </span>
              <h2 className="font-headline text-display-md-mobile md:text-display-md text-ink-black text-balance">
                Every pillar of Japanese fluency, designed with distinct character.
              </h2>
            </div>
            <p className="lg:col-span-5 font-body text-body-lg text-light-on-surface-variant text-pretty">
              Move seamlessly from your first Hiragana brush stroke to pitch-accurate Tokyo
              conversation, Keigo etiquette, and unassisted novel reading.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <button
              type="button"
              onClick={() => onNavigate('kanji')}
              className="text-left bg-pure-white border border-ink-black rounded-md p-6 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
            >
              <div>
                <span className="inline-flex items-center justify-center px-2.5 py-1.5 bg-light-primary/10 text-light-primary border border-light-primary rounded-sm font-headline text-headline-md leading-none mb-4">
                  文字
                </span>
                <h3 className="font-title text-title-md text-ink-black mb-1">Kana &amp; Kanji</h3>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Stroke-order animations, interactive handwriting canvas, radicals, and
                  Onyomi/Kunyomi drills.
                </p>
              </div>
              <span className="font-label text-label-sm text-light-primary">
                46×2 Kana · 2,136 Kanji
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('studio', 'vocab')}
              className="text-left bg-deep-indigo text-pure-white border border-ink-black rounded-md p-6 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
            >
              <div>
                <span className="inline-flex items-center justify-center px-2.5 py-1.5 bg-golden-sand text-ink-black rounded-sm font-headline text-headline-md leading-none mb-4">
                  単語
                </span>
                <h3 className="font-title text-title-md text-pure-white mb-1">Vocabulary</h3>
                <p className="font-body text-body-sm text-washi-white">
                  Editorial dictionary with pitch-accent curves, counters, Keigo register tags, and
                  SRS.
                </p>
              </div>
              <span className="font-label text-label-sm text-golden-sand">
                10,000+ Curated Words
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('studio', 'grammar')}
              className="text-left bg-matcha-green text-ink-black border border-ink-black rounded-md p-6 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
            >
              <div>
                <span className="inline-flex items-center justify-center px-2.5 py-1.5 bg-pure-white text-ink-black rounded-sm font-headline text-headline-md leading-none mb-4">
                  文法
                </span>
                <h3 className="font-title text-title-md text-ink-black mb-1">Grammar</h3>
                <p className="font-body text-body-sm text-ink-black">
                  Visual particle breakdowns, sentence-builder tiles, and polite vs. casual
                  comparisons.
                </p>
              </div>
              <span className="font-label text-label-sm text-ink-black">650+ Patterns N5–N1</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('studio', 'listening')}
              className="text-left bg-sky-blue text-ink-black border border-ink-black rounded-md p-6 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
            >
              <div>
                <span className="inline-flex items-center justify-center px-2.5 py-1.5 bg-deep-indigo text-pure-white rounded-sm font-headline text-headline-md leading-none mb-4">
                  聴解
                </span>
                <h3 className="font-title text-title-md text-ink-black mb-1">Listening Lab</h3>
                <p className="font-body text-body-sm text-ink-black">
                  Waveform audio studio, shadowing recording, speed control, and synced transcripts.
                </p>
              </div>
              <span className="font-label text-label-sm text-ink-black">
                Native Tokyo &amp; Kansai
              </span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('studio', 'reading')}
              className="text-left bg-sakura-pink text-ink-black border border-ink-black rounded-md p-6 flex flex-col justify-between gap-4 hover:-translate-y-0.5 transition-transform"
            >
              <div>
                <span className="inline-flex items-center justify-center px-2.5 py-1.5 bg-ink-black text-pure-white rounded-sm font-headline text-headline-md leading-none mb-4">
                  読解
                </span>
                <h3 className="font-title text-title-md text-ink-black mb-1">
                  Reading &amp; Culture
                </h3>
                <p className="font-body text-body-sm text-ink-black">
                  Distraction-free essays with furigana toggle, IME typing guide, and etiquette
                  notes.
                </p>
              </div>
              <span className="font-label text-label-sm text-ink-black">Graded Stories N5–N1</span>
            </button>
          </div>
        </div>
      </section>

      {/* Band 3: Tokyo Twilight & JLPT N5-N1 Roadmap */}
      <section className="bg-ink-black text-pure-white border-b border-ink-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-6">
            <figure className="border border-golden-sand rounded-lg overflow-hidden">
              <SafeImage
                src={DESIGN_IMAGES.tokyoTwilight}
                alt="Vibrant Tokyo street at twilight with glowing lanterns and indigo sky"
                fallbackKanji="東京"
                fallbackLabel="東京の夜 · Immersion from Day One"
                className="w-full h-[360px] lg:h-[440px] object-cover"
              />
              <figcaption className="p-4 bg-deep-indigo flex items-center justify-between text-body-sm text-washi-white">
                <span>東京の夜 · Immersion from Day One</span>
                <span className="font-label text-label-sm text-golden-sand">JLPT N5 → N1</span>
              </figcaption>
            </figure>
          </div>

          <div className="lg:col-span-6 flex flex-col gap-6">
            <span className="inline-block self-start px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Roadmap · 進捗の道
            </span>
            <h2 className="font-headline text-display-md-mobile md:text-display-md text-pure-white text-balance">
              Five JLPT levels, one clear progression.
            </h2>
            <p className="font-body text-body-md text-washi-white">
              Every level combines prerequisite checks, timed mock exams, and spaced repetition so
              you always know what to study next.
            </p>

            <div className="flex flex-col gap-2">
              <div className="p-4 bg-deep-indigo rounded-md border border-sky-blue/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm">
                    N5
                  </span>
                  <span className="font-title text-title-md text-pure-white">
                    Beginner · 103 Kanji · 800 Words
                  </span>
                </div>
                <span className="font-body text-body-sm text-washi-white tabular-nums shrink-0">
                  12 Weeks
                </span>
              </div>
              <div className="p-4 bg-deep-indigo rounded-md border border-sky-blue/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 bg-sky-blue text-ink-black rounded-sm font-label text-label-sm">
                    N4
                  </span>
                  <span className="font-title text-title-md text-pure-white">
                    Elementary · 300 Kanji · 1,500 Words
                  </span>
                </div>
                <span className="font-body text-body-sm text-washi-white tabular-nums shrink-0">
                  16 Weeks
                </span>
              </div>
              <div className="p-4 bg-deep-indigo rounded-md border border-sky-blue/30 flex items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <span className="px-2 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm">
                    N3–N1
                  </span>
                  <span className="font-title text-title-md text-pure-white">
                    Intermediate to Native Fluency · 2,136 Kanji
                  </span>
                </div>
                <span className="font-body text-body-sm text-washi-white tabular-nums shrink-0">
                  Full Track
                </span>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('paths')}
                className="inline-flex items-center gap-2 px-6 py-2.5 min-h-[44px] bg-golden-sand text-ink-black rounded-sm font-label text-label-lg hover:opacity-90 transition-opacity"
              >
                <span>Explore Full N5–N1 Syllabus</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Band 4: AI Sensei & Audio Studio Asymmetrical Colour-Blocked Split */}
      <section id="community" className="bg-washi-white border-b border-ink-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-6 bg-deep-indigo text-pure-white rounded-lg border border-ink-black p-8 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide">
                  AI Sensei · 先生
                </span>
                <span className="font-headline text-headline-md leading-none text-golden-sand">先生</span>
              </div>
              <h2 className="font-headline text-headline-lg text-pure-white text-balance">
                A personal Japanese tutor that explains nuance, not just definitions.
              </h2>
              <p className="font-body text-body-md text-washi-white">
                Ask about particles, Keigo register, pitch accent, or paste a sentence from a novel
                for instant morphological breakdown.
              </p>
            </div>

            <div className="bg-ink-black rounded-md p-6 border border-golden-sand/40 flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <span className="font-label text-label-sm text-golden-sand">
                  Live Breakdown Preview
                </span>
                <span className="font-body text-body-sm text-sky-blue">Polite · N4</span>
              </div>
              <p className="font-headline text-headline-sm text-pure-white leading-relaxed">
                駅まで送っていただけませんか。
              </p>
              <p className="font-body text-body-sm text-washi-white leading-relaxed">
                <strong>〜ていただけませんか</strong> politely asks someone to do a favor (&ldquo;Could
                you kindly take me to the station?&rdquo;). Softer than 〜てください.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('sensei')}
                className="self-start mt-1 inline-flex items-center gap-1.5 font-label text-label-md text-golden-sand hover:underline"
              >
                <span>Try AI Sensei</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 bg-sky-blue text-ink-black rounded-lg border border-ink-black p-8 flex flex-col justify-between gap-8">
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-1 bg-pure-white text-ink-black rounded-sm font-label text-label-sm tracking-wide">
                  Community · コミュニティ
                </span>
                <span className="font-headline text-headline-md leading-none text-deep-indigo">会話</span>
              </div>
              <h2 className="font-headline text-headline-lg text-ink-black text-balance">
                Live voice rooms, language partners, and Kyoto study groups.
              </h2>
              <p className="font-body text-body-md text-ink-black">
                Practice speaking in themed N5–N1 voice &amp; video rooms, match with native
                Japanese partners, and get peer writing feedback.
              </p>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('community')}
              className="text-left block w-full"
            >
              <figure className="rounded-md overflow-hidden border border-ink-black bg-pure-white">
                <SafeImage
                  src={DESIGN_IMAGES.audioStudio}
                  alt="Modern Japanese language listening studio desk with headphones and microphone"
                  fallbackKanji="会話"
                  fallbackLabel="Evening Izakaya Roleplay · N4 Room"
                  className="w-full h-[220px] object-cover"
                />
                <figcaption className="p-4 flex items-center justify-between gap-3">
                  <span className="font-title text-title-md text-ink-black">
                    Evening Izakaya Roleplay · N4 Room
                  </span>
                  <span className="px-2 py-1 bg-matcha-green text-ink-black rounded-full font-label text-label-sm shrink-0">
                    6 Active
                  </span>
                </figcaption>
              </figure>
            </button>
          </div>
        </div>
      </section>

      {/* Band 5: Culture, Testimonials & FAQ */}
      <section id="faq" className="bg-pure-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 flex flex-col gap-6">
            <span className="inline-block self-start px-2.5 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Learner Stories · 体験談
            </span>
            <h2 className="font-headline text-headline-lg text-ink-black text-balance">
              Built for serious, joyful mastery.
            </h2>
            <figure className="border border-ink-black rounded-md overflow-hidden">
              <SafeImage
                src={DESIGN_IMAGES.matchaCafe}
                alt="Japanese editorial magazine and matcha tea on a Kyoto cafe table"
                fallbackKanji="茶"
                fallbackLabel="Kyoto Reading Cafe"
                className="w-full h-[240px] object-cover"
              />
            </figure>
            <blockquote className="p-6 bg-washi-white border border-ink-black rounded-md">
              <p className="font-body text-body-md text-ink-black mb-2">
                &ldquo;The Kanji stroke studio and evening N4 voice rooms took me from textbook
                hesitation to ordering confidently in Kyoto.&rdquo;
              </p>
              <footer className="font-label text-label-sm text-light-on-surface-variant">
                — Clara Lindqvist, Passed JLPT N4 in 5 months
              </footer>
            </blockquote>
          </div>

          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="font-label text-label-sm tracking-wide text-light-primary">
              Frequently Asked · よくある質問
            </span>
            <h3 className="font-headline text-headline-md text-ink-black mb-2">
              Questions before you begin
            </h3>

            <details className="bg-washi-white border border-ink-black rounded-md p-6" open>
              <summary className="font-title text-title-md text-ink-black cursor-pointer">
                Do I need to know Hiragana before starting?
              </summary>
              <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                No. Our Kana Studio teaches Hiragana and Katakana from scratch with stroke-order
                animations, handwriting practice, and an interactive Japanese IME typing guide.
              </p>
            </details>

            <details className="bg-washi-white border border-ink-black rounded-md p-6">
              <summary className="font-title text-title-md text-ink-black cursor-pointer">
                Are Nihongo Journey certificates official JLPT credentials?
              </summary>
              <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                Platform Completion Certificates verify your coursework and mock exam readiness on
                Nihongo Journey; official JLPT certification is administered separately by JEES /
                Japan Foundation.
              </p>
            </details>

            <details className="bg-washi-white border border-ink-black rounded-md p-6">
              <summary className="font-title text-title-md text-ink-black cursor-pointer">
                Can I take a placement check if I already know some Japanese?
              </summary>
              <p className="font-body text-body-md text-light-on-surface-variant mt-2">
                Yes. During onboarding you can either choose your JLPT track directly or take a
                5-minute placement assessment to start at the right level.
              </p>
            </details>
          </div>
        </div>
      </section>
    </>
  );
}
