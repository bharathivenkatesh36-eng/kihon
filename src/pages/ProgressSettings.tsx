import { useState } from 'react';
import { Award, Download, X } from 'lucide-react';
import type { UserProfile } from '../types';
import { DESIGN_IMAGES } from '../data/nihongoData';
import { SafeImage } from '../components/SafeImage';

interface ProgressSettingsProps {
  user: UserProfile;
  onUpdateUser: (updates: Partial<UserProfile>) => void;
  onResetWorkspace: () => void;
  onSignOut: () => void;
}

export function ProgressSettings({
  user,
  onUpdateUser,
  onResetWorkspace,
  onSignOut,
}: ProgressSettingsProps) {
  const [showCertModal, setShowCertModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [exportNotice, setExportNotice] = useState(false);

  const hasN4Pack = user.offlinePacks.includes('n4-core');

  const toggleN4Pack = () => {
    const next = hasN4Pack
      ? user.offlinePacks.filter((p) => p !== 'n4-core')
      : [...user.offlinePacks, 'n4-core'];
    onUpdateUser({ offlinePacks: next });
  };

  const handleExportJson = () => {
    const payload = JSON.stringify(
      {
        exportedAt: new Date().toISOString(),
        profile: user,
      },
      null,
      2,
    );
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'nihongo-journey-study-data.json';
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice(true);
    setTimeout(() => setExportNotice(false), 3000);
  };

  return (
    <div className="max-w-6xl w-full mx-auto p-4 sm:p-6 lg:p-8 flex flex-col gap-8">
      {/* Profile & Platform Certificates */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-deep-indigo text-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-6">
          <div className="flex flex-wrap items-center gap-4">
            <SafeImage
              src={DESIGN_IMAGES.avatarAoi}
              alt={user.name}
              fallbackKanji="葵"
              className="w-16 h-16 rounded-full object-cover border-2 border-golden-sand shrink-0"
            />
            <div>
              <h1 className="font-headline text-headline-lg text-pure-white leading-tight text-balance">
                {user.name}
              </h1>
              <p className="font-body text-body-sm text-washi-white mt-1 tabular-nums">
                JLPT {user.level} Track · {user.streakDays}-Day Streak · {user.kanjiMastered} Kanji
                Mastered
              </p>
            </div>
          </div>

          <div className="p-4 bg-ink-black border border-golden-sand/40 rounded-md flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-label text-label-sm text-golden-sand tracking-wide">
                Platform Completion Certificate
              </span>
              <button
                type="button"
                onClick={() => setShowCertModal(true)}
                className="px-2.5 py-1 bg-matcha-green text-ink-black rounded-sm font-label text-label-sm hover:opacity-90"
              >
                JLPT N5 Earned · View
              </button>
            </div>
            <p className="font-body text-body-sm text-washi-white">
              Note: Nihongo Journey Completion Certificates recognize platform coursework and mock
              exam mastery; official JLPT certification is administered separately by JEES / Japan
              Foundation.
            </p>
          </div>
        </div>

        {/* Offline Downloads */}
        <div className="lg:col-span-5 bg-golden-sand text-ink-black border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <span className="font-label text-label-sm tracking-wide">
              Offline Study · オフライン学習
            </span>
            <h2 className="font-headline text-headline-md text-ink-black mt-1 mb-2">
              Downloadable Lesson Packs
            </h2>
            <p className="font-body text-body-sm text-ink-black">
              Save N4 Audio Dialogues and Kanji Decks for offline train study.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-pure-white border border-ink-black rounded-sm">
            <span className="font-label text-label-md tabular-nums">JLPT N4 Core Pack (42 MB)</span>
            <button
              type="button"
              onClick={toggleN4Pack}
              className={`px-2.5 py-1 rounded-sm font-label text-label-sm ${
                hasN4Pack
                  ? 'bg-matcha-green text-ink-black'
                  : 'bg-deep-indigo text-pure-white'
              }`}
            >
              {hasN4Pack ? 'Saved Offline' : 'Save Pack'}
            </button>
          </div>
        </div>
      </section>

      {/* Reminders & Data Privacy */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col gap-4">
          <h2 className="font-headline text-headline-md text-ink-black">
            Study Reminders &amp; Notifications
          </h2>
          <label className="flex items-center justify-between p-3 bg-washi-white border border-ink-black rounded-sm cursor-pointer">
            <span className="font-body text-body-md">Daily 08:00 AM Kanji &amp; SRS Reminder</span>
            <input
              type="checkbox"
              checked={user.dailyReminder}
              onChange={(e) => onUpdateUser({ dailyReminder: e.target.checked })}
              className="rounded-xs text-light-primary w-4 h-4 accent-light-primary"
            />
          </label>
          <label className="flex items-center justify-between p-3 bg-washi-white border border-ink-black rounded-sm cursor-pointer">
            <span className="font-body text-body-md">Voice Room &amp; Study Group Alerts</span>
            <input
              type="checkbox"
              checked={user.voiceRoomAlerts}
              onChange={(e) => onUpdateUser({ voiceRoomAlerts: e.target.checked })}
              className="rounded-xs text-light-primary w-4 h-4 accent-light-primary"
            />
          </label>
        </div>

        <div className="bg-pure-white border border-ink-black rounded-lg p-6 sm:p-8 flex flex-col justify-between gap-4">
          <div>
            <h2 className="font-headline text-headline-md text-ink-black mb-1">
              Data Export &amp; Account Control
            </h2>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              Download your personal vocabulary, kanji mastery history, and study logs anytime, or
              reset your local workspace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleExportJson}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-deep-indigo text-pure-white rounded-sm font-label text-label-md hover:opacity-90"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Export Study Data (JSON)</span>
            </button>
            <button
              type="button"
              onClick={() => setShowDeleteModal(true)}
              className="px-4 py-2 bg-pure-white border border-light-error text-light-error rounded-sm font-label text-label-md hover:bg-light-error-container"
            >
              Reset Workspace
            </button>
          </div>
          {exportNotice && (
            <p className="font-body text-body-sm text-light-success">
              Study data exported as nihongo-journey-study-data.json.
            </p>
          )}
        </div>
      </section>

      {/* Certificate Modal */}
      {showCertModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-lg bg-washi-white border-2 border-ink-black rounded-lg p-8 flex flex-col items-center text-center gap-4 relative">
            <button
              type="button"
              onClick={() => setShowCertModal(false)}
              aria-label="Close certificate"
              className="absolute top-4 right-4 text-ink-black hover:text-light-primary"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="w-12 h-12 bg-japanese-vermilion text-pure-white rounded-sm flex items-center justify-center">
              <Award className="w-6 h-6" aria-hidden="true" />
            </div>
            <span className="font-label text-label-sm text-deep-indigo tracking-wide">
              Platform Completion Certificate
            </span>
            <h3 className="font-headline text-headline-lg text-ink-black">
              JLPT N5 Foundations
            </h3>
            <p className="font-body text-body-md text-ink-black">
              Awarded to <strong>{user.name}</strong> for completing all N5 units, 103 core Kanji,
              and achieving 92% on the Nihongo Journey mock benchmark.
            </p>
            <div className="w-full pt-4 border-t border-hairline flex justify-between font-label text-label-sm text-light-on-surface-variant">
              <span>Nihongo Journey · 日本語の旅</span>
              <span>Not official JEES JLPT credential</span>
            </div>
          </div>
        </div>
      )}

      {/* Reset Confirmation Modal */}
      {showDeleteModal && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 bg-ink-black/60 flex items-center justify-center p-4"
        >
          <div className="w-full max-w-md bg-pure-white border border-ink-black rounded-lg p-6 flex flex-col gap-4">
            <h3 className="font-headline text-headline-md text-ink-black">
              Reset Local Workspace?
            </h3>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              This will restore default demo preferences and clear completed tasks saved in this
              browser.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-washi-white border border-ink-black rounded-sm font-label text-label-md"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowDeleteModal(false);
                  onResetWorkspace();
                }}
                className="px-4 py-2 bg-light-error text-pure-white rounded-sm font-label text-label-md"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        </div>
      )}
      <button
        type="button"
        onClick={onSignOut}
        className="self-start px-6 py-2.5 min-h-[44px] border border-ink-black rounded-sm font-label text-label-lg"
      >
        Sign Out
      </button>
    </div>
  );
}
