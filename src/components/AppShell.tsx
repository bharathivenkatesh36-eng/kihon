import { type ReactNode, useMemo, useState } from 'react';
import {
  Bell,
  BookOpen,
  Bot,
  Brush,
  Flame,
  Globe,
  HelpCircle,
  LayoutDashboard,
  MessageSquare,
  Route,
  Search,
  Shield,
  User,
  X,
} from 'lucide-react';
import type { KanjiTab, RouteId, UserProfile } from '../types';
import { DESIGN_IMAGES, KANJI_DATA, VOCAB_DATA } from '../data/nihongoData';
import { SafeImage } from './SafeImage';

interface AppShellProps {
  currentRoute: RouteId;
  user: UserProfile;
  onNavigate: (route: RouteId, hash?: string) => void;
  onSelectKanjiFromSearch?: (char: string, tab?: KanjiTab) => void;
  children: ReactNode;
}

const NOTIFICATIONS = [
  { id: 'n1', title: '18 Kanji ready for spaced repetition', time: '10 min ago', route: 'quiz' as RouteId },
  { id: 'n2', title: 'N4 Izakaya Roleplay room starts in 15 min', time: '25 min ago', route: 'community' as RouteId },
  { id: 'n3', title: 'Your N5 Completion Certificate is ready', time: 'Today', route: 'settings' as RouteId },
];

export function AppShell({
  currentRoute,
  user,
  onNavigate,
  onSelectKanjiFromSearch,
  children,
}: AppShellProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [showNotifs, setShowNotifs] = useState(false);
  const [unreadCount, setUnreadCount] = useState(3);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    const kanjiMatches = KANJI_DATA.filter(
      (k) =>
        k.ch.includes(q) ||
        k.mean.toLowerCase().includes(q) ||
        k.on.toLowerCase().includes(q) ||
        k.kun.toLowerCase().includes(q) ||
        k.jlpt.toLowerCase().includes(q),
    )
      .slice(0, 4)
      .map((k) => ({
        id: `k-${k.ch}`,
        badge: k.jlpt,
        title: `${k.ch} — ${k.mean}`,
        sub: `${k.on} · ${k.kun}`,
        onSelect: () => {
          onSelectKanjiFromSearch?.(k.ch, 'kanji');
          onNavigate('kanji', 'kanji');
          setSearchQuery('');
          setSearchFocused(false);
        },
      }));

    const vocabMatches = VOCAB_DATA.filter(
      (v) =>
        v.word.includes(q) ||
        v.reading.includes(q) ||
        v.meaning.toLowerCase().includes(q),
    )
      .slice(0, 3)
      .map((v) => ({
        id: `v-${v.id}`,
        badge: v.level,
        title: `${v.word} (${v.reading})`,
        sub: v.meaning,
        onSelect: () => {
          onNavigate('studio', 'vocab');
          setSearchQuery('');
          setSearchFocused(false);
        },
      }));

    return [...kanjiMatches, ...vocabMatches];
  }, [searchQuery, onNavigate, onSelectKanjiFromSearch]);

  const navItemClass = (route: RouteId) =>
    `flex items-center gap-2 px-2 py-2 rounded-sm font-label text-label-md transition-colors duration-150 w-full text-left ${
      currentRoute === route
        ? 'bg-light-primary text-pure-white'
        : 'text-washi-white hover:bg-ink-black'
    }`;

  const displayName = user.name.split(' (')[0];

  return (
    <div className="bg-washi-white text-ink-black font-body min-h-screen flex">
      {/* Persistent Left Sidebar (Deep Indigo Authenticated Shell) */}
      <aside
        aria-label="Workspace Navigation"
        className="w-[240px] min-h-screen hidden lg:flex flex-col justify-between bg-deep-indigo text-pure-white border-r border-ink-black shrink-0 sticky top-0 h-screen overflow-y-auto"
      >
        <div className="flex flex-col gap-6 p-6">
          <button
            type="button"
            onClick={() => onNavigate('dashboard')}
            className="flex items-center gap-2 text-left"
          >
            <span
              className="w-7 h-7 bg-japanese-vermilion text-pure-white rounded-xs flex items-center justify-center font-headline text-sm font-bold leading-none shrink-0"
              aria-hidden="true"
            >
              日
            </span>
            <span className="font-headline text-title-md text-pure-white tracking-[0.06em]">
              NIHONGO
            </span>
            <span className="px-1.5 py-0.5 bg-golden-sand text-ink-black rounded-xs font-label text-label-sm leading-none tabular-nums">
              {user.level}
            </span>
          </button>

          <nav className="flex flex-col gap-6">
            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-golden-sand tracking-wide px-2 mb-0.5">
                Learn · 学習
              </span>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                aria-current={currentRoute === 'dashboard' ? 'page' : undefined}
                className={navItemClass('dashboard')}
              >
                <LayoutDashboard className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Dashboard</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('paths')}
                aria-current={currentRoute === 'paths' ? 'page' : undefined}
                className={navItemClass('paths')}
              >
                <Route className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Learning Paths</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('kanji')}
                aria-current={currentRoute === 'kanji' ? 'page' : undefined}
                className={navItemClass('kanji')}
              >
                <Brush className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Kana &amp; Kanji</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('studio')}
                aria-current={currentRoute === 'studio' ? 'page' : undefined}
                className={navItemClass('studio')}
              >
                <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Vocab, Grammar &amp; Lab</span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-sky-blue tracking-wide px-2 mb-0.5">
                Practice · 練習
              </span>
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                aria-current={currentRoute === 'quiz' ? 'page' : undefined}
                className={navItemClass('quiz')}
              >
                <HelpCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Quiz, Revision &amp; JLPT</span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-sakura-pink tracking-wide px-2 mb-0.5">
                Community · コミュニティ
              </span>
              <button
                type="button"
                onClick={() => onNavigate('community')}
                aria-current={currentRoute === 'community' ? 'page' : undefined}
                className={navItemClass('community')}
              >
                <MessageSquare className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Voice Rooms &amp; Partners</span>
              </button>
            </div>

            <div className="flex flex-col gap-1">
              <span className="font-label text-label-sm text-matcha-green tracking-wide px-2 mb-0.5">
                Personal · 個人
              </span>
              <button
                type="button"
                onClick={() => onNavigate('sensei')}
                aria-current={currentRoute === 'sensei' ? 'page' : undefined}
                className={navItemClass('sensei')}
              >
                <Bot className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>AI Sensei · 先生</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('settings')}
                aria-current={currentRoute === 'settings' ? 'page' : undefined}
                className={navItemClass('settings')}
              >
                <User className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Progress &amp; Settings</span>
              </button>
            </div>
          </nav>
        </div>

        <div className="p-6 border-t border-sky-blue/20 flex flex-col gap-1">
          <button
            type="button"
            onClick={() => onNavigate('admin')}
            className="flex items-center gap-2 px-2 py-1.5 rounded-sm text-washi-white hover:text-golden-sand font-label text-label-sm text-left"
          >
            <Shield className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Admin Console</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 px-2 py-1.5 rounded-sm text-washi-white hover:text-golden-sand font-label text-label-sm text-left"
          >
            <Globe className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Public Website</span>
          </button>
        </div>
      </aside>

      {/* Main Workspace Column */}
      <div className="flex-1 flex flex-col min-w-0 pb-20 lg:pb-0">
        {/* Top Bar */}
        <header className="h-[64px] bg-pure-white border-b border-ink-black px-4 sm:px-6 flex items-center justify-between gap-4 sticky top-0 z-20">
          <div className="relative flex items-center w-full max-w-md">
            <Search
              className="w-4 h-4 text-light-on-surface-variant absolute left-3 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 180)}
              placeholder="Search Kanji, 単語, romaji, or grammar..."
              aria-label="Search Kanji, vocabulary, romaji, or grammar"
              className="w-full pl-9 pr-4 py-1.5 min-h-[36px] bg-washi-white text-ink-black border border-ink-black rounded-sm font-body text-body-sm placeholder:text-light-on-surface-variant"
            />
            {searchFocused && searchQuery.trim().length > 0 && (
              <div className="absolute left-0 right-0 top-[calc(100%+4px)] bg-pure-white border border-ink-black rounded-md z-40 overflow-hidden shadow-lg">
                {searchResults.length === 0 ? (
                  <p className="p-3 font-body text-body-sm text-light-on-surface-variant">
                    No matching Kanji or vocabulary found for &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  <ul className="divide-y divide-hairline">
                    {searchResults.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onMouseDown={(e) => {
                            e.preventDefault();
                            item.onSelect();
                          }}
                          className="w-full px-3 py-2.5 flex items-center justify-between gap-3 text-left hover:bg-washi-white transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-title text-title-md text-ink-black truncate">
                              {item.title}
                            </p>
                            <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                              {item.sub}
                            </p>
                          </div>
                          <span className="px-2 py-0.5 bg-deep-indigo text-pure-white rounded-xs font-label text-label-sm shrink-0">
                            {item.badge}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3 sm:gap-4 shrink-0">
            <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 bg-golden-sand text-ink-black rounded-full font-label text-label-sm tabular-nums whitespace-nowrap">
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{user.streakDays} Days</span>
            </span>

            <div className="relative">
              <button
                type="button"
                onClick={() => setShowNotifs((v) => !v)}
                className="relative p-1.5 text-ink-black hover:text-light-primary transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" aria-hidden="true" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 bg-light-primary text-pure-white rounded-full font-label text-xs font-semibold leading-none flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {showNotifs && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-80 bg-pure-white border border-ink-black rounded-md shadow-lg z-40 overflow-hidden">
                  <div className="px-4 py-2.5 bg-washi-white border-b border-hairline flex items-center justify-between">
                    <span className="font-label text-label-md text-ink-black">Notifications</span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button
                          type="button"
                          onClick={() => setUnreadCount(0)}
                          className="font-label text-label-sm text-deep-indigo hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setShowNotifs(false)}
                        className="text-ink-black hover:text-light-primary"
                        aria-label="Close notifications"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                  <ul className="divide-y divide-hairline">
                    {NOTIFICATIONS.map((n) => (
                      <li key={n.id}>
                        <button
                          type="button"
                          onClick={() => {
                            setShowNotifs(false);
                            onNavigate(n.route);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-washi-white transition-colors"
                        >
                          <p className="font-body text-body-sm text-ink-black">{n.title}</p>
                          <p className="font-label text-label-sm text-light-on-surface-variant mt-0.5">
                            {n.time}
                          </p>
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="flex items-center gap-2 text-left shrink-0"
            >
              <SafeImage
                src={DESIGN_IMAGES.avatarAoi}
                alt={displayName}
                fallbackKanji="葵"
                className="w-8 h-8 rounded-full object-cover border border-ink-black"
              />
              <div className="hidden md:block">
                <p className="font-label text-label-md font-semibold text-ink-black leading-snug whitespace-nowrap">
                  {displayName}
                </p>
                <p className="font-body text-body-sm text-light-on-surface-variant leading-snug whitespace-nowrap">
                  JLPT {user.level} Track
                </p>
              </div>
            </button>
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>

      {/* Mobile Bottom Navigation Dock */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-deep-indigo text-pure-white border-t border-ink-black grid grid-cols-4 h-[60px]"
      >
        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          aria-current={currentRoute === 'dashboard' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 font-label text-label-sm leading-none ${
            currentRoute === 'dashboard' ? 'text-golden-sand' : 'text-washi-white'
          }`}
        >
          <LayoutDashboard className="w-5 h-5" aria-hidden="true" />
          <span>Home</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('kanji')}
          aria-current={currentRoute === 'kanji' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 font-label text-label-sm leading-none ${
            currentRoute === 'kanji' ? 'text-golden-sand' : 'text-washi-white'
          }`}
        >
          <Brush className="w-5 h-5" aria-hidden="true" />
          <span>Kanji</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('sensei')}
          aria-current={currentRoute === 'sensei' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 font-label text-label-sm leading-none ${
            currentRoute === 'sensei' ? 'text-golden-sand' : 'text-washi-white'
          }`}
        >
          <Bot className="w-5 h-5" aria-hidden="true" />
          <span>Sensei</span>
        </button>
        <button
          type="button"
          onClick={() => onNavigate('community')}
          aria-current={currentRoute === 'community' ? 'page' : undefined}
          className={`flex flex-col items-center justify-center gap-0.5 font-label text-label-sm leading-none ${
            currentRoute === 'community' ? 'text-golden-sand' : 'text-washi-white'
          }`}
        >
          <MessageSquare className="w-5 h-5" aria-hidden="true" />
          <span>Community</span>
        </button>
      </nav>
    </div>
  );
}
