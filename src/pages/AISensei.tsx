import { type FormEvent, useState } from 'react';
import { Loader2, Send } from 'lucide-react';
import type { SenseiReply, UserProfile } from '../types';

interface AISenseiProps {
  user: UserProfile;
}

interface ThreadEntry {
  id: string;
  role: 'user' | 'sensei';
  text?: string;
  reply?: SenseiReply;
  error?: string;
}

const INITIAL_THREAD: ThreadEntry[] = [
  {
    id: 'init-user',
    role: 'user',
    text: 'What is the difference between 〜てみる and 〜ようとする? And how do I pitch-accent 食べる?',
  },
  {
    id: 'init-sensei',
    role: 'sensei',
    reply: {
      badge: 'Grammar + Pitch Accent',
      summary:
        'Both express "trying", but 〜てみる means testing an experience to see what happens, while 〜ようとする focuses on making an attempt or effort.',
      cards: [
        {
          title: '〜てみる (Try & see)',
          explanation: 'Actually doing an action to see what it feels like.',
          exampleJp: '納豆を食べてみました。',
          exampleEn: 'I tried eating natto (to see how it tastes).',
        },
        {
          title: '〜ようとする (Attempt)',
          explanation: 'Making an effort to do something (often before/without succeeding).',
          exampleJp: '駅へ走ろうとしました。',
          exampleEn: 'I tried to run to the station.',
        },
      ],
      pitchAccent: {
        word: '食べる',
        reading: 'た・べ・る',
        patternName: 'Nakadaka [2]',
        moraPattern: 'L · H · L',
        note: 'Low-HIGH-Low (た べ る)',
      },
    },
  },
];

const QUICK_PROMPTS = [
  'Explain Keigo お願いいたします',
  'Compare は vs が',
  'Break down 駅まで送っていただけませんか',
];

export function AISensei({ user }: AISenseiProps) {
  const [thread, setThread] = useState<ThreadEntry[]>(INITIAL_THREAD);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const askSensei = async (questionText: string) => {
    const q = questionText.trim();
    if (!q || loading) return;

    const history = thread
      .filter((m) => m.text || m.reply?.summary)
      .slice(-6)
      .map((m) => ({
        role: m.role,
        text: m.role === 'user' ? m.text ?? '' : m.reply?.summary ?? '',
      }));

    setThread((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: q }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/sensei', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: q,
          level: `JLPT ${user.level}`,
          history,
        }),
      });
      const data = (await res.json()) as SenseiReply & { error?: string };

      if (!res.ok || data.error) {
        setThread((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'sensei',
            error: data.error || 'Could not reach AI Sensei. Please try again.',
          },
        ]);
      } else {
        setThread((prev) => [
          ...prev,
          {
            id: `s-${Date.now()}`,
            role: 'sensei',
            reply: data,
          },
        ]);
      }
    } catch {
      setThread((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          role: 'sensei',
          error: 'Network error while contacting AI Sensei. Please try again.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void askSensei(input);
  };

  return (
    <div className="max-w-5xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      {/* AI Sensei Identity Banner */}
      <section className="bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 shrink-0 bg-golden-sand text-ink-black rounded-md flex items-center justify-center font-headline text-headline-md">
            先生
          </div>
          <div>
            <h1 className="font-headline text-headline-md text-pure-white text-balance">
              AI Sensei · 日本語チューター
            </h1>
            <p className="font-body text-body-sm text-washi-white">
              Grammar nuance, Keigo register, Kanji breakdown &amp; pitch-accent explanations.
            </p>
          </div>
        </div>
        <span className="px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm whitespace-nowrap">
          Context: JLPT {user.level}
        </span>
      </section>

      {/* Conversation Thread */}
      <section className="flex flex-col gap-4">
        {thread.map((entry) => {
          if (entry.role === 'user') {
            return (
              <div
                key={entry.id}
                className="self-end max-w-2xl bg-golden-sand text-ink-black border border-ink-black rounded-lg p-5 font-body text-body-md"
              >
                {entry.text}
              </div>
            );
          }

          if (entry.error) {
            return (
              <article
                key={entry.id}
                className="bg-light-error-container text-light-on-error-container border border-light-error rounded-lg p-5 font-body text-body-sm"
              >
                {entry.error}
              </article>
            );
          }

          const r = entry.reply!;
          return (
            <article
              key={entry.id}
              className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
                <span className="px-2.5 py-1 bg-deep-indigo text-pure-white rounded-sm font-label text-label-sm tracking-wide">
                  Sensei Breakdown
                </span>
                <span className="font-label text-label-sm text-light-on-surface-variant">
                  {r.badge}
                </span>
              </div>

              {r.summary && (
                <p className="font-body text-body-md text-ink-black">{r.summary}</p>
              )}

              {r.cards && r.cards.length > 0 && (
                <div
                  className={`grid grid-cols-1 ${
                    r.cards.length > 1 ? 'md:grid-cols-2' : ''
                  } gap-4`}
                >
                  {r.cards.map((card, i) => (
                    <div
                      key={`${card.title}-${i}`}
                      className={`p-4 border border-ink-black rounded-md ${
                        i % 2 === 0 ? 'bg-matcha-green/30' : 'bg-sky-blue/30'
                      }`}
                    >
                      <h2 className="font-title text-title-md text-ink-black mb-1">
                        {card.title}
                      </h2>
                      <p className="font-body text-body-sm text-ink-black mb-2">
                        {card.explanation}
                      </p>
                      <p className="font-jp text-title-md font-medium text-ink-black leading-relaxed">
                        {card.exampleJp}
                      </p>
                      <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
                        {card.exampleEn}
                      </p>
                    </div>
                  ))}
                </div>
              )}

              {r.pitchAccent && (
                <div className="p-4 bg-washi-white border border-ink-black rounded-md flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <span className="font-label text-label-sm text-light-primary tracking-wide">
                      Pitch Accent · アクセント
                    </span>
                    <p className="font-body text-body-md text-ink-black leading-relaxed mt-0.5">
                      <strong className="font-jp">
                        {r.pitchAccent.word} ({r.pitchAccent.reading})
                      </strong>{' '}
                      — {r.pitchAccent.patternName}: {r.pitchAccent.note}
                    </p>
                  </div>
                  <span className="px-2.5 py-1 bg-sakura-pink text-ink-black rounded-sm font-label text-label-sm tracking-wide tabular-nums whitespace-nowrap">
                    {r.pitchAccent.moraPattern}
                  </span>
                </div>
              )}
            </article>
          );
        })}

        {loading && (
          <div className="bg-pure-white border border-ink-black rounded-lg p-5 flex items-center gap-3 font-body text-body-md text-deep-indigo">
            <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
            <span>Sensei is preparing your breakdown...</span>
          </div>
        )}
      </section>

      {/* Prompt Bar */}
      <form
        onSubmit={handleSubmit}
        className="bg-pure-white border border-ink-black rounded-lg p-4 flex flex-col gap-3"
      >
        <div className="flex flex-wrap gap-2">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q}
              type="button"
              onClick={() => setInput(q)}
              className="px-2.5 py-1 bg-washi-white border border-ink-black rounded-sm font-label text-label-sm hover:bg-golden-sand transition-colors"
            >
              {q}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap sm:flex-nowrap gap-2">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask Sensei about grammar, Kanji, pitch accent, or paste a Japanese sentence..."
            className="flex-1 min-w-0 px-4 py-2 min-h-[44px] bg-washi-white border border-ink-black rounded-sm font-body text-body-md"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center justify-center gap-2 px-6 py-2 min-h-[44px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90 disabled:opacity-50 shrink-0"
          >
            <span>Ask Sensei</span>
            <Send className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </form>
    </div>
  );
}
