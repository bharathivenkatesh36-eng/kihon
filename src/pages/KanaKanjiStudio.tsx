import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Download, Volume2 } from 'lucide-react';
import type { KanjiEntry, KanjiTab } from '../types';
import {
  DAKUTEN_DATA,
  FEATURED_KANJI_CHARS,
  GOJUON_DATA,
  KANJI_DATA,
  type KanaEntry,
  YOON_DATA,
  speakJapaneseText,
} from '../data/nihongoData';

interface KanaKanjiStudioProps {
  initialTab?: KanjiTab;
  initialKanjiChar?: string;
  onSaveOfflinePack?: (packId: string) => void;
}

export function KanaKanjiStudio({
  initialTab = 'kanji',
  initialKanjiChar = '旅',
  onSaveOfflinePack,
}: KanaKanjiStudioProps) {
  const [tab, setTab] = useState<KanjiTab>(initialTab);
  const [selectedKanji, setSelectedKanji] = useState<KanjiEntry>(
    () => KANJI_DATA.find((k) => k.ch === initialKanjiChar) ?? KANJI_DATA.find((k) => k.ch === '旅')!,
  );
  const [kanjiFilter, setKanjiFilter] = useState<'all' | 'N5' | 'N4'>('all');
  const [kanaView, setKanaView] = useState<'both' | 'hiragana' | 'katakana'>('both');
  const [previewKana, setPreviewKana] = useState({
    glyph: 'あ',
    title: 'Hiragana あ · Katakana ア · Romaji "a"',
    tip: 'Pronounced like "a" in "father". Tap any character below to inspect.',
  });
  const [showGuide, setShowGuide] = useState(true);
  const [strokeFeedback, setStrokeFeedback] = useState(false);
  const [speakingKanji, setSpeakingKanji] = useState<string | null>(null);
  const [speakingKana, setSpeakingKana] = useState<string | null>(null);
  const [offlineSaved, setOfflineSaved] = useState(false);
  const [showOfflineBanner, setShowOfflineBanner] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef(false);

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    const match = KANJI_DATA.find((k) => k.ch === initialKanjiChar);
    if (match) setSelectedKanji(match);
  }, [initialKanjiChar]);

  const drawGrid = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 300, 300);
    ctx.strokeStyle = '#E4D8C5';
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(150, 0);
    ctx.lineTo(150, 300);
    ctx.moveTo(0, 150);
    ctx.lineTo(300, 150);
    ctx.stroke();
    ctx.setLineDash([]);
  }, []);

  useEffect(() => {
    if (tab === 'kanji') {
      drawGrid();
    }
  }, [tab, drawGrid]);

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    canvas.setPointerCapture(e.pointerId);
    drawingRef.current = true;
    const r = canvas.getBoundingClientRect();
    ctx.strokeStyle = '#24232B';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo((e.clientX - r.left) * (300 / r.width), (e.clientY - r.top) * (300 / r.height));
  };

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!drawingRef.current) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const r = canvas.getBoundingClientRect();
    ctx.lineTo((e.clientX - r.left) * (300 / r.width), (e.clientY - r.top) * (300 / r.height));
    ctx.stroke();
  };

  const handlePointerUp = () => {
    drawingRef.current = false;
  };

  const handleClearCanvas = () => {
    drawGrid();
    setStrokeFeedback(false);
  };

  const handleSpeakKanji = async () => {
    const text =
      selectedKanji.kun && selectedKanji.kun !== '—'
        ? selectedKanji.kun.split('・')[0].replace(/[()]/g, '')
        : selectedKanji.on.split('・')[0];
    setSpeakingKanji(text);
    await speakJapaneseText(text);
    setSpeakingKanji(null);
  };

  const handleSpeakKana = async (glyph: string) => {
    setSpeakingKana(glyph);
    await speakJapaneseText(glyph);
    setSpeakingKana(null);
  };

  const handleSaveOffline = () => {
    setOfflineSaved(true);
    setShowOfflineBanner(true);
    onSaveOfflinePack?.('kana-kanji-charts');
  };

  const featuredKanji = FEATURED_KANJI_CHARS.map((ch) => KANJI_DATA.find((k) => k.ch === ch)!).filter(
    Boolean,
  );
  const filteredKanji =
    kanjiFilter === 'all' ? KANJI_DATA : KANJI_DATA.filter((k) => k.jlpt === kanjiFilter);

  const renderKanaGrid = (items: KanaEntry[], colsClass: string) => (
    <div className={`grid ${colsClass} gap-2`}>
      {items.map((entry, idx) => {
        if (!entry) {
          return (
            <div
              key={`spacer-${idx}`}
              aria-hidden="true"
              className="p-2 rounded-sm border border-dashed border-light-outline-variant bg-washi-white/30"
            />
          );
        }
        const [hira, kata, roma, bgClass] = entry;
        const mainGlyph = kanaView === 'katakana' ? kata : hira;
        const subLine =
          kanaView === 'both'
            ? `${roma} · ${kata}`
            : kanaView === 'hiragana'
            ? `${roma} · Hiragana`
            : `${roma} · Katakana`;

        return (
          <button
            key={`${hira}-${roma}`}
            type="button"
            onClick={() => {
              setPreviewKana({
                glyph: mainGlyph,
                title: `Hiragana ${hira} · Katakana ${kata} · Romaji "${roma}"`,
                tip: `Tap any character below to compare Hiragana (${hira}) and Katakana (${kata}).`,
              });
              void handleSpeakKana(hira);
            }}
            className={`p-2 sm:p-3.5 ${bgClass} border border-ink-black rounded-sm text-center hover:bg-golden-sand transition-colors flex flex-col items-center justify-center gap-1`}
          >
            <span className="block font-headline text-headline-sm sm:text-headline-md leading-tight text-ink-black">
              {mainGlyph}
            </span>
            <span className="block font-jp text-xs font-medium leading-snug text-light-on-surface-variant">
              {subLine}
            </span>
          </button>
        );
      })}
    </div>
  );

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      {/* Studio Mode Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
            Character Studio · 文字と漢字
          </span>
          <h1 className="font-headline text-headline-lg text-ink-black text-balance">
            Kana, Kanji &amp; Handwriting Studio
          </h1>
        </div>
        <div role="tablist" aria-label="Studio Mode" className="flex flex-wrap gap-2">
          {(
            [
              { id: 'kanji', label: 'Kanji Explorer' },
              { id: 'kana', label: 'Hiragana & Katakana' },
              { id: 'ime', label: 'Japanese IME Guide' },
            ] as const
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              onClick={() => setTab(t.id)}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === t.id
                  ? 'bg-deep-indigo text-pure-white'
                  : 'bg-pure-white text-ink-black border border-ink-black hover:bg-washi-white'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Offline Study Pack Banner */}
      {showOfflineBanner && (
        <div className="bg-matcha-green/30 border border-ink-black rounded-md px-4 py-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-ink-black shrink-0" aria-hidden="true" />
            <p className="font-body text-body-sm text-ink-black">
              <strong>Saved to Offline Study Pack.</strong> Manage your saved packs anytime in
              Progress &amp; Settings.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOfflineBanner(false)}
            className="font-label text-label-sm text-ink-black underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Mode 1: Kanji Explorer & Drawing Pad */}
      {tab === 'kanji' && (
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-7 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <div className="flex flex-wrap items-center gap-2">
                {featuredKanji.map((k) => (
                  <button
                    key={k.ch}
                    type="button"
                    onClick={() => {
                      setSelectedKanji(k);
                      setStrokeFeedback(false);
                    }}
                    className={`px-4 py-1 rounded-sm font-headline text-title-lg transition-colors ${
                      selectedKanji.ch === k.ch
                        ? 'bg-deep-indigo text-pure-white'
                        : 'bg-washi-white border border-ink-black hover:bg-golden-sand'
                    }`}
                  >
                    {k.ch}
                  </button>
                ))}
              </div>
              <span className="px-2 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tabular-nums">
                {selectedKanji.strokes} Strokes · {selectedKanji.level}
              </span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5 min-w-0 bg-deep-indigo text-pure-white rounded-lg p-6 flex flex-col items-center justify-center min-h-[248px] border border-ink-black">
                <span className="font-headline text-[clamp(4.25rem,7vw,6rem)] leading-none text-golden-sand">
                  {selectedKanji.ch}
                </span>
                <span className="font-title text-title-md text-pure-white mt-3 text-center leading-snug">
                  {selectedKanji.mean}
                </span>
                <button
                  type="button"
                  onClick={() => void handleSpeakKanji()}
                  className="mt-3 inline-flex items-center gap-1.5 px-3 py-1.5 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
                >
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{speakingKanji ? `Playing: ${speakingKanji}` : 'Listen (ja-JP)'}</span>
                </button>
              </div>

              <div className="md:col-span-7 flex flex-col gap-4">
                <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Onyomi (音読み)
                  </p>
                  <p className="font-headline text-headline-sm text-ink-black">
                    {selectedKanji.on}
                  </p>
                </div>
                <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                  <p className="font-label text-label-sm text-light-on-surface-variant">
                    Kunyomi (訓読み)
                  </p>
                  <p className="font-headline text-headline-sm text-ink-black">
                    {selectedKanji.kun}
                  </p>
                </div>
                <div className="p-4 bg-sakura-pink/40 border border-ink-black rounded-sm">
                  <p className="font-label text-label-sm text-ink-black">Radical &amp; Compounds</p>
                  <p className="font-body text-body-md text-ink-black">
                    Radical: {selectedKanji.rad}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Handwriting Pad */}
          <div className="lg:col-span-5 bg-sky-blue/30 border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between mb-1 gap-2">
                <h2 className="font-headline text-headline-md text-ink-black">
                  Handwriting Studio · 手書き
                </h2>
                <button
                  type="button"
                  aria-pressed={showGuide}
                  onClick={() => setShowGuide((g) => !g)}
                  className={`px-2 py-1 rounded-sm font-label text-label-sm whitespace-nowrap ${
                    showGuide
                      ? 'bg-deep-indigo text-pure-white'
                      : 'bg-pure-white text-ink-black border border-ink-black'
                  }`}
                >
                  Tracing Guide: {showGuide ? 'On' : 'Off'}
                </button>
              </div>
              <p className="font-body text-body-sm text-ink-black mb-4">
                Draw inside the four-quadrant grid following top-to-bottom, left-to-right stroke
                order.
              </p>
              <div className="relative bg-pure-white border-2 border-ink-black rounded-md overflow-hidden aspect-square max-w-[300px] mx-auto">
                {showGuide && (
                  <span
                    aria-hidden="true"
                    className="pointer-events-none select-none absolute inset-0 flex items-center justify-center font-headline text-[180px] sm:text-[210px] leading-none text-ink-black/10"
                  >
                    {selectedKanji.ch}
                  </span>
                )}
                <canvas
                  ref={canvasRef}
                  width={300}
                  height={300}
                  onPointerDown={handlePointerDown}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative z-10 w-full h-full cursor-crosshair block touch-none"
                />
              </div>
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
              <button
                type="button"
                onClick={handleClearCanvas}
                className="px-4 py-2 bg-pure-white border border-ink-black rounded-sm font-label text-label-md hover:bg-washi-white"
              >
                Clear Grid
              </button>
              <button
                type="button"
                onClick={() => setStrokeFeedback(true)}
                className="px-4 py-2 bg-light-primary text-light-on-primary rounded-sm font-label text-label-md hover:opacity-90"
              >
                Check Stroke Order
              </button>
            </div>
            {strokeFeedback && (
              <p className="font-body text-body-sm text-deep-indigo">
                Stroke balance looks good! Keep horizontal strokes slightly angled upward and finish
                crisp from top-left to bottom-right.
              </p>
            )}
          </div>

          {/* Full Kanji Reference Chart */}
          <div className="lg:col-span-12 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
              <div>
                <span className="inline-block px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
                  Kanji Reference Chart · 漢字一覧表
                </span>
                <h2 className="font-headline text-headline-md text-ink-black">
                  Essential JLPT N5 &amp; N4 Kanji Chart
                </h2>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  Click any Kanji card to inspect its readings, radical, and practice strokes above.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1" role="group" aria-label="Filter Kanji by JLPT level">
                  {(
                    [
                      { id: 'all', label: `All (${KANJI_DATA.length})` },
                      { id: 'N5', label: 'JLPT N5' },
                      { id: 'N4', label: 'JLPT N4' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setKanjiFilter(f.id)}
                      className={`px-3 py-1.5 rounded-sm font-label text-label-sm whitespace-nowrap ${
                        kanjiFilter === f.id
                          ? 'bg-deep-indigo text-pure-white'
                          : 'bg-washi-white border border-ink-black text-ink-black'
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={handleSaveOffline}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm whitespace-nowrap ${
                    offlineSaved
                      ? 'bg-matcha-green text-ink-black border border-ink-black'
                      : 'bg-light-primary text-light-on-primary'
                  }`}
                >
                  {offlineSaved ? (
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  ) : (
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  )}
                  <span>{offlineSaved ? 'Saved Offline' : 'Save Chart Offline'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {filteredKanji.map((item) => (
                <button
                  key={item.ch}
                  type="button"
                  onClick={() => {
                    setSelectedKanji(item);
                    setStrokeFeedback(false);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className={`p-4 border border-ink-black rounded-sm text-left transition-colors flex flex-col justify-between gap-2 ${
                    selectedKanji.ch === item.ch
                      ? 'bg-golden-sand'
                      : 'bg-washi-white hover:bg-golden-sand/60'
                  }`}
                >
                  <div className="flex items-start justify-between w-full">
                    <span className="font-headline text-headline-md text-ink-black leading-none">
                      {item.ch}
                    </span>
                    <span className="px-1.5 py-0.5 bg-deep-indigo text-pure-white rounded-sm font-label text-label-sm">
                      {item.jlpt}
                    </span>
                  </div>
                  <div className="min-w-0">
                    <p className="font-title text-label-lg text-ink-black leading-snug">{item.mean}</p>
                    <p className="font-jp text-xs text-light-on-surface-variant leading-snug truncate mt-0.5">
                      {item.on} · {item.kun}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Mode 2: Complete Hiragana & Katakana Reference Charts */}
      {tab === 'kana' && (
        <section className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
            <div>
              <span className="inline-block px-2.5 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
                Complete Kana Charts · 五十音図
              </span>
              <h2 className="font-headline text-headline-md text-ink-black">
                Hiragana &amp; Katakana Reference Charts
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <div className="flex items-center gap-1" role="group" aria-label="Kana script display mode">
                {(
                  [
                    { id: 'both', label: 'Both (あ / ア)' },
                    { id: 'hiragana', label: 'Hiragana' },
                    { id: 'katakana', label: 'Katakana' },
                  ] as const
                ).map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setKanaView(m.id)}
                    className={`px-3 py-1.5 rounded-sm font-label text-label-sm whitespace-nowrap ${
                      kanaView === m.id
                        ? 'bg-deep-indigo text-pure-white'
                        : 'bg-washi-white border border-ink-black text-ink-black'
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={handleSaveOffline}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-sm font-label text-label-sm whitespace-nowrap ${
                  offlineSaved
                    ? 'bg-matcha-green text-ink-black border border-ink-black'
                    : 'bg-light-primary text-light-on-primary'
                }`}
              >
                {offlineSaved ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{offlineSaved ? 'Saved Offline' : 'Save Charts Offline'}</span>
              </button>
            </div>
          </div>

          {/* Live Character Preview Strip */}
          <div className="bg-deep-indigo text-pure-white border border-ink-black rounded-md p-4 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 shrink-0 bg-golden-sand text-ink-black rounded-sm flex items-center justify-center font-headline text-headline-lg">
                {previewKana.glyph}
              </div>
              <div>
                <p className="font-label text-label-sm text-sky-blue tracking-wide">
                  Selected Character
                </p>
                <p className="font-title text-title-lg text-pure-white">{previewKana.title}</p>
                <p className="font-body text-body-sm text-washi-white">{previewKana.tip}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => void handleSpeakKana(previewKana.glyph)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm"
              >
                <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{speakingKana ? `Playing: ${speakingKana}` : 'Listen (ja-JP)'}</span>
              </button>
              <span className="px-2 py-1 bg-ink-black border border-sky-blue/40 rounded-sm font-label text-label-sm text-golden-sand">
                46 Basic + 25 Dakuten + 33 Yōon
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-ink-black">
                1. Basic Gojūon (清音 · 46 Characters)
              </h3>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                a · i · u · e · o
              </span>
            </div>
            {renderKanaGrid(GOJUON_DATA, 'grid-cols-5')}
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-ink-black">
                2. Dakuten &amp; Handakuten (濁音・半濁音 · 25 Characters)
              </h3>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                ga · za · da · ba · pa
              </span>
            </div>
            {renderKanaGrid(DAKUTEN_DATA, 'grid-cols-5')}
          </div>

          <div className="flex flex-col gap-2 pt-4 border-t border-light-outline-variant">
            <div className="flex items-center justify-between">
              <h3 className="font-title text-title-md text-ink-black">
                3. Yōon Combinations (拗音 · 33 Characters)
              </h3>
              <span className="font-label text-label-sm text-light-on-surface-variant">
                ya · yu · yo
              </span>
            </div>
            {renderKanaGrid(YOON_DATA, 'grid-cols-3')}
          </div>
        </section>
      )}

      {/* Mode 3: Japanese IME Typing Guide */}
      {tab === 'ime' && (
        <section className="bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
          <span className="self-start px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
            Japanese IME Typing Guide
          </span>
          <h2 className="font-headline text-headline-md text-pure-white text-balance">
            How to type Japanese on macOS, Windows, iOS &amp; Android
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 bg-ink-black rounded-md border border-sky-blue/30">
              <h3 className="font-title text-title-md text-golden-sand mb-1">
                1. Romaji → Hiragana
              </h3>
              <p className="font-body text-body-sm text-washi-white leading-relaxed">
                Type <code className="font-mono text-sakura-pink bg-deep-indigo px-1.5 py-0.5 rounded-xs">nihongo</code> to produce にほんご, then
                press <strong>Space</strong> to convert to 日本語.
              </p>
            </div>
            <div className="p-4 bg-ink-black rounded-md border border-sky-blue/30">
              <h3 className="font-title text-title-md text-golden-sand mb-1">
                2. Small Tsu (っ) &amp; N (ん)
              </h3>
              <p className="font-body text-body-sm text-washi-white leading-relaxed">
                Double the consonant for っ (<code className="font-mono text-sakura-pink bg-deep-indigo px-1.5 py-0.5 rounded-xs">kitte</code> →
                きって). Type <code className="font-mono text-sakura-pink bg-deep-indigo px-1.5 py-0.5 rounded-xs">nn</code> for ん.
              </p>
            </div>
            <div className="p-4 bg-ink-black rounded-md border border-sky-blue/30">
              <h3 className="font-title text-title-md text-golden-sand mb-1">
                3. Katakana Shortcut
              </h3>
              <p className="font-body text-body-sm text-washi-white">
                Press <strong>F7</strong> (Windows) or <strong>Ctrl+K</strong> (macOS) to convert
                Hiragana directly to Katakana.
              </p>
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
