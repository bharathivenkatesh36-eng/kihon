import { useState } from 'react';
import { ArrowRight, Check, Mic, Play } from 'lucide-react';
import type { KanjiTab, RouteId, UserProfile } from '../types';

interface AppDashboardProps {
  user: UserProfile;
  completedTasks: string[];
  onToggleTask: (taskId: string) => void;
  onNavigate: (route: RouteId, hash?: string) => void;
  onOpenKanjiTab: (tab: KanjiTab) => void;
}

const STUDY_PLAN = [
  {
    id: 'task-kanji',
    stamp: '漢',
    stampClass: 'bg-light-primary text-pure-white',
    badgeClass: 'bg-sakura-pink text-ink-black',
    title: 'Kanji Revision: 18 Characters Due',
    desc: 'Includes handwriting stroke check for 旅・駅・館',
    duration: '10 min',
    route: 'kanji' as RouteId,
  },
  {
    id: 'task-listening',
    stamp: '聴',
    stampClass: 'bg-sky-blue text-ink-black',
    badgeClass: 'bg-sky-blue text-ink-black',
    title: 'Listening Lab: Kyoto Station Announcement',
    desc: 'Shadowing + pitch-accent transcript check',
    duration: '8 min',
    route: 'studio' as RouteId,
    hash: 'listening',
  },
  {
    id: 'task-srs',
    stamp: '単',
    stampClass: 'bg-matcha-green text-ink-black',
    badgeClass: 'bg-matcha-green text-ink-black',
    title: 'SRS Flashcards: 24 N4 Vocabulary Cards',
    desc: 'Travel, counters, and polite verbs',
    duration: '6 min',
    route: 'quiz' as RouteId,
  },
];

const WEEKLY_BARS = [
  { day: 'Mon', mins: 20, pct: 42, color: 'bg-matcha-green' },
  { day: 'Tue', mins: 32, pct: 67, color: 'bg-matcha-green' },
  { day: 'Wed', mins: 25, pct: 52, color: 'bg-matcha-green' },
  { day: 'Thu', mins: 42, pct: 88, color: 'bg-matcha-green' },
  { day: 'Fri', mins: 28, pct: 58, color: 'bg-matcha-green' },
  { day: 'Sat', mins: 48, pct: 100, color: 'bg-golden-sand' },
  { day: 'Sun', mins: 22, pct: 46, color: 'bg-light-primary' },
];

export function AppDashboard({
  user,
  completedTasks,
  onToggleTask,
  onNavigate,
  onOpenKanjiTab,
}: AppDashboardProps) {
  const [hoveredDay, setHoveredDay] = useState<string | null>(null);
  const firstName = user.name.split(' ')[0];
  const remainingCount = STUDY_PLAN.length - completedTasks.filter((id) => STUDY_PLAN.some((t) => t.id === id)).length;

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      {/* Row 1: Vibrant Deep Indigo Welcome & Golden Sand Daily Goal */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="inline-block px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-2">
                おはようございます · Good Morning, {firstName}
              </span>
              <h1 className="font-headline text-headline-lg text-pure-white text-balance">
                Continue JLPT {user.level}: Polite Requests &amp; Travel Kanji
              </h1>
            </div>
            <span className="font-headline text-display-md leading-none text-golden-sand" aria-hidden="true">
              旅
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-sky-blue/30">
            <div className="flex flex-wrap items-center gap-6">
              <div>
                <p className="font-label text-label-sm text-sky-blue">Daily Goal</p>
                <p className="font-title text-title-lg text-pure-white tabular-nums">
                  22 / {user.dailyMinutesGoal} min
                </p>
              </div>
              <div>
                <p className="font-label text-label-sm text-sakura-pink">Due Reviews</p>
                <p className="font-title text-title-lg text-pure-white tabular-nums">
                  18 Kanji · 24 Words
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('studio', 'grammar')}
              className="inline-flex items-center gap-2 px-6 py-2 min-h-[40px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90 whitespace-nowrap"
            >
              <span>Resume Unit 4</span>
              <Play className="w-4 h-4 fill-current" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Golden Sand Streak & Weak-Topic AI Recommendation */}
        <div className="lg:col-span-4 bg-golden-sand text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <span className="font-label text-label-sm tracking-wide">
                Recommended Next · 弱点対策
              </span>
              <span className="px-2 py-0.5 bg-pure-white text-ink-black rounded-sm font-label text-label-sm tabular-nums whitespace-nowrap">
                {user.xp.toLocaleString()} XP
              </span>
            </div>
            <h2 className="font-headline text-headline-md text-ink-black mb-1">
              Particles に vs. で
            </h2>
            <p className="font-body text-body-sm text-ink-black">
              Your recent {user.level} quiz showed 68% accuracy on location particles. A 5-minute
              drill will lock this in.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('quiz')}
            className="inline-flex items-center justify-center gap-2 px-4 py-2 bg-ink-black text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
          >
            Start 5-Min Target Drill
          </button>
        </div>
      </section>

      {/* Row 2: Today's Study Plan & Skill Mastery */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-light-outline-variant gap-2">
            <h2 className="font-headline text-headline-md text-ink-black">
              Today’s Study Plan · 今日の予定
            </h2>
            <span className="font-label text-label-sm text-light-on-surface-variant tabular-nums whitespace-nowrap">
              {remainingCount} of {STUDY_PLAN.length} remaining
            </span>
          </div>

          <div className="flex flex-col gap-2">
            {STUDY_PLAN.map((task) => {
              const done = completedTasks.includes(task.id);
              return (
                <div
                  key={task.id}
                  className={`p-4 border border-ink-black rounded-md flex items-center justify-between gap-4 transition-colors ${
                    done ? 'bg-matcha-green/20' : 'bg-washi-white hover:border-light-primary'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => onNavigate(task.route, task.hash)}
                    className="flex items-center gap-4 text-left min-w-0 flex-1"
                  >
                    <span
                      className={`w-10 h-10 shrink-0 rounded-sm flex items-center justify-center font-headline text-headline-sm leading-none ${task.stampClass}`}
                    >
                      {task.stamp}
                    </span>
                    <div className="min-w-0">
                      <p
                        className={`font-title text-title-md text-ink-black ${
                          done ? 'line-through opacity-70' : ''
                        }`}
                      >
                        {task.title}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {task.desc}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`hidden sm:inline-block px-2 py-1 rounded-sm font-label text-label-sm ${task.badgeClass}`}
                    >
                      {task.duration}
                    </span>
                    <button
                      type="button"
                      onClick={() => onToggleTask(task.id)}
                      aria-label={done ? `Mark "${task.title}" incomplete` : `Mark "${task.title}" complete`}
                      className={`w-8 h-8 rounded-sm border border-ink-black flex items-center justify-center transition-colors ${
                        done ? 'bg-matcha-green text-ink-black' : 'bg-pure-white hover:bg-golden-sand'
                      }`}
                    >
                      {done && <Check className="w-4 h-4" aria-hidden="true" />}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Skill Mastery & Weekly Activity */}
        <div className="lg:col-span-5 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div>
            <h2 className="font-headline text-headline-md text-ink-black mb-4">
              JLPT {user.level} Skill Mastery
            </h2>
            <div className="flex flex-col gap-4">
              {[
                { label: '漢字 Kanji (214 / 300)', pct: 71, bar: 'bg-light-primary' },
                { label: '単語 Vocabulary (1,080 / 1,500)', pct: 72, bar: 'bg-deep-indigo' },
                { label: '文法 Grammar (84 / 110)', pct: 76, bar: 'bg-matcha-green' },
                { label: '聴解 Listening & Pitch', pct: 64, bar: 'bg-sky-blue' },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between font-label text-label-sm mb-1">
                    <span>{s.label}</span>
                    <span className="tabular-nums">{s.pct}%</span>
                  </div>
                  <div className="w-full h-3 bg-washi-white border border-ink-black rounded-full overflow-hidden">
                    <div className={`h-full ${s.bar}`} style={{ width: `${s.pct}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-light-outline-variant">
            <div className="flex items-center justify-between mb-2">
              <p className="font-label text-label-sm text-light-on-surface-variant">
                Weekly Study Minutes (Mon–Sun)
              </p>
              {hoveredDay && (
                <span className="font-label text-label-sm text-deep-indigo tabular-nums">
                  {hoveredDay}
                </span>
              )}
            </div>
            <div className="grid grid-cols-7 gap-2 items-end h-[72px]">
              {WEEKLY_BARS.map((b) => (
                <button
                  key={b.day}
                  type="button"
                  onMouseEnter={() => setHoveredDay(`${b.day}: ${b.mins}m`)}
                  onMouseLeave={() => setHoveredDay(null)}
                  onFocus={() => setHoveredDay(`${b.day}: ${b.mins}m`)}
                  onBlur={() => setHoveredDay(null)}
                  aria-label={`${b.day}: ${b.mins} minutes`}
                  title={`${b.day}: ${b.mins}m`}
                  className={`${b.color} border border-ink-black rounded-t-xs w-full transition-opacity hover:opacity-80`}
                  style={{ height: `${b.pct}%` }}
                />
              ))}
            </div>
            <div className="grid grid-cols-7 gap-2 text-center mt-1">
              {WEEKLY_BARS.map((b) => (
                <span key={b.day} className="font-label text-label-sm text-light-on-surface-variant">
                  {b.day.slice(0, 1)}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Row 2.5: Quick-Access Reference Charts */}
      <section className="bg-washi-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="inline-block px-2.5 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide mb-1">
              Quick Reference Charts · 文字一覧
            </span>
            <h2 className="font-headline text-headline-md text-ink-black">
              Jump straight to Kana &amp; Kanji Charts
            </h2>
          </div>
          <button
            type="button"
            onClick={() => onOpenKanjiTab('kanji')}
            className="font-label text-label-md text-deep-indigo underline"
          >
            Open Full Studio
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <button
            type="button"
            onClick={() => onOpenKanjiTab('kana')}
            className="p-4 bg-pure-white border border-ink-black rounded-md flex items-center justify-between gap-4 hover:bg-sakura-pink/20 transition-colors text-left"
          >
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 shrink-0 bg-sakura-pink text-ink-black border border-ink-black rounded-sm flex items-center justify-center font-headline text-headline-md">
                あ
              </span>
              <div>
                <p className="font-title text-title-md text-ink-black">Hiragana Chart</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  46 Gojūon · Dakuten · Yōon
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-ink-black shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenKanjiTab('kana')}
            className="p-4 bg-pure-white border border-ink-black rounded-md flex items-center justify-between gap-4 hover:bg-sky-blue/20 transition-colors text-left"
          >
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 shrink-0 bg-sky-blue text-ink-black border border-ink-black rounded-sm flex items-center justify-center font-headline text-headline-md">
                ア
              </span>
              <div>
                <p className="font-title text-title-md text-ink-black">Katakana Chart</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  46 Basic · Loanword Sounds
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-ink-black shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onOpenKanjiTab('kanji')}
            className="p-4 bg-pure-white border border-ink-black rounded-md flex items-center justify-between gap-4 hover:bg-matcha-green/20 transition-colors text-left"
          >
            <div className="flex items-center gap-4">
              <span className="w-12 h-12 shrink-0 bg-deep-indigo text-golden-sand border border-ink-black rounded-sm flex items-center justify-center font-headline text-headline-md">
                漢
              </span>
              <div>
                <p className="font-title text-title-md text-ink-black">JLPT Kanji Chart</p>
                <p className="font-body text-body-sm text-light-on-surface-variant">
                  N5 &amp; N4 Core · Stroke Guide
                </p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-ink-black shrink-0" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Row 3: AI Sensei Quick Access & Community Voice Session */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-sakura-pink text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 bg-pure-white text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              AI Sensei · 先生
            </span>
            <h2 className="font-headline text-headline-md text-ink-black mt-2 mb-1">
              Ask about Keigo or sentence nuance
            </h2>
            <p className="font-body text-body-md text-ink-black">
              &ldquo;Why do we say お元気ですか instead of 元気ですか to a teacher?&rdquo;
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('sensei')}
            className="inline-flex items-center gap-2 self-start px-4 py-2 bg-ink-black text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
          >
            <span>Open AI Sensei</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="bg-sky-blue text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2.5 py-1 bg-pure-white text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Live Voice Room · 会話
            </span>
            <h2 className="font-headline text-headline-md text-ink-black mt-2 mb-1">
              N4 Evening Izakaya Roleplay
            </h2>
            <p className="font-body text-body-md text-ink-black">
              Hosted by Kenji Takahashi · 6 learners active · Starting in 15 min
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('community')}
            className="inline-flex items-center gap-2 self-start px-4 py-2 bg-deep-indigo text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
          >
            <span>Join Community Room</span>
            <Mic className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  );
}
