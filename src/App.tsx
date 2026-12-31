import { useState } from 'react';
import { LogOut, Moon, Sun, User } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LearnerProvider, useLearner } from './context/LearnerContext';
import { TodayView } from './components/TodayView';
import { LessonsView } from './components/LessonsView';
import { DailyQuizView } from './components/DailyQuizView';
import { ProgressView } from './components/ProgressView';
import { GuidedSessionView } from './components/GuidedSessionView';
import type { NavView } from './types';

function Workspace() {
  const {
    theme,
    toggleTheme,
    user,
    profile,
    isSyncing,
    authError,
    saveNotice,
    signInWithGoogle,
    signOutAccount,
    clearAuthError,
  } = useLearner();

  const [view, setView] = useState<NavView>('today');
  const [inSession, setInSession] = useState(false);

  const navigate = (next: NavView) => {
    setInSession(false);
    setView(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: { id: NavView; label: string }[] = [
    { id: 'today', label: 'Today' },
    { id: 'lessons', label: 'Lessons' },
    { id: 'quiz', label: 'Daily Quiz' },
    { id: 'progress', label: 'Progress' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100 transition-colors duration-200">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-slate-50/95 dark:bg-slate-950/95 backdrop-blur-sm border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
          <a
            href="#today"
            onClick={(e) => {
              e.preventDefault();
              navigate('today');
            }}
            className="font-display text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Clearline
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium" aria-label="Main navigation">
            {navItems.map((item) => {
              const active = !inSession && view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 ${
                    active
                      ? 'border-blue-700 dark:border-blue-400 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => {
              if (inSession) {
                setInSession(false);
              } else {
                setInSession(true);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {inSession ? 'Exit Session' : 'Start Session'}
          </button>
        </div>
      </header>

      <main className="flex-1 w-full max-w-6xl mx-auto px-5 sm:px-8 py-6 sm:py-8">
        {/* Quiet workspace utility bar: mobile nav + theme toggle + account sync */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200/70 dark:border-slate-800/70">
          <nav className="flex md:hidden items-center gap-4 text-sm font-medium overflow-x-auto" aria-label="Mobile navigation">
            {navItems.map((item) => {
              const active = !inSession && view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 border-b-2 transition-colors ${
                    active
                      ? 'border-blue-700 dark:border-blue-400 text-slate-900 dark:text-slate-100'
                      : 'border-transparent text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <p className="hidden md:block text-xs text-slate-500 dark:text-slate-400">
            {saveNotice ||
              (user
                ? `Synced as ${profile.displayName}`
                : 'Practicing locally — sign in to sync across devices')}
          </p>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={() => void toggleTheme()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5" />
                  Light mode
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5" />
                  Dark mode
                </>
              )}
            </button>

            {user ? (
              <button
                type="button"
                onClick={() => void signOutAccount()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <LogOut className="w-3.5 h-3.5" />
                {isSyncing ? 'Syncing…' : 'Sign out'}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => void signInWithGoogle()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <User className="w-3.5 h-3.5" />
                Sign in to sync
              </button>
            )}
          </div>
        </div>

        {authError && (
          <div className="mb-6 flex items-center justify-between gap-4 px-4 py-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-sm text-rose-800 dark:text-rose-200">
            <span>{authError}</span>
            <button
              type="button"
              onClick={clearAuthError}
              className="text-xs font-medium underline whitespace-nowrap"
            >
              Dismiss
            </button>
          </div>
        )}

        {inSession ? (
          <GuidedSessionView
            onExit={() => setInSession(false)}
            onViewProgress={() => navigate('progress')}
          />
        ) : view === 'today' ? (
          <TodayView
            onStartSession={() => {
              setInSession(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            onOpenQuiz={() => navigate('quiz')}
            onOpenLessons={() => navigate('lessons')}
          />
        ) : view === 'lessons' ? (
          <LessonsView />
        ) : view === 'quiz' ? (
          <DailyQuizView onViewProgress={() => navigate('progress')} />
        ) : (
          <ProgressView
            onStartSession={() => {
              setInSession(true);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}
      </main>

      <footer className="mt-16 border-t border-slate-200 dark:border-slate-800 py-8">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
          <span>Clearline English · Built for steady 15–20 minute daily practice</span>
          <span>Grammar · Vocabulary · Professional & Social Communication</span>
        </div>
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <LearnerProvider>
        <Workspace />
      </LearnerProvider>
    </ErrorBoundary>
  );
}
