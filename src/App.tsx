import { useCallback, useEffect, useState } from 'react';
import type { JLPTLevel, KanjiTab, RouteId, UserProfile } from './types';
import { DEFAULT_USER_PROFILE } from './data/nihongoData';
import { authApi, toUserProfile, type AuthUser } from './lib/authApi';
import { PublicLayout } from './components/PublicLayout';
import { AppShell } from './components/AppShell';
import { PublicHome } from './pages/PublicHome';
import { LearningPaths } from './pages/LearningPaths';
import { AuthOnboarding } from './pages/AuthOnboarding';
import { AppDashboard } from './pages/AppDashboard';
import { KanaKanjiStudio } from './pages/KanaKanjiStudio';
import { type StudioMod, VocabGrammarStudio } from './pages/VocabGrammarStudio';
import { QuizArena } from './pages/QuizArena';
import { CommunityHub } from './pages/CommunityHub';
import { AISensei } from './pages/AISensei';
import { ProgressSettings } from './pages/ProgressSettings';
import { AdminConsole } from './pages/AdminConsole';

const STORAGE_USER_KEY = 'nihongo_journey_user_v1';
const STORAGE_TASKS_KEY = 'nihongo_journey_tasks_v1';

const PROTECTED: RouteId[] = ['dashboard', 'kanji', 'studio', 'quiz', 'community', 'sensei', 'settings', 'admin'];

const VALID_ROUTES: RouteId[] = [
  'home',
  'paths',
  'auth',
  'dashboard',
  'kanji',
  'studio',
  'quiz',
  'community',
  'sensei',
  'settings',
  'admin',
];

function parseHashRoute(): { route: RouteId; sub?: string } {
  if (typeof window === 'undefined') return { route: 'home' };
  const raw = window.location.hash.replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'home' };
  const [r, sub] = raw.split('/');
  if (VALID_ROUTES.includes(r as RouteId)) {
    return { route: r as RouteId, sub };
  }
  return { route: 'home' };
}

function loadUserProfile(): UserProfile {
  try {
    const raw = window.localStorage.getItem(STORAGE_USER_KEY);
    if (raw) return { ...DEFAULT_USER_PROFILE, ...JSON.parse(raw) };
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_USER_PROFILE;
}

function loadCompletedTasks(): string[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_TASKS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Ignore storage read errors
  }
  return [];
}

export default function App() {
  const initial = parseHashRoute();
  const [route, setRoute] = useState<RouteId>(initial.route);
  const [authTab, setAuthTab] = useState<'register' | 'signin' | 'placement'>(
    initial.route === 'auth' &&
      (initial.sub === 'signin' || initial.sub === 'placement' || initial.sub === 'register')
      ? initial.sub
      : 'register',
  );
  const [kanjiTab, setKanjiTab] = useState<KanjiTab>(
    initial.route === 'kanji' &&
      (initial.sub === 'kana' || initial.sub === 'ime' || initial.sub === 'kanji')
      ? initial.sub
      : 'kanji',
  );
  const [selectedKanjiChar, setSelectedKanjiChar] = useState<string>('旅');
  const [studioMod, setStudioMod] = useState<StudioMod>(
    initial.route === 'studio' &&
      (initial.sub === 'vocab' ||
        initial.sub === 'grammar' ||
        initial.sub === 'listening' ||
        initial.sub === 'reading')
      ? initial.sub
      : 'vocab',
  );

  const [user, setUser] = useState<UserProfile>(() => loadUserProfile());
  const [completedTasks, setCompletedTasks] = useState<string[]>(() => loadCompletedTasks());

  const [account, setAccount] = useState<AuthUser | null>(null);
  const [sessionReady, setSessionReady] = useState(false);
  const insideApp = account !== null;

  // Server data wins; local-only demo stats are kept only for the same account.
  const signIn = useCallback((next: AuthUser) => {
    setAccount(next);
    setUser((prev) => ({
      ...(prev.email === next.email ? prev : DEFAULT_USER_PROFILE),
      ...toUserProfile(next),
    }));
  }, []);

  useEffect(() => {
    authApi.me().then((r) => signIn(r.user)).catch(() => {}).finally(() => setSessionReady(true));
  }, [signIn]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_USER_KEY, JSON.stringify(user));
    } catch {
      // Ignore storage write errors
    }
  }, [user]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_TASKS_KEY, JSON.stringify(completedTasks));
    } catch {
      // Ignore storage write errors
    }
  }, [completedTasks]);

  useEffect(() => {
    const onHashChange = () => {
      const parsed = parseHashRoute();
      setRoute(parsed.route);
      if (parsed.route === 'kanji' && (parsed.sub === 'kana' || parsed.sub === 'ime' || parsed.sub === 'kanji')) {
        setKanjiTab(parsed.sub);
      }
      if (
        parsed.route === 'studio' &&
        (parsed.sub === 'vocab' ||
          parsed.sub === 'grammar' ||
          parsed.sub === 'listening' ||
          parsed.sub === 'reading')
      ) {
        setStudioMod(parsed.sub);
      }
      if (
        parsed.route === 'auth' &&
        (parsed.sub === 'signin' || parsed.sub === 'placement' || parsed.sub === 'register')
      ) {
        setAuthTab(parsed.sub);
      }
    };
    window.addEventListener('hashchange', onHashChange);
    window.addEventListener('popstate', onHashChange);
    return () => {
      window.removeEventListener('hashchange', onHashChange);
      window.removeEventListener('popstate', onHashChange);
    };
  }, []);

  const navigate = useCallback((nextRoute: RouteId, sub?: string) => {
    setRoute(nextRoute);

    if (nextRoute === 'auth') {
      setAuthTab(sub === 'signin' || sub === 'placement' ? sub : 'register');
    } else if (nextRoute === 'kanji' && (sub === 'kana' || sub === 'ime' || sub === 'kanji')) {
      setKanjiTab(sub);
    } else if (
      nextRoute === 'studio' &&
      (sub === 'vocab' || sub === 'grammar' || sub === 'listening' || sub === 'reading')
    ) {
      setStudioMod(sub);
    }

    const nextHash =
      nextRoute === 'home' ? '' : sub && !['features', 'community', 'faq'].includes(sub) ? `#/${nextRoute}/${sub}` : `#/${nextRoute}`;
    if (window.location.hash !== nextHash) {
      window.history.pushState(null, '', nextHash || window.location.pathname);
    }
    if (!sub || !['features', 'community', 'faq'].includes(sub)) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      const data = event.data;
      if (!data || typeof data !== 'object' || data.type !== 'nihongo-nav') return;
      const nextRoute = data.route;
      if (typeof nextRoute !== 'string' || !VALID_ROUTES.includes(nextRoute as RouteId)) return;
      const sub = typeof data.sub === 'string' ? data.sub : undefined;
      navigate(nextRoute as RouteId, sub);
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [navigate]);

  const updateUser = useCallback((updates: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...updates }));
  }, []);

  const signOut = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      window.alert('Could not sign out. Please try again.');
      return;
    }
    setAccount(null);
    setUser(DEFAULT_USER_PROFILE);
    setCompletedTasks([]);
    navigate('home');
  }, [navigate]);

  const gainXp = useCallback((amount: number) => {
    setUser((prev) => ({ ...prev, xp: prev.xp + amount }));
  }, []);

  const toggleTask = useCallback((taskId: string) => {
    setCompletedTasks((prev) =>
      prev.includes(taskId) ? prev.filter((id) => id !== taskId) : [...prev, taskId],
    );
  }, []);

  const handleStartPath = useCallback(
    async (level: JLPTLevel) => {
      if (insideApp) {
        signIn((await authApi.startPath(level)).user);
        navigate('dashboard');
      } else {
        updateUser({ level });
        navigate('auth', 'register');
      }
    },
    [insideApp, navigate, signIn, updateUser],
  );

  const handleOpenKanjiTab = useCallback(
    (tab: KanjiTab) => {
      setKanjiTab(tab);
      navigate('kanji', tab);
    },
    [navigate],
  );

  const handleSelectKanjiFromSearch = useCallback((ch: string, tab: KanjiTab = 'kanji') => {
    setSelectedKanjiChar(ch);
    setKanjiTab(tab);
  }, []);

  const handleSaveOfflinePack = useCallback((packId: string) => {
    setUser((prev) =>
      prev.offlinePacks.includes(packId)
        ? prev
        : { ...prev, offlinePacks: [...prev.offlinePacks, packId] },
    );
  }, []);

  const handleResetWorkspace = useCallback(() => {
    setUser(DEFAULT_USER_PROFILE);
    setCompletedTasks([]);
    try {
      window.localStorage.removeItem(STORAGE_USER_KEY);
      window.localStorage.removeItem(STORAGE_TASKS_KEY);
    } catch {
      // Ignore storage errors
    }
  }, []);

  if (route !== 'home' && !sessionReady) {
    return <p role="status" className="p-8 font-body">Loading…</p>;
  }

  const needsSignIn = PROTECTED.includes(route) && !account;

  if (route === 'auth' || needsSignIn) {
    return (
      <AuthOnboarding
        initialTab={needsSignIn ? 'signin' : authTab}
        user={user}
        onSaveProfile={updateUser}
        onAuthenticated={signIn}
        signedIn={insideApp}
        onNavigate={navigate}
      />
    );
  }

  if (route === 'admin' && account?.role === 'ADMIN') {
    return <AdminConsole onNavigate={navigate} />;
  }

  if (route === 'home') {
    return <PublicHome />;
  }

  if (route === 'paths' && !insideApp) {
    return (
      <PublicLayout currentRoute={route} onNavigate={navigate}>
        <LearningPaths
          initialLevel="N5"
          insideApp={false}
          onStartPath={handleStartPath}
          onNavigate={navigate}
        />
      </PublicLayout>
    );
  }

  return (
    <AppShell
      currentRoute={route}
      user={user}
      onNavigate={navigate}
      onSelectKanjiFromSearch={handleSelectKanjiFromSearch}
    >
      {route === 'admin' && <p className="p-8 font-body">Admin access is required.</p>}
      {route === 'dashboard' && (
        <AppDashboard
          user={user}
          completedTasks={completedTasks}
          onToggleTask={toggleTask}
          onNavigate={navigate}
          onOpenKanjiTab={handleOpenKanjiTab}
        />
      )}
      {route === 'paths' && (
        <LearningPaths
          initialLevel={user.level}
          insideApp={true}
          onStartPath={handleStartPath}
          onNavigate={navigate}
        />
      )}
      {route === 'kanji' && (
        <KanaKanjiStudio
          initialTab={kanjiTab}
          initialKanjiChar={selectedKanjiChar}
          onSaveOfflinePack={handleSaveOfflinePack}
        />
      )}
      {route === 'studio' && <VocabGrammarStudio initialMod={studioMod} />}
      {route === 'quiz' && <QuizArena onOpenKanjiTab={handleOpenKanjiTab} onGainXp={gainXp} />}
      {route === 'community' && <CommunityHub user={user} onNavigate={navigate} />}
      {route === 'sensei' && <AISensei user={user} />}
      {route === 'settings' && (
        <ProgressSettings
          user={user}
          onUpdateUser={(updates) => {
            updateUser(updates);
            const { dailyReminder, voiceRoomAlerts } = updates;
            if (dailyReminder !== undefined || voiceRoomAlerts !== undefined) {
              authApi.updateProfile({ dailyReminder, voiceRoomAlerts }).catch(() => {
                window.alert('Could not save that setting.');
              });
            }
          }}
          onSignOut={signOut}
          onResetWorkspace={handleResetWorkspace}
        />
      )}
    </AppShell>
  );
}
