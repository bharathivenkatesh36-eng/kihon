import { type FormEvent, useState } from 'react';
import { Plus } from 'lucide-react';
import type { CurriculumUnit, JLPTLevel, ModerationItem, RouteId } from '../types';
import { INITIAL_CURRICULUM_UNITS, INITIAL_MODERATION_QUEUE } from '../data/nihongoData';

interface AdminConsoleProps {
  onNavigate: (route: RouteId) => void;
}

export function AdminConsole({ onNavigate }: AdminConsoleProps) {
  const [units, setUnits] = useState<CurriculumUnit[]>(INITIAL_CURRICULUM_UNITS);
  const [modQueue, setModQueue] = useState<ModerationItem[]>(INITIAL_MODERATION_QUEUE);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newLevel, setNewLevel] = useState<JLPTLevel>('N4');
  const [newKanji, setNewKanji] = useState(14);
  const [newVocab, setNewVocab] = useState(30);

  const pendingItems = modQueue.filter((m) => m.status === 'pending');
  const publishedCount = 140 + units.filter((u) => u.status === 'Published').length;

  const handleAddUnit = (e: FormEvent) => {
    e.preventDefault();
    const title = newTitle.trim();
    if (!title) return;
    setUnits((prev) => [
      {
        id: `u-${Date.now()}`,
        title: `JLPT ${newLevel} · ${title}`,
        level: newLevel,
        kanjiCount: newKanji,
        vocabCount: newVocab,
        mediaNote: 'Draft Lesson',
        status: 'In Review',
      },
      ...prev,
    ]);
    setNewTitle('');
    setShowAddForm(false);
  };

  const toggleUnitStatus = (id: string) => {
    setUnits((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Published' ? 'In Review' : 'Published' }
          : u,
      ),
    );
  };

  const updateModStatus = (id: string, status: 'approved' | 'dismissed') => {
    setModQueue((prev) => prev.map((m) => (m.id === id ? { ...m, status } : m)));
  };

  return (
    <div className="bg-washi-white text-ink-black font-body min-h-screen flex flex-col">
      {/* Admin Top Bar */}
      <header className="bg-ink-black text-pure-white border-b border-ink-black sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[64px] flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 min-w-0">
            <span
              className="w-7 h-7 shrink-0 bg-japanese-vermilion text-pure-white rounded-xs flex items-center justify-center font-headline text-sm font-bold leading-none"
              aria-hidden="true"
            >
              管
            </span>
            <span className="font-headline text-title-md text-pure-white tracking-[0.05em] truncate">
              NIHONGO JOURNEY · ADMIN CONSOLE
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('dashboard')}
              className="font-label text-label-md text-golden-sand hover:underline whitespace-nowrap"
            >
              Learner Workspace
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="hidden sm:inline font-label text-label-md text-washi-white hover:underline whitespace-nowrap"
            >
              Public Website
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
        {/* Top Metrics */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-deep-indigo text-pure-white border border-ink-black rounded-md p-6">
            <span className="font-label text-label-sm text-sky-blue tracking-wide">
              Active Learners (30D)
            </span>
            <p className="font-headline text-headline-lg text-pure-white tabular-nums mt-1">
              18,420
            </p>
          </div>
          <div className="bg-matcha-green text-ink-black border border-ink-black rounded-md p-6">
            <span className="font-label text-label-sm tracking-wide">Published Modules</span>
            <p className="font-headline text-headline-lg tabular-nums mt-1">{publishedCount}</p>
          </div>
          <div className="bg-golden-sand text-ink-black border border-ink-black rounded-md p-6">
            <span className="font-label text-label-sm tracking-wide">Live Voice Rooms</span>
            <p className="font-headline text-headline-lg tabular-nums mt-1">14</p>
          </div>
          <div className="bg-sakura-pink text-ink-black border border-ink-black rounded-md p-6">
            <span className="font-label text-label-sm tracking-wide">Moderation Queue</span>
            <p className="font-headline text-headline-lg tabular-nums mt-1 flex items-baseline gap-2">
              <span>{pendingItems.length}</span>
              <span className="font-body text-body-sm font-medium">pending</span>
            </p>
          </div>
        </section>

        {/* Curriculum Management & Moderation Queue */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-light-outline-variant">
              <h1 className="font-headline text-headline-md text-ink-black">
                Curriculum Manager · N5–N1
              </h1>
              <button
                type="button"
                onClick={() => setShowAddForm((v) => !v)}
                className="inline-flex items-center gap-1 px-4 py-1.5 bg-light-primary text-light-on-primary rounded-sm font-label text-label-sm hover:opacity-90"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Lesson Unit</span>
              </button>
            </div>

            {showAddForm && (
              <form
                onSubmit={handleAddUnit}
                className="p-4 bg-washi-white border border-ink-black rounded-md flex flex-col gap-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <select
                    value={newLevel}
                    onChange={(e) => setNewLevel(e.target.value as JLPTLevel)}
                    className="px-3 py-2 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm"
                  >
                    {(['N5', 'N4', 'N3', 'N2', 'N1'] as JLPTLevel[]).map((lvl) => (
                      <option key={lvl} value={lvl}>
                        JLPT {lvl}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Unit title (e.g. Unit 5: Weather & Seasons)"
                    className="sm:col-span-3 px-3 py-2 bg-pure-white border border-ink-black rounded-sm font-body text-body-sm"
                  />
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3 font-body text-body-sm">
                    <label className="flex items-center gap-1">
                      Kanji
                      <input
                        type="number"
                        min={1}
                        max={50}
                        value={newKanji}
                        onChange={(e) => setNewKanji(Number(e.target.value))}
                        className="w-16 px-2 py-1 bg-pure-white border border-ink-black rounded-sm tabular-nums"
                      />
                    </label>
                    <label className="flex items-center gap-1">
                      Vocab
                      <input
                        type="number"
                        min={1}
                        max={200}
                        value={newVocab}
                        onChange={(e) => setNewVocab(Number(e.target.value))}
                        className="w-16 px-2 py-1 bg-pure-white border border-ink-black rounded-sm tabular-nums"
                      />
                    </label>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAddForm(false)}
                      className="px-3 py-1.5 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 bg-deep-indigo text-pure-white rounded-sm font-label text-label-sm"
                    >
                      Save Unit
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="flex flex-col gap-2">
              {units.map((unit) => (
                <div
                  key={unit.id}
                  className="p-4 bg-washi-white border border-ink-black rounded-sm flex flex-wrap items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-title text-title-md text-ink-black">{unit.title}</p>
                    <p className="font-body text-body-sm text-light-on-surface-variant tabular-nums">
                      {unit.kanjiCount} Kanji · {unit.vocabCount} Vocab · {unit.mediaNote}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleUnitStatus(unit.id)}
                    title="Click to toggle publish status"
                    className={`px-2.5 py-1 rounded-sm font-label text-label-sm whitespace-nowrap ${
                      unit.status === 'Published'
                        ? 'bg-matcha-green text-ink-black'
                        : 'bg-golden-sand text-ink-black'
                    }`}
                  >
                    {unit.status}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4 self-start">
            <h2 className="font-headline text-headline-md text-ink-black pb-2 border-b border-light-outline-variant">
              Community Moderation Queue
            </h2>
            {pendingItems.length === 0 ? (
              <p className="p-4 bg-matcha-green/20 border border-ink-black rounded-sm font-body text-body-sm text-ink-black">
                All moderation items have been reviewed.
              </p>
            ) : (
              pendingItems.map((item) => (
                <div
                  key={item.id}
                  className="p-4 bg-sakura-pink/30 border border-ink-black rounded-sm flex flex-col gap-2"
                >
                  <p className="font-title text-title-md text-ink-black">{item.title}</p>
                  <p className="font-body text-body-sm text-ink-black">{item.description}</p>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => updateModStatus(item.id, 'approved')}
                      className="px-4 py-1.5 bg-matcha-green border border-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
                    >
                      Approve Host
                    </button>
                    <button
                      type="button"
                      onClick={() => updateModStatus(item.id, 'dismissed')}
                      className="px-4 py-1.5 bg-pure-white border border-ink-black rounded-sm font-label text-label-sm hover:bg-washi-white"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
