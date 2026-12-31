import { useState } from 'react';
import { ArrowRight, BookOpen, MessageSquare } from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { CURRICULUM_LESSONS } from '../data/lessons';
import type { ProficiencyLevel, TrackFilter } from '../types';

const HERO_IMG = '/src/assets/images/hero_daily_practice_1798698132602.jpg';
const PRO_IMG = '/src/assets/images/track_professional_1798698131030.jpg';
const SOCIAL_IMG = '/src/assets/images/track_social_1798698133038.jpg';

interface TodayViewProps {
  onStartSession: () => void;
  onOpenQuiz: () => void;
  onOpenLessons: () => void;
}

export function TodayView({ onStartSession, onOpenQuiz, onOpenLessons }: TodayViewProps) {
  const { profile, lessonProgress, todayMinutes, todayCompleted, updatePreferences } = useLearner();
  const [heroError, setHeroError] = useState(false);
  const [proError, setProError] = useState(false);
  const [socialError, setSocialError] = useState(false);

  const completedCount = Object.values(lessonProgress).filter(
    (l) => l.status === 'completed'
  ).length;
  const accuracy =
    profile.totalQuestions > 0
      ? Math.round((profile.correctAnswers / profile.totalQuestions) * 100)
      : null;

  const chooseTrackAndStart = async (track: TrackFilter) => {
    await updatePreferences({ preferredTrack: track });
    onStartSession();
  };

  return (
    <div className="space-y-12">
      {/* Split Hero — Balanced heights via items-stretch */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-between py-2">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {profile.dailyGoalMinutes}-minute daily English practice
            </p>
            <h1 className="mt-3 font-display text-4xl sm:text-5xl font-semibold text-slate-900 dark:text-slate-100 leading-[1.12] tracking-tight text-balance max-w-xl">
              Clearer English for work and everyday life.
            </h1>
            <p className="mt-4 text-base text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
              Build steady grammar, sharper vocabulary, and natural conversation habits—from basics to advanced—in one focused daily session.
            </p>

            {/* Quick preference controls */}
            <div className="mt-6 flex flex-wrap items-center gap-4">
              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">Level</p>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {(['basic', 'intermediate', 'advanced'] as ProficiencyLevel[]).map((lv) => (
                    <button
                      key={lv}
                      type="button"
                      onClick={() => void updatePreferences({ currentLevel: lv })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                        profile.currentLevel === lv
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {lv.charAt(0).toUpperCase() + lv.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mb-1.5">Daily time</p>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                  {[15, 20].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => void updatePreferences({ dailyGoalMinutes: mins })}
                      className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors tabular-nums whitespace-nowrap ${
                        profile.dailyGoalMinutes === mins
                          ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      {mins} min
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={onStartSession}
              className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              {todayCompleted ? 'Practice another session' : 'Start today’s session'}
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onOpenQuiz}
              className="text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 underline underline-offset-4 decoration-slate-300 dark:decoration-slate-700 transition-colors whitespace-nowrap"
            >
              Jump to daily quiz
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="h-64 sm:h-72 lg:h-full w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900">
            {heroError ? (
              <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-900 dark:to-slate-800">
                <BookOpen className="w-8 h-8 text-slate-400 mb-2" />
                <p className="font-display text-lg text-slate-700 dark:text-slate-300">
                  Daily calm practice
                </p>
              </div>
            ) : (
              <img
                src={HERO_IMG}
                alt="Quiet sunlit wooden desk with open linen notebook and pen"
                referrerPolicy="no-referrer"
                onError={() => setHeroError(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
        </div>
      </section>

      {/* Full-width 4-column summary strip */}
      <section
        aria-label="Learning summary"
        className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800"
      >
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Today’s goal</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {todayMinutes}/{profile.dailyGoalMinutes} min
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Daily streak</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {profile.streakDays} {profile.streakDays === 1 ? 'day' : 'days'}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Quiz accuracy</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {accuracy !== null ? `${accuracy}%` : '—'}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Lessons done</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {completedCount}/{CURRICULUM_LESSONS.length}
          </p>
        </div>
      </section>

      {/* Today's 4-part rhythm */}
      <section className="space-y-4">
        <div className="flex items-end justify-between gap-4">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
            How your {profile.dailyGoalMinutes} minutes fit together
          </h2>
          <button
            type="button"
            onClick={onOpenLessons}
            className="text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap"
          >
            Browse all lessons
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-t border-b border-slate-200 dark:border-slate-800 divide-y sm:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
          {[
            { num: '01', time: '4 min', title: 'Grammar pattern', desc: 'One focused rule with common mistakes contrasted side by side.' },
            { num: '02', time: '4 min', title: 'Vocabulary', desc: 'Four precise words with pronunciation audio and real sentences.' },
            { num: '03', time: '4 min', title: 'Dialogue practice', desc: 'A realistic work or social conversation with a reply prompt.' },
            {
              num: '04',
              time: profile.dailyGoalMinutes >= 20 ? '8 min' : '5 min',
              title: 'Daily quiz',
              desc: 'Short mixed check to lock in accuracy and extend your streak.',
            },
          ].map((block) => (
            <div key={block.num} className="py-6 lg:px-6 first:lg:pl-0 last:lg:pr-0">
              <p className="font-mono tabular-nums text-xs text-slate-500 dark:text-slate-400">
                {block.num} · {block.time}
              </p>
              <h3 className="mt-2 font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                {block.title}
              </h3>
              <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                {block.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Two communication contexts */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            {proError ? (
              <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                <MessageSquare className="w-8 h-8 text-slate-400" />
              </div>
            ) : (
              <img
                src={PRO_IMG}
                alt="Two colleagues speaking attentively across a conference table"
                referrerPolicy="no-referrer"
                onError={() => setProError(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Professional communication</p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Meetings, updates & diplomatic pushback
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Practice clear standup updates, clarifying questions, concise writing, and navigating scope conversations calmly.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => void chooseTrackAndStart('professional')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap"
              >
                Focus on professional English
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>

        <article className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden flex flex-col">
          <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
            {socialError ? (
              <div className="w-full h-full flex items-center justify-center bg-slate-100 dark:bg-slate-800">
                <MessageSquare className="w-8 h-8 text-slate-400" />
              </div>
            ) : (
              <img
                src={SOCIAL_IMG}
                alt="Two friends smiling and conversing warmly at a sunlit cafe table"
                referrerPolicy="no-referrer"
                onError={() => setSocialError(true)}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div className="p-6 flex-1 flex flex-col justify-between gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Social communication</p>
              <h3 className="mt-1.5 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
                Small talk, stories & natural warmth
              </h3>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Feel relaxed meeting new people, keeping dinner conversations flowing, and departing smoothly with genuine rapport.
              </p>
            </div>
            <div>
              <button
                type="button"
                onClick={() => void chooseTrackAndStart('social')}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-700 dark:text-blue-400 hover:underline underline-offset-4 whitespace-nowrap"
              >
                Focus on social English
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </article>
      </section>
    </div>
  );
}
