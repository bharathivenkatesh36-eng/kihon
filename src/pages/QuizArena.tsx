import { useEffect, useState } from 'react';
import type { KanjiTab } from '../types';
import { KANA_DRILL_BANK, QUIZ_QUESTIONS, SRS_DECK } from '../data/nihongoData';

interface QuizArenaProps {
  onOpenKanjiTab: (tab: KanjiTab) => void;
  onGainXp: (amount: number) => void;
}

export function QuizArena({ onOpenKanjiTab, onGainXp }: QuizArenaProps) {
  // Quiz Arena state
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(258);

  // SRS Flashcard state
  const [cardIdx, setCardIdx] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);
  const [dueCount, setDueCount] = useState(18);

  // Kana Speed Drill state
  const [drillMode, setDrillMode] = useState<'hiragana' | 'katakana' | 'mixed'>('hiragana');
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillScore, setDrillScore] = useState(0);
  const [drillFeedback, setDrillFeedback] = useState('');
  const [drillDone, setDrillDone] = useState(false);
  const [drillLocked, setDrillLocked] = useState(false);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  const currentQ = QUIZ_QUESTIONS[quizIdx];
  const currentCard = SRS_DECK[cardIdx % SRS_DECK.length];
  const currentDrill = KANA_DRILL_BANK[drillIdx];
  const useKata = drillMode === 'katakana' || (drillMode === 'mixed' && drillIdx % 2 === 1);

  const handleQuizAnswer = (idx: number) => {
    if (quizSelected !== null) return;
    setQuizSelected(idx);
    if (idx === currentQ.correctIndex) {
      setQuizScore((s) => s + 1);
      onGainXp(15);
    }
  };

  const handleNextQuestion = () => {
    setQuizSelected(null);
    if (quizIdx < QUIZ_QUESTIONS.length - 1) {
      setQuizIdx((i) => i + 1);
    } else {
      setQuizIdx(0);
      setQuizScore(0);
      setSecondsLeft(258);
    }
  };

  const handleRateCard = (rating: 'Again' | 'Hard' | 'Good' | 'Easy') => {
    if (rating === 'Good' || rating === 'Easy') {
      setDueCount((c) => Math.max(0, c - 1));
      onGainXp(5);
    }
    setCardFlipped(false);
    setCardIdx((i) => (i + 1) % SRS_DECK.length);
  };

  const handleDrillPick = (opt: string) => {
    if (drillLocked || drillDone) return;
    setDrillLocked(true);
    const correct = opt === currentDrill.r;
    if (correct) {
      setDrillScore((s) => s + 1);
      setDrillFeedback(`Correct! ${useKata ? currentDrill.k : currentDrill.h} = "${currentDrill.r}".`);
      onGainXp(10);
    } else {
      setDrillFeedback(`Answer is "${currentDrill.r}". Moving to next...`);
    }

    window.setTimeout(() => {
      if (drillIdx < KANA_DRILL_BANK.length - 1) {
        setDrillIdx((i) => i + 1);
        setDrillFeedback('');
      } else {
        setDrillDone(true);
        setDrillFeedback(
          `Drill complete! Final score: ${correct ? drillScore + 1 : drillScore} / ${KANA_DRILL_BANK.length}.`,
        );
      }
      setDrillLocked(false);
    }, 650);
  };

  const restartDrill = (mode?: 'hiragana' | 'katakana' | 'mixed') => {
    if (mode) setDrillMode(mode);
    setDrillIdx(0);
    setDrillScore(0);
    setDrillFeedback('');
    setDrillDone(false);
    setDrillLocked(false);
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      <div>
        <span className="inline-block px-2.5 py-1 bg-sakura-pink text-ink-black border border-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
          Exam &amp; SRS · クイズ・復習・JLPT
        </span>
        <h1 className="font-headline text-headline-lg text-ink-black text-balance">
          Quiz Arena, SRS Revision &amp; JLPT Mock Exams
        </h1>
      </div>

      {/* Energetic Quiz Arena + Interactive SRS Flashcard */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tabular-nums">
              Quiz Arena · Q {quizIdx + 1} / {QUIZ_QUESTIONS.length} · Score {quizScore}
            </span>
            <span className="font-label text-label-md text-sky-blue tabular-nums">
              {mm}:{ss} remaining
            </span>
          </div>

          <div>
            <h2 className="font-headline text-headline-md text-pure-white text-balance leading-snug mb-4">
              {currentQ.prompt}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {currentQ.options.map((opt, idx) => {
                const isSelected = quizSelected === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let style =
                  'bg-ink-black border-sky-blue/40 text-pure-white hover:bg-sky-blue hover:text-ink-black';
                if (quizSelected !== null) {
                  if (isCorrect) style = 'bg-matcha-green border-ink-black text-ink-black';
                  else if (isSelected) style = 'bg-sakura-pink border-ink-black text-ink-black';
                }
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleQuizAnswer(idx)}
                    className={`p-4 border rounded-sm text-left font-headline text-title-lg transition-colors ${style}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 min-h-[28px]">
            {quizSelected !== null ? (
              <>
                <p className="font-body text-body-sm text-golden-sand flex-1">
                  {currentQ.feedback}
                </p>
                <button
                  type="button"
                  onClick={handleNextQuestion}
                  className="px-4 py-1.5 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm shrink-0"
                >
                  {quizIdx < QUIZ_QUESTIONS.length - 1 ? 'Next Question' : 'Restart Quiz'}
                </button>
              </>
            ) : (
              <p className="font-body text-body-sm text-washi-white/80">
                Select an answer above to check your particle and grammar intuition.
              </p>
            )}
          </div>
        </div>

        {/* Interactive SRS Flashcard */}
        <div className="lg:col-span-5 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex items-center justify-between gap-2">
            <span className="px-2 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tabular-nums">
              SRS Revision · {dueCount} Due
            </span>
            <button
              type="button"
              onClick={() => setCardFlipped((f) => !f)}
              className="font-label text-label-sm text-deep-indigo hover:underline"
            >
              {cardFlipped ? 'Hide Answer' : 'Reveal Answer'}
            </button>
          </div>
          <button
            type="button"
            onClick={() => setCardFlipped((f) => !f)}
            className="p-8 bg-washi-white border border-ink-black rounded-md text-center hover:border-light-primary transition-colors"
          >
            <p className="font-headline text-5xl leading-tight text-ink-black">{currentCard.word}</p>
            {cardFlipped ? (
              <p className="font-jp text-body-md font-medium text-light-primary mt-3">
                {currentCard.reading} · {currentCard.meaning} ({currentCard.level})
              </p>
            ) : (
              <p className="font-body text-body-sm text-light-on-surface-variant mt-3">
                Tap card to reveal reading &amp; meaning
              </p>
            )}
          </button>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              type="button"
              onClick={() => handleRateCard('Again')}
              className="py-2 bg-light-primary text-pure-white rounded-sm font-label text-label-sm hover:opacity-90"
            >
              Again
            </button>
            <button
              type="button"
              onClick={() => handleRateCard('Hard')}
              className="py-2 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
            >
              Hard
            </button>
            <button
              type="button"
              onClick={() => handleRateCard('Good')}
              className="py-2 bg-sky-blue text-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
            >
              Good
            </button>
            <button
              type="button"
              onClick={() => handleRateCard('Easy')}
              className="py-2 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
            >
              Easy
            </button>
          </div>
        </div>
      </section>

      {/* Kana Speed Drill */}
      <section className="bg-washi-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-light-outline-variant">
          <div>
            <span className="inline-block px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
              Kana Speed Drill · かな練習
            </span>
            <h2 className="font-headline text-headline-md text-ink-black">
              10-Question Hiragana &amp; Katakana Drill
            </h2>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1" role="group" aria-label="Drill script">
              {(['hiragana', 'katakana', 'mixed'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => restartDrill(m)}
                  className={`px-3 py-1 rounded-sm font-label text-label-sm capitalize ${
                    drillMode === m
                      ? 'bg-deep-indigo text-pure-white'
                      : 'bg-pure-white border border-ink-black text-ink-black'
                  }`}
                >
                  {m}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => onOpenKanjiTab('kana')}
              className="font-label text-label-sm text-deep-indigo underline"
            >
              Review Charts
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-4 bg-deep-indigo text-pure-white border border-ink-black rounded-md p-8 flex flex-col items-center justify-center text-center gap-2">
            <div className="flex items-center justify-between w-full font-label text-label-sm text-sky-blue">
              <span className="tabular-nums">
                Q {drillIdx + 1} / {KANA_DRILL_BANK.length}
              </span>
              <span className="tabular-nums text-golden-sand">Score: {drillScore}</span>
            </div>
            <span className="font-headline text-[88px] leading-none text-golden-sand my-2">
              {useKata ? currentDrill.k : currentDrill.h}
            </span>
            <span className="px-2 py-0.5 bg-ink-black border border-sky-blue/40 rounded-sm font-label text-label-sm text-washi-white">
              {useKata ? 'Katakana' : 'Hiragana'}
            </span>
          </div>

          <div className="md:col-span-8 flex flex-col gap-4">
            <p className="font-title text-title-md text-ink-black">
              Select the matching Romaji reading:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {currentDrill.d.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  disabled={drillDone || drillLocked}
                  onClick={() => handleDrillPick(opt)}
                  className="p-4 bg-pure-white border border-ink-black rounded-sm font-title text-title-md text-ink-black hover:bg-golden-sand transition-colors disabled:opacity-60"
                >
                  {opt}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-body text-body-sm text-deep-indigo min-h-[20px]">{drillFeedback}</p>
              <button
                type="button"
                onClick={() => restartDrill()}
                className="px-4 py-1.5 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm hover:bg-hairline/40"
              >
                Restart Drill
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* JLPT N5-N1 Progression Ladder */}
      <section className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
        <h2 className="font-headline text-headline-md text-ink-black">
          JLPT N5–N1 Mock Exam Ladder
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          <div className="p-4 bg-matcha-green border border-ink-black rounded-md">
            <span className="font-label text-label-sm tracking-wide">N5 · Passed</span>
            <p className="font-headline text-headline-md tabular-nums mt-0.5">92%</p>
          </div>
          <div className="p-4 bg-sky-blue border border-ink-black rounded-md">
            <span className="font-label text-label-sm tracking-wide">N4 · In Progress</span>
            <p className="font-headline text-headline-md tabular-nums mt-0.5">71%</p>
          </div>
          <div className="p-4 bg-washi-white border border-ink-black rounded-md">
            <span className="font-label text-label-sm tracking-wide">N3 · Locked</span>
            <p className="font-body text-body-sm mt-1">Requires N4 80%</p>
          </div>
          <div className="p-4 bg-washi-white border border-ink-black rounded-md">
            <span className="font-label text-label-sm tracking-wide">N2 · Locked</span>
            <p className="font-body text-body-sm mt-1">Requires N3 80%</p>
          </div>
          <div className="p-4 bg-washi-white border border-ink-black rounded-md">
            <span className="font-label text-label-sm tracking-wide">N1 · Locked</span>
            <p className="font-body text-body-sm mt-1">Requires N2 80%</p>
          </div>
        </div>
      </section>
    </div>
  );
}
