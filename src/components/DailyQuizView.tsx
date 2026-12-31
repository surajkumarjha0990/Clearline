import { useMemo, useState } from 'react';
import { Check, RotateCcw } from 'lucide-react';
import { useLearner } from '../context/LearnerContext';
import { buildDailyQuizQuestions, getTodayDateKey } from '../lib/dateUtils';
import type { ProficiencyLevel, TrackFilter } from '../types';
import { QuizRunner } from './QuizRunner';

export function DailyQuizView({ onViewProgress }: { onViewProgress: () => void }) {
  const { profile, recordSession } = useLearner();
  const [selectedLevel, setSelectedLevel] = useState<ProficiencyLevel>(profile.currentLevel);
  const [selectedTrack, setSelectedTrack] = useState<TrackFilter>(profile.preferredTrack);
  const [attemptSeed, setAttemptSeed] = useState(0);
  const [started, setStarted] = useState(true);
  const [result, setResult] = useState<{
    score: number;
    totalQuestions: number;
    grammarAccuracy: number;
    vocabAccuracy: number;
    conversationAccuracy: number;
  } | null>(null);

  const todayKey = getTodayDateKey();
  const questions = useMemo(
    () =>
      buildDailyQuizQuestions(
        `${todayKey}_${attemptSeed}`,
        selectedLevel,
        selectedTrack,
        6
      ),
    [todayKey, attemptSeed, selectedLevel, selectedTrack]
  );

  const handleFinish = async (res: {
    score: number;
    totalQuestions: number;
    grammarAccuracy: number;
    vocabAccuracy: number;
    conversationAccuracy: number;
  }) => {
    setResult(res);
    setStarted(false);
    await recordSession({
      sessionType: 'daily_quiz',
      level: selectedLevel,
      context: selectedTrack === 'all' ? 'mixed' : selectedTrack,
      durationMinutes: 5,
      score: res.score,
      totalQuestions: res.totalQuestions,
      grammarAccuracy: res.grammarAccuracy,
      vocabAccuracy: res.vocabAccuracy,
      conversationAccuracy: res.conversationAccuracy,
    });
  };

  const handleRetake = () => {
    setResult(null);
    setAttemptSeed((s) => s + 1);
    setStarted(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100">
            Daily quiz
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Six balanced questions across grammar, vocabulary, and communication tone. Rotates fresh every day.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {(['basic', 'intermediate', 'advanced'] as const).map((lv) => (
              <button
                key={lv}
                type="button"
                onClick={() => {
                  setSelectedLevel(lv);
                  setResult(null);
                  setStarted(true);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedLevel === lv
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {lv.charAt(0).toUpperCase() + lv.slice(1)}
              </button>
            ))}
          </div>

          <div className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
            {(['all', 'professional', 'social'] as const).map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => {
                  setSelectedTrack(tr);
                  setResult(null);
                  setStarted(true);
                }}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  selectedTrack === tr
                    ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                }`}
              >
                {tr === 'all' ? 'Mixed' : tr.charAt(0).toUpperCase() + tr.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {started && !result && (
        <QuizRunner
          key={`${todayKey}_${attemptSeed}_${selectedLevel}_${selectedTrack}`}
          questions={questions}
          title={`${selectedLevel.charAt(0).toUpperCase() + selectedLevel.slice(1)} · ${
            selectedTrack === 'all'
              ? 'Professional & Social'
              : selectedTrack.charAt(0).toUpperCase() + selectedTrack.slice(1)
          }`}
          subtitle="Take your time and read each explanation before moving on."
          completeLabel="Finish & save quiz"
          onComplete={(res) => void handleFinish(res)}
        />
      )}

      {result && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 sm:p-10 text-center">
          <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <Check className="w-4 h-4" /> Score saved
          </p>
          <p className="mt-3 font-mono tabular-nums text-4xl font-medium text-slate-900 dark:text-slate-100">
            {result.score} / {result.totalQuestions}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {Math.round((result.score / Math.max(1, result.totalQuestions)) * 100)}% accuracy across grammar, vocabulary, and conversation.
          </p>

          <div className="mt-8 grid grid-cols-3 gap-4 max-w-md mx-auto border-t border-b border-slate-200 dark:border-slate-800 py-5">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Grammar</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-medium text-slate-900 dark:text-slate-100">
                {result.grammarAccuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Vocabulary</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-medium text-slate-900 dark:text-slate-100">
                {result.vocabAccuracy}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Conversation</p>
              <p className="mt-1 font-mono tabular-nums text-lg font-medium text-slate-900 dark:text-slate-100">
                {result.conversationAccuracy}%
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleRetake}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Try another set
            </button>
            <button
              type="button"
              onClick={onViewProgress}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
            >
              View progress
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
