import { type FormEvent, useEffect, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import type { JLPTLevel, RouteId, UserProfile } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface AuthOnboardingProps {
  initialTab?: 'register' | 'signin' | 'placement';
  user: UserProfile;
  onSaveProfile: (updates: Partial<UserProfile>) => void;
  onNavigate: (route: RouteId) => void;
}

const LEVELS: JLPTLevel[] = ['N5', 'N4', 'N3', 'N2', 'N1'];
const PACES = [
  { label: '15 min · Light', minutes: 15 },
  { label: '30 min · Steady', minutes: 30 },
  { label: '60 min · Intensive', minutes: 60 },
];

export function AuthOnboarding({
  initialTab = 'register',
  user,
  onSaveProfile,
  onNavigate,
}: AuthOnboardingProps) {
  const [tab, setTab] = useState<'register' | 'signin' | 'placement'>(initialTab);
  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);
  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [password, setPassword] = useState('••••••••••••');
  const [selectedLevel, setSelectedLevel] = useState<JLPTLevel>(user.level);
  const [selectedPace, setSelectedPace] = useState(
    PACES.find((p) => p.minutes === user.dailyMinutesGoal) ?? PACES[1],
  );
  const [placementAnswer, setPlacementAnswer] = useState<number | null>(null);

  const handleRegister = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({
      name: name.trim() || user.name,
      email: email.trim() || user.email,
      level: selectedLevel,
      dailyMinutesGoal: selectedPace.minutes,
      paceLabel: selectedPace.label,
    });
    onNavigate('dashboard');
  };

  const handleSignIn = (e: FormEvent) => {
    e.preventDefault();
    onSaveProfile({ email: email.trim() || user.email });
    onNavigate('dashboard');
  };

  const handlePlacementStart = () => {
    const recommended: JLPTLevel = placementAnswer === 1 ? 'N4' : 'N5';
    onSaveProfile({ level: recommended });
    onNavigate('dashboard');
  };

  return (
    <div className="bg-washi-white text-ink-black font-body min-h-screen grid grid-cols-1 lg:grid-cols-12">
      {/* Left Atmospheric Editorial Panel */}
      <aside className="lg:col-span-5 bg-deep-indigo text-pure-white p-8 lg:p-12 flex flex-col justify-between gap-8 border-b lg:border-b-0 lg:border-r border-ink-black">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 text-left"
          >
            <span
              className="w-7 h-7 bg-japanese-vermilion text-pure-white rounded-xs flex items-center justify-center font-headline text-sm font-bold leading-none"
              aria-hidden="true"
            >
              日
            </span>
            <span className="font-headline text-title-md text-pure-white tracking-[0.06em]">
              NIHONGO JOURNEY
            </span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="font-label text-label-sm text-golden-sand hover:underline whitespace-nowrap"
          >
            Back to Home
          </button>
        </div>

        <div className="flex flex-col gap-6">
          <span className="inline-block self-start px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide">
            ようこそ · Welcome
          </span>
          <h1 className="font-headline text-display-md-mobile md:text-display-md text-pure-white text-balance">
            Shape your daily Japanese study ritual.
          </h1>
          <p className="font-body text-body-md text-washi-white">
            Pick your JLPT goal, take an optional 5-minute placement check, and enter a workspace
            built for calm, colorful focus.
          </p>
          <figure className="border border-golden-sand rounded-md overflow-hidden">
            <SafeImage
              src={DESIGN_IMAGES.kyotoGarden}
              alt="Traditional Kyoto wooden study room overlooking a moss garden"
              fallbackKanji="庭"
              fallbackLabel="Kyoto Moss Garden Study"
              className="w-full h-[220px] object-cover"
            />
          </figure>
        </div>

        <p className="font-body text-body-sm text-washi-white">
          Preview workspace: your account &amp; placement selections are saved locally in your
          browser.
        </p>
      </aside>

      {/* Right Interactive Auth & Onboarding Flow */}
      <main className="lg:col-span-7 p-6 sm:p-8 lg:p-16 flex items-center justify-center">
        <div className="w-full max-w-xl bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-8">
          <div
            role="tablist"
            aria-label="Authentication mode"
            className="flex flex-wrap gap-2 border-b border-light-outline-variant pb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'register'}
              onClick={() => setTab('register')}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === 'register'
                  ? 'bg-deep-indigo text-pure-white'
                  : 'bg-washi-white text-ink-black border border-ink-black hover:bg-hairline/40'
              }`}
            >
              Create Account &amp; Setup
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'signin'}
              onClick={() => setTab('signin')}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === 'signin'
                  ? 'bg-deep-indigo text-pure-white'
                  : 'bg-washi-white text-ink-black border border-ink-black hover:bg-hairline/40'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'placement'}
              onClick={() => setTab('placement')}
              className={`px-4 py-2 rounded-sm font-label text-label-md whitespace-nowrap transition-colors ${
                tab === 'placement'
                  ? 'bg-golden-sand text-ink-black border border-ink-black'
                  : 'bg-golden-sand/70 text-ink-black hover:bg-golden-sand'
              }`}
            >
              Placement Check
            </button>
          </div>

          {tab === 'register' && (
            <form onSubmit={handleRegister} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Learner Name</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="font-label text-label-md text-ink-black">Email Address</span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                  />
                </label>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-ink-black">
                  Select Target JLPT Level
                </span>
                <div className="grid grid-cols-5 gap-2">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setSelectedLevel(lvl)}
                      className={`px-2 py-2 rounded-sm border border-ink-black font-label text-label-md transition-colors ${
                        selectedLevel === lvl
                          ? 'bg-sky-blue text-ink-black'
                          : 'bg-washi-white text-ink-black hover:bg-hairline/40'
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex flex-col gap-2">
                <span className="font-label text-label-md text-ink-black">Daily Study Pace</span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {PACES.map((pace) => (
                    <button
                      key={pace.minutes}
                      type="button"
                      onClick={() => setSelectedPace(pace)}
                      className={`p-2.5 rounded-sm border border-ink-black font-label text-label-md transition-colors ${
                        selectedPace.minutes === pace.minutes
                          ? 'bg-matcha-green text-ink-black'
                          : 'bg-washi-white text-ink-black hover:bg-hairline/40'
                      }`}
                    >
                      {pace.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90"
                >
                  <span>Enter Learning Workspace</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('paths')}
                  className="font-label text-label-md text-deep-indigo hover:underline"
                >
                  Compare N5–N1 first
                </button>
              </div>
            </form>
          )}

          {tab === 'signin' && (
            <form onSubmit={handleSignIn} className="flex flex-col gap-6">
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Email Address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="font-label text-label-md text-ink-black">Password</span>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-2 min-h-[40px] bg-pure-white border border-ink-black rounded-sm font-body text-body-md"
                />
              </label>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 px-6 py-2.5 min-h-[44px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90"
              >
                Sign In to Workspace
              </button>
            </form>
          )}

          {tab === 'placement' && (
            <div className="flex flex-col gap-4">
              <span className="inline-block self-start px-2 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm">
                Quick Placement · 実力チェック
              </span>
              <h2 className="font-headline text-headline-md text-ink-black">
                Which sentence politely asks someone to wait a moment?
              </h2>
              <div className="flex flex-col gap-2">
                {[
                  'A. ちょっと待て！',
                  'B. 少々お待ちいただけますか。',
                  'C. 待たない方がいい。',
                ].map((opt, idx) => {
                  const isPicked = placementAnswer === idx;
                  const isCorrect = idx === 1;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setPlacementAnswer(idx)}
                      className={`text-left p-4 border border-ink-black rounded-sm font-body text-body-md transition-colors ${
                        isPicked
                          ? isCorrect
                            ? 'bg-matcha-green text-ink-black'
                            : 'bg-sakura-pink text-ink-black'
                          : 'bg-washi-white hover:bg-sky-blue/30'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {placementAnswer !== null && (
                <p className="font-body text-body-sm text-deep-indigo">
                  {placementAnswer === 1 ? (
                    <>
                      Recommended track: <strong>JLPT N4 Elementary</strong> — you already
                      recognize polite Keigo requests!
                    </>
                  ) : (
                    <>
                      Recommended track: <strong>JLPT N5 Beginner</strong> — option B (少々お待ちいただけますか) is the polite Keigo request.
                    </>
                  )}
                </p>
              )}
              <button
                type="button"
                onClick={handlePlacementStart}
                className="inline-flex items-center justify-center px-6 py-2.5 min-h-[44px] bg-deep-indigo text-pure-white rounded-sm font-label text-label-lg hover:opacity-90"
              >
                Start Recommended Track
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
