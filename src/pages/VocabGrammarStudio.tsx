import { useEffect, useState } from 'react';
import { Mic, Play, RotateCcw, Square, Volume2 } from 'lucide-react';
import { VOCAB_DATA, speakJapaneseText } from '../data/nihongoData';

export type StudioMod = 'vocab' | 'grammar' | 'listening' | 'reading';

interface VocabGrammarStudioProps {
  initialMod?: StudioMod;
}

const BUILDER_TILES = ['京都へ', '行きたい', 'です。', '明日', '新幹線で'];
const WAVE_HEIGHTS = [16, 32, 48, 24, 40, 20, 36, 28, 44, 16, 32, 12];
const WAVE_COLORS = [
  'bg-sky-blue',
  'bg-sky-blue',
  'bg-golden-sand',
  'bg-golden-sand',
  'bg-sakura-pink',
  'bg-sakura-pink',
  'bg-sky-blue',
  'bg-sky-blue',
  'bg-golden-sand',
  'bg-sky-blue',
  'bg-sky-blue',
  'bg-sky-blue',
];

function PitchContour({ steps }: { steps: number[] }) {
  const width = Math.max(steps.length * 18, 54);
  const points = steps
    .map((s, i) => `${i * 18 + 9},${s === 1 ? 6 : 18}`)
    .join(' ');
  return (
    <svg
      width={width}
      height={24}
      viewBox={`0 0 ${width} 24`}
      aria-hidden="true"
      className="shrink-0"
    >
      <polyline
        fill="none"
        stroke="#252B55"
        strokeWidth="2"
        points={points}
      />
      {steps.map((s, i) => (
        <circle
          key={i}
          cx={i * 18 + 9}
          cy={s === 1 ? 6 : 18}
          r={3}
          fill={s === 1 ? '#E54836' : '#252B55'}
        />
      ))}
    </svg>
  );
}

export function VocabGrammarStudio({ initialMod = 'vocab' }: VocabGrammarStudioProps) {
  const [mod, setMod] = useState<StudioMod>(initialMod);
  const [builtTiles, setBuiltTiles] = useState<string[]>(['京都へ', '行きたい', 'です。']);
  const [speed, setSpeed] = useState<'0.85x' | '1.0x' | '1.2x'>('1.0x');
  const [playingDialogue, setPlayingDialogue] = useState(false);
  const [recordingShadow, setRecordingShadow] = useState(false);
  const [shadowRecorded, setShadowRecorded] = useState(false);
  const [showFurigana, setShowFurigana] = useState(true);
  const [speakingWord, setSpeakingWord] = useState<string | null>(null);

  useEffect(() => {
    setMod(initialMod);
  }, [initialMod]);

  const handleToggleTile = (tile: string) => {
    setBuiltTiles((prev) =>
      prev.includes(tile) ? prev.filter((t) => t !== tile) : [...prev, tile],
    );
  };

  const handlePlayDialogue = async () => {
    setPlayingDialogue(true);
    await speakJapaneseText('すみません、京都行きの新幹線は何番線ですか。');
    setPlayingDialogue(false);
  };

  const handleToggleShadow = () => {
    if (recordingShadow) {
      setRecordingShadow(false);
      setShadowRecorded(true);
    } else {
      setRecordingShadow(true);
      setShadowRecorded(false);
    }
  };

  const handleSpeakVocab = async (word: string, reading: string) => {
    setSpeakingWord(word);
    await speakJapaneseText(reading);
    setSpeakingWord(null);
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      {/* Module Header & Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
            Immersion Studio · 単語・文法・聴解・読解
          </span>
          <h1 className="font-headline text-headline-lg text-ink-black text-balance">
            Vocabulary, Grammar, Listening &amp; Reading
          </h1>
        </div>
        <div role="tablist" aria-label="Learning Modules" className="flex flex-wrap gap-2">
          {(
            [
              { id: 'vocab', label: 'Vocabulary · 単語' },
              { id: 'grammar', label: 'Grammar & Builder' },
              { id: 'listening', label: 'Listening Lab' },
              { id: 'reading', label: 'Reading & Culture' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={mod === t.id}
              onClick={() => setMod(t.id)}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                mod === t.id
                  ? 'bg-deep-indigo text-pure-white'
                  : 'bg-pure-white border border-ink-black text-ink-black hover:bg-washi-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Module 1: Vocabulary */}
      {mod === 'vocab' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-center justify-between border-b border-light-outline-variant pb-2 gap-2">
              <h2 className="font-headline text-headline-md text-ink-black">
                Editorial Dictionary · 語彙
              </h2>
              <span className="px-2 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm whitespace-nowrap">
                Pitch Accent Included
              </span>
            </div>

            {VOCAB_DATA.map((entry) => (
              <article
                key={entry.id}
                className="p-4 bg-washi-white border border-ink-black rounded-md flex flex-col gap-1.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-baseline gap-2.5">
                    <span className="font-headline text-headline-sm text-ink-black">
                      {entry.word}
                    </span>
                    <span className="font-jp text-body-md text-light-on-surface-variant">
                      {entry.reading}
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleSpeakVocab(entry.word, entry.reading)}
                      aria-label={`Play pronunciation for ${entry.word}`}
                      className="p-1 text-deep-indigo hover:text-light-primary transition-colors self-center"
                    >
                      <Volume2
                        className={`w-4 h-4 ${speakingWord === entry.word ? 'text-light-primary' : ''}`}
                      />
                    </button>
                  </div>
                  <div className="flex items-center gap-2">
                    <PitchContour steps={entry.pitchSteps} />
                    <span className="px-2 py-0.5 bg-deep-indigo text-pure-white rounded-sm font-label text-label-sm whitespace-nowrap">
                      {entry.pitchLabel}
                    </span>
                  </div>
                </div>
                <p className="font-body text-body-md font-medium text-ink-black">{entry.meaning}</p>
                <div className="pt-1 border-t border-hairline/70 flex flex-col gap-0.5">
                  <p className="font-jp text-body-md text-ink-black leading-relaxed">
                    {entry.exampleJp}
                  </p>
                  <p className="font-body text-body-sm text-light-on-surface-variant">
                    {entry.exampleEn}
                  </p>
                </div>
              </article>
            ))}
          </div>

          <div className="lg:col-span-5 bg-golden-sand text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4 self-start">
            <span className="font-label text-label-sm tracking-wide">
              Counters &amp; Numbers · 助数詞
            </span>
            <h3 className="font-headline text-headline-md text-ink-black">
              Essential Japanese Counters
            </h3>
            <div className="flex flex-col gap-2">
              {[
                { c: '〜つ', r: 'ひとつ・ふたつ', d: 'General items' },
                { c: '〜本', r: 'いっぽん・にほん', d: 'Long cylindrical objects' },
                { c: '〜枚', r: 'いちまい・にまい', d: 'Flat sheets, tickets' },
                { c: '〜人', r: 'ひとり・ふたり', d: 'People & guests' },
                { c: '〜杯', r: 'いっぱい・にはい', d: 'Cups, bowls, drinks' },
              ].map((item) => (
                <div
                  key={item.c}
                  className="p-3 bg-pure-white border border-ink-black rounded-sm flex flex-wrap justify-between gap-2 items-baseline"
                >
                  <div className="flex items-baseline gap-2">
                    <span className="font-headline text-title-lg text-ink-black">{item.c}</span>
                    <span className="font-jp text-body-sm text-light-on-surface-variant">
                      {item.r}
                    </span>
                  </div>
                  <span className="font-body text-body-sm text-light-on-surface-variant">
                    {item.d}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Module 2: Grammar Academy & Sentence Builder */}
      {mod === 'grammar' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-matcha-green/30 border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
            <span className="self-start px-2.5 py-1 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Grammar Academy · 文法
            </span>
            <h2 className="font-headline text-headline-md text-ink-black text-balance">
              Visual Sentence Breakdown: 〜ていただけませんか
            </h2>
            <div className="flex flex-wrap gap-2 items-center">
              <span className="px-4 py-2 bg-deep-indigo text-pure-white rounded-sm font-headline text-title-md">
                駅まで
              </span>
              <span className="px-4 py-2 bg-pure-white border border-ink-black rounded-sm font-headline text-title-md">
                送って
              </span>
              <span className="px-4 py-2 bg-golden-sand border border-ink-black rounded-sm font-headline text-title-md">
                いただけませんか。
              </span>
            </div>
            <p className="font-body text-body-md text-ink-black">
              Use <strong>Verb て-form + いただけませんか</strong> for polite, respectful requests to
              superiors, hosts, or service staff (Keigo register).
            </p>
            <div className="pt-3 border-t border-ink-black/20 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-3 bg-pure-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-primary">Casual · Friends</p>
                <p className="font-headline text-title-md mt-0.5">駅まで送ってくれる？</p>
              </div>
              <div className="p-3 bg-pure-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-deep-indigo">Polite · Keigo</p>
                <p className="font-headline text-title-md mt-0.5">駅まで送っていただけませんか。</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-headline text-headline-md text-ink-black">
                Sentence Builder · 文を作ろう
              </h3>
              <button
                type="button"
                onClick={() => setBuiltTiles([])}
                className="inline-flex items-center gap-1 font-label text-label-sm text-deep-indigo hover:underline"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Clear</span>
              </button>
            </div>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Tap tiles to assemble: &ldquo;I want to go to Kyoto.&rdquo; (or add time &amp; transport!)
            </p>
            <div className="min-h-[56px] p-4 bg-washi-white border border-ink-black rounded-sm font-headline text-headline-sm text-deep-indigo flex flex-wrap gap-1.5 items-center">
              {builtTiles.length === 0 ? (
                <span className="font-body text-body-sm text-light-on-surface-variant">
                  Select tiles below to build your sentence...
                </span>
              ) : (
                builtTiles.join(' ')
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {BUILDER_TILES.map((tile) => {
                const active = builtTiles.includes(tile);
                return (
                  <button
                    key={tile}
                    type="button"
                    onClick={() => handleToggleTile(tile)}
                    className={`px-3 py-1.5 rounded-sm border border-ink-black font-headline text-title-md transition-colors ${
                      active
                        ? 'bg-golden-sand text-ink-black'
                        : 'bg-pure-white text-ink-black hover:bg-washi-white'
                    }`}
                  >
                    {tile}
                  </button>
                );
              })}
            </div>
            {builtTiles.join('') === '京都へ行きたいです。' && (
              <p className="font-body text-body-sm text-light-success font-medium">
                Natural match! 京都へ行きたいです。= &ldquo;I want to go to Kyoto.&rdquo;
              </p>
            )}
          </div>
        </section>
      )}

      {/* Module 3: Audio Studio & Listening Lab */}
      {mod === 'listening' && (
        <section className="bg-sky-blue text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="px-2.5 py-1 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm tracking-wide">
                Listening Studio · 聴解ラボ
              </span>
              <h2 className="font-headline text-headline-lg text-ink-black text-balance mt-2">
                Kyoto Shinkansen Platform Dialogue
              </h2>
            </div>
            <div className="flex items-center gap-1 bg-deep-indigo p-1 rounded-sm" role="group" aria-label="Playback speed">
              {(['0.85x', '1.0x', '1.2x'] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setSpeed(s)}
                  className={`px-2.5 py-1 rounded-xs font-label text-label-sm tabular-nums ${
                    speed === s ? 'bg-golden-sand text-ink-black' : 'text-pure-white hover:text-golden-sand'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="bg-deep-indigo text-pure-white border border-ink-black rounded-md p-6 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-md text-golden-sand">
                Track 04 · Normal Tokyo Speed ({speed})
              </span>
              <span className="font-label text-label-sm tabular-nums">
                {playingDialogue ? 'Playing...' : '01:14 / 02:30'}
              </span>
            </div>

            <div className="grid grid-cols-12 gap-1 items-center h-12">
              {WAVE_HEIGHTS.map((h, i) => (
                <div
                  key={i}
                  className={`${WAVE_COLORS[i]} rounded-xs transition-transform duration-150 ${
                    playingDialogue ? 'scale-y-110 opacity-100' : 'opacity-85'
                  }`}
                  style={{ height: `${h}px` }}
                />
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handlePlayDialogue()}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-golden-sand text-ink-black rounded-sm font-label text-label-md hover:opacity-90"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>{playingDialogue ? 'Playing Dialogue...' : 'Play Dialogue'}</span>
              </button>
              <button
                type="button"
                onClick={handleToggleShadow}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-sm font-label text-label-md ${
                  recordingShadow
                    ? 'bg-light-primary text-pure-white'
                    : 'bg-sakura-pink text-ink-black'
                }`}
              >
                {recordingShadow ? (
                  <Square className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{recordingShadow ? 'Stop Shadowing' : 'Record Shadowing (Demo)'}</span>
              </button>
              {shadowRecorded && (
                <span className="font-body text-body-sm text-golden-sand">
                  Shadowing take saved locally for pitch comparison.
                </span>
              )}
            </div>
          </div>

          <div className="bg-pure-white border border-ink-black rounded-md p-6">
            <p className="font-label text-label-sm text-light-primary tracking-wide mb-1.5">
              Synced Transcript &amp; Captions
            </p>
            <p className="font-jp text-title-lg font-medium text-ink-black leading-relaxed">
              「すみません、京都行きの新幹線は何番線ですか。」
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant mt-1">
              &ldquo;Excuse me, which platform is the Shinkansen bound for Kyoto?&rdquo;
            </p>
          </div>
        </section>
      )}

      {/* Module 4: Reading Library & Culture */}
      {mod === 'reading' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-light-outline-variant pb-2">
              <h2 className="font-headline text-headline-md text-ink-black">
                Reading Library · 秋の京都 (Autumn in Kyoto)
              </h2>
              <button
                type="button"
                onClick={() => setShowFurigana((f) => !f)}
                className="px-3 py-1 bg-sakura-pink border border-ink-black rounded-sm font-label text-label-sm whitespace-nowrap"
              >
                {showFurigana ? 'Hide Furigana' : 'Show Furigana'}
              </button>
            </div>
            <p className="font-jp text-lg sm:text-xl text-ink-black leading-[2.25] tracking-wide">
              {showFurigana ? (
                <>
                  十月になると、<ruby>京都<rt>きょうと</rt></ruby>の<ruby>寺<rt>てら</rt></ruby>や
                  <ruby>庭<rt>にわ</rt></ruby>は<ruby>赤<rt>あか</rt></ruby>や
                  <ruby>金色<rt>きんいろ</rt></ruby>の<ruby>葉<rt>は</rt></ruby>でとてもきれいになります。
                  <ruby>朝<rt>あさ</rt></ruby>
                  <ruby>早<rt>はや</rt></ruby>く<ruby>歩<rt>ある</rt></ruby>くと、
                  <ruby>静<rt>しず</rt></ruby>かな<ruby>空気<rt>くうき</rt></ruby>を
                  <ruby>感<rt>かん</rt></ruby>じることができます。
                </>
              ) : (
                '十月になると、京都の寺や庭は赤や金色の葉でとてもきれいになります。朝早く歩くと、静かな空気を感じることができます。'
              )}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant pt-3 border-t border-hairline leading-relaxed">
              Translation: &ldquo;When October arrives, the temples and gardens of Kyoto become
              striking with red and golden leaves. Walking early in the morning, you can feel the
              quiet air.&rdquo;
            </p>
          </div>
          <div className="lg:col-span-4 bg-sakura-pink text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-2">
            <span className="font-label text-label-sm tracking-wide">Culture &amp; Etiquette · 文化</span>
            <h3 className="font-headline text-headline-md text-ink-black">
              Temple &amp; Ryokan Etiquette
            </h3>
            <p className="font-body text-body-md text-ink-black leading-relaxed">
              Remove shoes at the genkan before stepping onto tatami, and bow slightly when entering
              temple grounds.
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
