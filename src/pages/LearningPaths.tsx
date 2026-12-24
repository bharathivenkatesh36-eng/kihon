import { useCallback, useEffect, useState } from 'react';
import { authApi } from '../lib/authApi';
import type { JLPTLevel, RouteId } from '../types';
import { DESIGN_IMAGES, type JLPTPathInfo } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface LearningPathsProps {
  initialLevel?: JLPTLevel;
  insideApp?: boolean;
  onStartPath: (level: JLPTLevel) => void | Promise<void>;
  onNavigate: (route: RouteId) => void;
}

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];

export function LearningPaths({
  initialLevel = 'N5',
  insideApp = false,
  onStartPath,
  onNavigate,
}: LearningPathsProps) {
  const [activeLevel, setActiveLevel] = useState<JLPTLevel>(initialLevel);
  const [paths, setPaths] = useState<Awaited<ReturnType<typeof authApi.paths>>['paths'] | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => {
    setError('');
    authApi.paths().then((r) => setPaths(r.paths)).catch(() => setError('Could not load learning paths.'));
  }, []);
  useEffect(load, [load]);

  const active = paths?.find((p) => p.level === activeLevel);
  const current: JLPTPathInfo | undefined = active?.content;

  const start = async () => {
    setBusy(true);
    setError('');
    try {
      await onStartPath(activeLevel);
    } catch {
      setError('Could not start this path. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  if (!paths || !current) {
    return (
      <div className="flex-1 p-8 font-body">
        {error ? (
          <div role="alert">
            <p>{error}</p>
            <button type="button" onClick={load} className="mt-2 underline">Retry</button>
          </div>
        ) : (
          <p role="status">{paths ? 'No learning paths are available yet.' : 'Loading learning paths…'}</p>
        )}
      </div>
    );
  }

  return (
    <div className="flex-1">
      {/* Hero Banner */}
      <section className="bg-deep-indigo text-pure-white border-b border-ink-black">
        <div
          className={`${
            insideApp ? 'max-w-6xl' : 'max-w-7xl'
          } mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}
        >
          <div className="lg:col-span-7 flex flex-col gap-4">
            <span className="inline-block self-start px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Curriculum Explorer · 学習コース
            </span>
            <h1 className="font-headline text-display-md-mobile md:text-display-md text-pure-white text-balance">
              Structured JLPT Learning Paths (N5–N1)
            </h1>
            <p className="font-body text-body-lg text-washi-white">
              Inspect every syllabus, kanji count, grammar target, prerequisite, and mock exam
              format before you begin.
            </p>
          </div>
          <div className="lg:col-span-5">
            <SafeImage
              src={DESIGN_IMAGES.toriiSakura}
              alt="Vermilion torii gate framed by sakura blossoms"
              fallbackKanji="鳥居"
              fallbackLabel="JLPT N5–N1 Syllabus"
              className="w-full h-[200px] object-cover rounded-md border-2 border-sakura-pink"
            />
          </div>
        </div>
      </section>

      <section
        className={`${insideApp ? 'max-w-6xl' : 'max-w-7xl'} mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-12`}
      >
        {/* Interactive Level Selector Tabs */}
        <div
          role="tablist"
          aria-label="JLPT Levels"
          className="flex flex-wrap items-center gap-3 border-b border-ink-black pb-4 mb-8"
        >
          {LEVELS.map((lvl) => {
            const info = paths.find((p) => p.level === lvl)?.content;
            if (!info) return null;
            const isSelected = activeLevel === lvl;
            return (
              <button
                key={lvl}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveLevel(lvl)}
                className={`px-4 py-2 rounded-sm border border-ink-black font-label text-label-lg whitespace-nowrap transition-colors duration-150 ${
                  isSelected
                    ? `${info.badgeBg} ${info.badgeText}`
                    : 'bg-pure-white text-ink-black hover:bg-washi-white'
                }`}
              >
                {info.tabLabel}
              </button>
            );
          })}
        </div>

        {error && <p role="alert" className="mb-4 p-3 bg-sakura-pink rounded-sm">{error}</p>}

        {/* Active Level Detail Sheet */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-8 bg-pure-white border border-ink-black rounded-md p-6 sm:p-8 flex flex-col gap-8">
            <div className="flex flex-wrap items-start justify-between gap-4 pb-6 border-b border-light-outline-variant">
              <div>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded-sm font-label text-label-sm mb-2 ${current.badgeBg} ${current.badgeText}`}
                >
                  {current.badge}
                </span>
                <h2 className="font-headline text-headline-lg text-ink-black text-balance">{current.title}</h2>
              </div>
              <button
                type="button"
                onClick={start}
                disabled={busy}
                className="inline-flex items-center justify-center px-6 py-2 min-h-[40px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90 whitespace-nowrap"
              >
                {active?.startedAt ? 'Continue This Path' : 'Start This Path'}
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">Kanji</p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.kanji}
                </p>
              </div>
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">Vocabulary</p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.vocab}
                </p>
              </div>
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">
                  Grammar
                </p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.grammar}
                </p>
              </div>
              <div className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-light-on-surface-variant mb-1">
                  Duration
                </p>
                <p className="font-headline text-title-lg xl:text-headline-md text-ink-black tabular-nums whitespace-nowrap">
                  {current.duration}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md text-ink-black">Learning Objectives</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {current.objectives}
                </p>
              </div>
              <div className="flex flex-col gap-2">
                <h3 className="font-title text-title-md text-ink-black">Listening &amp; Reading</h3>
                <p className="font-body text-body-md text-light-on-surface-variant">
                  {current.reading}
                </p>
              </div>
            </div>

            <div className="p-6 bg-sakura-pink/30 border border-ink-black rounded-md flex flex-col gap-2">
              <h3 className="font-title text-title-md text-ink-black">
                Core Grammar Topics &amp; Prerequisites
              </h3>
              <p className="font-body text-body-sm text-ink-black">{current.prereq}</p>
              <div className="flex flex-wrap gap-2 pt-1">
                {current.topics.map((topic) => (
                  <span
                    key={topic}
                    className="px-2 py-1 bg-pure-white border border-ink-black rounded-sm font-body text-body-sm"
                  >
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>

          <aside className="lg:col-span-4 flex flex-col gap-6">
            <div className="bg-deep-indigo text-pure-white border border-ink-black rounded-md p-6 sm:p-8 flex flex-col gap-4">
              <span className="px-2.5 py-1 self-start bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
                Mock Exam · 模擬試験
              </span>
              <h3 className="font-headline text-headline-md text-pure-white">
                Readiness Benchmark
              </h3>
              <p className="font-body text-body-md text-washi-white">{current.exam}</p>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center justify-center px-4 py-2 bg-golden-sand text-ink-black rounded-sm font-label text-label-md hover:opacity-90"
              >
                Preview Mock Exam Arena
              </button>
            </div>

            <div className="bg-sky-blue text-ink-black border border-ink-black rounded-md p-6 sm:p-8 flex flex-col gap-2">
              <span className="font-label text-label-sm tracking-wide">
                Progression · 次のステップ
              </span>
              <h3 className="font-title text-title-md text-ink-black">Next Milestone</h3>
              <p className="font-body text-body-md text-ink-black">{current.next}</p>
            </div>
          </aside>
        </div>
      </section>
    </div>
  );
}
