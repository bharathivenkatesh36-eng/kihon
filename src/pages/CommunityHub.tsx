import { type FormEvent, useState } from 'react';
import { StudyGroups } from '../components/StudyGroups';
import { Mic, MicOff, Send, Video, X } from 'lucide-react';
import type { RouteId, UserProfile } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface CommunityHubProps {
  user: UserProfile;
  onNavigate: (route: RouteId) => void;
}

const DISCUSSION_POSTS = [
  { author: 'Kenji T.', time: '2h ago', text: 'In Tokyo standard pitch, 食べる (たべる) drops after べ (L-H-L). In parts of Kansai you will hear a flatter contour.' },
  { author: 'Clara L.', time: '1h ago', text: 'Grouping ichidan vs godan verbs by dictionary pitch made shadowing Kyoto station dialogues click!' },
];

export function CommunityHub({ user, onNavigate }: CommunityHubProps) {
  const [inRoom, setInRoom] = useState(false);
  const [videoMode, setVideoMode] = useState(false);
  const [muted, setMuted] = useState(true);
  const [joinedGroup, setJoinedGroup] = useState(true);
  const [showMsgModal, setShowMsgModal] = useState(false);
  const [msgText, setMsgText] = useState('');
  const [sentMessages, setSentMessages] = useState<string[]>([]);
  const [showThread, setShowThread] = useState(false);

  const handleSendPartnerMsg = (e: FormEvent) => {
    e.preventDefault();
    const t = msgText.trim();
    if (!t) return;
    setSentMessages((prev) => [...prev, t]);
    setMsgText('');
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      <StudyGroups />

      {/* Live Voice & Video Rooms Stage */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 bg-sky-blue text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="px-2.5 py-1 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Live Voice Stage · 会話ルーム
            </span>
            <span className="px-2.5 py-1 bg-matcha-green border border-ink-black rounded-sm font-label text-label-sm">
              {videoMode ? 'Video Mode Preview' : 'Demo Audio Preview'}
            </span>
          </div>

          <div>
            <h1 className="font-headline text-headline-lg text-ink-black text-balance mb-1">
              Kyoto Izakaya Ordering &amp; Polite Requests
            </h1>
            <p className="font-body text-body-md text-ink-black">
              Hosted by Kenji Takahashi · JLPT {user.level} · {inRoom ? 7 : 6} speakers active
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setInRoom((v) => !v)}
              className={`px-6 py-2.5 rounded-sm font-label text-label-lg transition-colors ${
                inRoom
                  ? 'bg-light-primary text-pure-white'
                  : 'bg-deep-indigo text-pure-white hover:opacity-90'
              }`}
            >
              {inRoom ? 'Leave Voice Room' : 'Join Voice Room'}
            </button>
            <button
              type="button"
              onClick={() => setVideoMode((v) => !v)}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-pure-white border border-ink-black rounded-sm font-label text-label-md hover:bg-washi-white"
            >
              <Video className="w-4 h-4" aria-hidden="true" />
              <span>{videoMode ? 'Switch to Audio Mode' : 'Switch to Video Mode'}</span>
            </button>
            {inRoom && (
              <button
                type="button"
                onClick={() => setMuted((m) => !m)}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-golden-sand border border-ink-black rounded-sm font-label text-label-md"
              >
                {muted ? (
                  <MicOff className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Mic className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{muted ? 'Unmute Mic' : 'Mute Mic'}</span>
              </button>
            )}
          </div>

          {inRoom && (
            <p className="font-body text-body-sm text-ink-black">
              Connected to simulated {videoMode ? 'video' : 'voice'} stage (mic{' '}
              {muted ? 'muted' : 'active'}).
            </p>
          )}
        </div>

        {/* Language Partner Highlight */}
        <div className="lg:col-span-4 bg-sakura-pink text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div className="flex items-center gap-4">
            <SafeImage
              src={DESIGN_IMAGES.avatarKenji}
              alt="Kenji Takahashi"
              fallbackKanji="健"
              className="w-12 h-12 rounded-full object-cover border border-ink-black shrink-0"
            />
            <div>
              <span className="font-label text-label-sm tracking-wide">
                Native Partner · 言語交換
              </span>
              <h2 className="font-title text-title-lg text-ink-black">Kenji Takahashi</h2>
              <p className="font-body text-body-sm text-ink-black">
                Kyoto · Native JP · Learning EN
              </p>
            </div>
          </div>
          <p className="font-body text-body-sm text-ink-black">
            &ldquo;Happy to review your N4 writing journal or practice Kansai-ben!&rdquo;
          </p>
          <button
            type="button"
            onClick={() => setShowMsgModal(true)}
            className="px-4 py-2 bg-ink-black text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
          >
            Send Partner Message
          </button>
        </div>
      </section>

      {/* Study Groups & Discussions Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <article className="bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2 py-1 bg-golden-sand text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Study Group
            </span>
            <h3 className="font-title text-title-md text-ink-black mt-3 mb-1">
              N4 Autumn Cohort · 東京組
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {joinedGroup ? 19 : 18} members · Weekly mock exam review every Sunday.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setJoinedGroup((j) => !j)}
            className={`self-start font-label text-label-sm hover:underline ${
              joinedGroup ? 'text-light-primary' : 'text-deep-indigo'
            }`}
          >
            {joinedGroup ? 'Joined · Active' : 'Join Cohort →'}
          </button>
        </article>

        <article className="bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Discussion
            </span>
            <h3 className="font-title text-title-md text-ink-black mt-3 mb-1">
              Pitch Accent Tips for Verbs
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              24 replies · Comparing Tokyo standard vs. Osaka pitch.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowThread((v) => !v)}
            className="self-start font-label text-label-sm text-deep-indigo hover:underline"
          >
            {showThread ? 'Hide Thread' : 'Open Thread →'}
          </button>
        </article>

        <article className="bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 flex flex-col justify-between gap-4">
          <div>
            <span className="px-2 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide">
              Leaderboard
            </span>
            <h3 className="font-title text-title-md text-pure-white mt-3 mb-1">
              Weekly Study Challenge
            </h3>
            <p className="font-body text-body-sm text-washi-white">
              You are #4 in N4 Kyoto Circle ({user.xp.toLocaleString()} XP this week).
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className="self-start font-label text-label-sm text-golden-sand hover:underline"
          >
            View Achievements →
          </button>
        </article>
      </section>

      {showThread && (
        <section className="bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between pb-2 border-b border-hairline">
            <h3 className="font-headline text-headline-sm text-ink-black">
              Thread: Pitch Accent Tips for Verbs
            </h3>
            <button
              type="button"
              onClick={() => setShowThread(false)}
              className="text-ink-black hover:text-light-primary"
              aria-label="Close thread"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex flex-col gap-3">
            {DISCUSSION_POSTS.map((p) => (
              <div key={p.author} className="p-4 bg-washi-white border border-ink-black rounded-sm">
                <p className="font-label text-label-sm text-deep-indigo">
                  {p.author} · {p.time}
                </p>
                <p className="font-body text-body-md text-ink-black leading-relaxed mt-1">{p.text}</p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Partner Message Modal */}
      {showMsgModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="partner-modal-title"
          className="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between pb-2 border-b border-hairline">
              <h2 id="partner-modal-title" className="font-headline text-headline-sm text-ink-black">
                Message Kenji Takahashi
              </h2>
              <button
                type="button"
                onClick={() => setShowMsgModal(false)}
                aria-label="Close dialog"
                className="text-ink-black hover:text-light-primary"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 max-h-48 overflow-y-auto">
              <div className="p-3 bg-sakura-pink/30 border border-ink-black rounded-sm font-body text-body-sm">
                こんにちは！いつでも日本語の練習をしましょう。
              </div>
              {sentMessages.map((m, i) => (
                <div
                  key={i}
                  className="self-end p-3 bg-golden-sand border border-ink-black rounded-sm font-body text-body-sm"
                >
                  {m}
                </div>
              ))}
            </div>

            <form onSubmit={handleSendPartnerMsg} className="flex gap-2">
              <input
                type="text"
                value={msgText}
                onChange={(e) => setMsgText(e.target.value)}
                placeholder="Write a note in Japanese or English..."
                className="flex-1 px-3 py-2 bg-washi-white border border-ink-black rounded-sm font-body text-body-sm"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1 px-4 py-2 bg-deep-indigo text-pure-white rounded-sm font-label text-label-sm"
              >
                <Send className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
