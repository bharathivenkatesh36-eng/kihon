import type { ReactNode } from 'react';
import type { RouteId } from '../types';

interface PublicLayoutProps {
  currentRoute: RouteId;
  onNavigate: (route: RouteId, hash?: string) => void;
  children: ReactNode;
}

export function PublicLayout({ currentRoute, onNavigate, children }: PublicLayoutProps) {
  const handleSectionLink = (sectionId: string) => {
    if (currentRoute !== 'home') {
      onNavigate('home', sectionId);
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      const el = document.getElementById(sectionId);
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="bg-washi-white text-ink-black font-body min-h-screen flex flex-col">
      {/* Public Site Header (Deep Indigo Editorial Bar) */}
      <header className="sticky top-0 z-30 bg-deep-indigo text-pure-white border-b border-ink-black">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[64px] flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 min-w-0 shrink-0 text-left"
          >
            <span
              className="w-7 h-7 shrink-0 bg-japanese-vermilion text-pure-white rounded-xs flex items-center justify-center font-headline text-sm font-bold leading-none"
              aria-hidden="true"
            >
              日
            </span>
            <span className="font-headline text-title-md text-pure-white tracking-[0.06em] whitespace-nowrap truncate">
              NIHONGO JOURNEY
            </span>
          </button>

          <nav aria-label="Primary" className="hidden md:flex items-center gap-8">
            <button
              type="button"
              onClick={() => onNavigate('paths')}
              className={`font-label text-label-lg whitespace-nowrap shrink-0 transition-colors duration-150 ${
                currentRoute === 'paths'
                  ? 'text-golden-sand'
                  : 'text-washi-white hover:text-golden-sand'
              }`}
            >
              Learning Paths
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('features')}
              className="font-label text-label-lg text-washi-white hover:text-golden-sand whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              Features
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('community')}
              className="font-label text-label-lg text-washi-white hover:text-golden-sand whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              Community
            </button>
            <button
              type="button"
              onClick={() => handleSectionLink('faq')}
              className="font-label text-label-lg text-washi-white hover:text-golden-sand whitespace-nowrap shrink-0 transition-colors duration-150"
            >
              About &amp; FAQ
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigate('auth', 'signin')}
              className="hidden sm:inline-flex items-center px-4 py-2 font-label text-label-lg text-pure-white hover:text-golden-sand transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => onNavigate('auth', 'register')}
              className="inline-flex items-center justify-center px-4 sm:px-6 py-2 min-h-[40px] bg-light-primary text-light-on-primary rounded-sm font-label text-label-lg hover:opacity-90 transition-opacity duration-150 whitespace-nowrap shrink-0"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>

      {/* Public Footer (Deep Indigo) */}
      <footer className="bg-deep-indigo text-pure-white border-t border-ink-black">
        {currentRoute === 'paths' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-wrap items-center justify-between gap-4">
            <span className="font-body text-body-sm text-washi-white">
              © Nihongo Journey — Your journey to understanding Japanese.
            </span>
            <div className="flex items-center gap-6">
              <button
                type="button"
                onClick={() => onNavigate('home')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand whitespace-nowrap"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand whitespace-nowrap"
              >
                Get Started
              </button>
            </div>
          </div>
        ) : (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="md:col-span-2 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span
                  className="w-6 h-6 bg-japanese-vermilion text-pure-white rounded-xs flex items-center justify-center font-headline text-xs font-bold leading-none"
                  aria-hidden="true"
                >
                  日
                </span>
                <span className="font-headline text-title-md text-pure-white tracking-[0.06em]">
                  NIHONGO JOURNEY
                </span>
              </div>
              <p className="font-body text-body-sm text-washi-white max-w-sm">
                Your journey to understanding Japanese. Crafted with contemporary Japanese editorial
                clarity.
              </p>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="font-label text-label-md text-golden-sand tracking-wide mb-1">
                Platform
              </span>
              <button
                type="button"
                onClick={() => onNavigate('paths')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand"
              >
                Learning Paths (N5–N1)
              </button>
              <button
                type="button"
                onClick={() => onNavigate('auth')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand"
              >
                Sign In / Register
              </button>
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand"
              >
                Workspace Preview
              </button>
            </div>
            <div className="flex flex-col items-start gap-1">
              <span className="font-label text-label-md text-sakura-pink tracking-wide mb-1">
                Administration
              </span>
              <button
                type="button"
                onClick={() => onNavigate('admin')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand"
              >
                Admin &amp; Curriculum Console
              </button>
              <button
                type="button"
                onClick={() => handleSectionLink('faq')}
                className="font-body text-body-sm text-washi-white hover:text-golden-sand"
              >
                FAQ &amp; Certificates
              </button>
            </div>
          </div>
        )}
      </footer>
    </div>
  );
}
