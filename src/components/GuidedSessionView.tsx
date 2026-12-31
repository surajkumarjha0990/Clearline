import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Clock, Volume2 } from 'lucide-react';
import { CURRICULUM_LESSONS } from '../data/lessons';
import { VOCABULARY_ITEMS } from '../data/vocabulary';
import { CONVERSATION_SCENARIOS } from '../data/scenarios';
import { useLearner } from '../context/LearnerContext';
import { buildDailyQuizQuestions, getTodayDateKey } from '../lib/dateUtils';
import { canSpeak, speakText } from '../lib/speech';
import { VocabDeck } from './VocabDeck';
import { ScenarioPlayer } from './ScenarioPlayer';
import { QuizRunner } from './QuizRunner';

interface GuidedSessionViewProps {
  onExit: () => void;
  onViewProgress: () => void;
}

const STEPS = [
  { id: 0, title: 'Grammar Focus', minutes: 4 },
  { id: 1, title: 'Vocabulary', minutes: 4 },
  { id: 2, title: 'Conversation', minutes: 4 },
  { id: 3, title: 'Daily Quiz', minutes: 5 },
] as const;

export function GuidedSessionView({ onExit, onViewProgress }: GuidedSessionViewProps) {
  const { profile, recordSession } = useLearner();
  const [step, setStep] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [summary, setSummary] = useState<{
    score: number;
    totalQuestions: number;
    grammarAccuracy: number;
    vocabAccuracy: number;
    conversationAccuracy: number;
    minutesLogged: number;
  } | null>(null);

  useEffect(() => {
    if (summary) return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [summary]);

  const grammarLesson = useMemo(() => {
    const match = CURRICULUM_LESSONS.find(
      (l) => l.skill === 'grammar' && l.level === profile.currentLevel
    );
    return match || CURRICULUM_LESSONS[0];
  }, [profile.currentLevel]);

  const vocabItems = useMemo(() => {
    const levelPool = VOCABULARY_ITEMS.filter((v) => v.level === profile.currentLevel);
    const filtered =
      profile.preferredTrack === 'all'
        ? levelPool
        : levelPool.filter((v) => v.context === profile.preferredTrack);
    return (filtered.length >= 4 ? filtered : levelPool).slice(0, 4);
  }, [profile.currentLevel, profile.preferredTrack]);

  const scenario = useMemo(() => {
    const matches = CONVERSATION_SCENARIOS.filter((s) => s.level === profile.currentLevel);
    const byTrack =
      profile.preferredTrack === 'all'
        ? matches[0]
        : matches.find((s) => s.context === profile.preferredTrack) || matches[0];
    return byTrack || CONVERSATION_SCENARIOS[0];
  }, [profile.currentLevel, profile.preferredTrack]);

  const quizQuestions = useMemo(
    () =>
      buildDailyQuizQuestions(
        getTodayDateKey(),
        profile.currentLevel,
        profile.preferredTrack,
        profile.dailyGoalMinutes >= 20 ? 8 : 6
      ),
    [profile.currentLevel, profile.preferredTrack, profile.dailyGoalMinutes]
  );

  const formattedClock = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(
    elapsedSeconds % 60
  ).padStart(2, '0')}`;

  const handleCompleteQuiz = async (res: {
    score: number;
    totalQuestions: number;
    grammarAccuracy: number;
    vocabAccuracy: number;
    conversationAccuracy: number;
  }) => {
    const minutesLogged = Math.max(
      Math.min(profile.dailyGoalMinutes, 20),
      Math.ceil(elapsedSeconds / 60)
    );
    setSummary({ ...res, minutesLogged });
    await recordSession({
      sessionType: 'daily_session',
      level: profile.currentLevel,
      context: profile.preferredTrack === 'all' ? 'mixed' : profile.preferredTrack,
      durationMinutes: minutesLogged,
      score: res.score,
      totalQuestions: res.totalQuestions,
      grammarAccuracy: res.grammarAccuracy,
      vocabAccuracy: res.vocabAccuracy,
      conversationAccuracy: res.conversationAccuracy,
    });
  };

  if (summary) {
    const pct = Math.round((summary.score / Math.max(1, summary.totalQuestions)) * 100);
    return (
      <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center">
        <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
          <Check className="w-4 h-4" /> Daily session complete
        </p>
        <h1 className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100">
          {summary.score} of {summary.totalQuestions} correct ({pct}%)
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          You completed {summary.minutesLogged} minutes of focused {profile.currentLevel} English practice today.
        </p>

        <div className="mt-8 grid grid-cols-3 gap-4 border-t border-b border-slate-200 dark:border-slate-800 py-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Grammar</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-medium text-slate-900 dark:text-slate-100">
              {summary.grammarAccuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Vocabulary</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-medium text-slate-900 dark:text-slate-100">
              {summary.vocabAccuracy}%
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Conversation</p>
            <p className="mt-1 font-mono tabular-nums text-xl font-medium text-slate-900 dark:text-slate-100">
              {summary.conversationAccuracy}%
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={onViewProgress}
            className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
          >
            View progress chart
          </button>
          <button
            type="button"
            onClick={onExit}
            className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
          >
            Return home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit session
        </button>

        <div className="flex items-center gap-4 text-sm text-slate-600 dark:text-slate-400 font-mono tabular-nums">
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            {formattedClock} / {profile.dailyGoalMinutes}:00
          </span>
        </div>
      </div>

      {/* Step selector */}
      <nav aria-label="Session steps" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {STEPS.map((s) => {
          const isCurrent = step === s.id;
          const isDone = step > s.id;
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => setStep(s.id)}
              className={`text-left px-4 py-3 rounded-xl border transition-colors ${
                isCurrent
                  ? 'border-blue-600 dark:border-blue-500 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100'
                  : isDone
                  ? 'border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 text-emerald-700 dark:text-emerald-400'
                  : 'border-slate-200 dark:border-slate-800 bg-transparent text-slate-500 dark:text-slate-400 hover:bg-white/60 dark:hover:bg-slate-900/40'
              }`}
            >
              <div className="flex items-center justify-between text-xs font-mono tabular-nums">
                <span>0{s.id + 1}</span>
                {isDone ? <Check className="w-3.5 h-3.5" /> : <span>{s.minutes} min</span>}
              </div>
              <p className="mt-1 text-sm font-medium whitespace-nowrap truncate">{s.title}</p>
            </button>
          );
        })}
      </nav>

      {step === 0 && grammarLesson.grammar && (
        <div className="space-y-5">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Step 1 · Grammar Focus · {profile.currentLevel.charAt(0).toUpperCase() + profile.currentLevel.slice(1)}
            </p>
            <h2 className="mt-2 font-display text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-slate-100">
              {grammarLesson.title}
            </h2>
            <p className="mt-4 font-mono text-sm sm:text-base text-blue-700 dark:text-blue-400">
              {grammarLesson.grammar.formula}
            </p>
            <p className="mt-3 text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
              {grammarLesson.grammar.explanation}
            </p>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-rose-700 dark:text-rose-400">Avoid</p>
                <p className="mt-1.5 text-sm sm:text-base text-slate-600 dark:text-slate-400 line-through decoration-rose-400/70">
                  “{grammarLesson.grammar.commonMistake}”
                </p>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Say instead</p>
                  <p className="mt-1.5 text-sm sm:text-base font-medium text-slate-900 dark:text-slate-100">
                    “{grammarLesson.grammar.betterVersion}”
                  </p>
                </div>
                {canSpeak() && (
                  <button
                    type="button"
                    onClick={() => speakText(grammarLesson.grammar!.betterVersion)}
                    className="p-2 rounded-lg text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 shrink-0"
                    aria-label="Listen to improved sentence"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            <div className="mt-6 grid grid-cols-1 md:grid-cols-2 gap-4 pt-6 border-t border-slate-100 dark:border-slate-800">
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">At work</p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  “{grammarLesson.grammar.examplePro}”
                </p>
              </div>
              <div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">With friends</p>
                <p className="mt-1 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                  “{grammarLesson.grammar.exampleSocial}”
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Continue to vocabulary
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Step 2 · Vocabulary Builder</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Four practical words to use today
            </h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Listen to the pronunciation, read the example aloud, and update your mastery state.
            </p>
          </div>
          <VocabDeck items={vocabItems} />
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(2)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Continue to conversation
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400">Step 3 · Conversation Drill</p>
            <h2 className="mt-1 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
              Read, listen, and draft one response
            </h2>
          </div>
          <ScenarioPlayer scenario={scenario} />
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-4 py-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
            >
              Back
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Start daily quiz ({quizQuestions.length} questions)
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <QuizRunner
          questions={quizQuestions}
          title="Daily wrap-up quiz"
          subtitle="A balanced mix of grammar, vocabulary, and real-world phrasing."
          completeLabel="Finish daily session"
          onComplete={(res) => void handleCompleteQuiz(res)}
        />
      )}
    </div>
  );
}
