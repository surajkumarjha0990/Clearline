import { useState } from 'react';
import { ArrowLeft, Check, Volume2 } from 'lucide-react';
import type { CurriculumLesson } from '../types';
import { VOCABULARY_ITEMS } from '../data/vocabulary';
import { CONVERSATION_SCENARIOS } from '../data/scenarios';
import { QUIZ_QUESTIONS } from '../data/questions';
import { useLearner } from '../context/LearnerContext';
import { canSpeak, speakText } from '../lib/speech';
import { VocabDeck } from './VocabDeck';
import { ScenarioPlayer } from './ScenarioPlayer';
import { QuizRunner } from './QuizRunner';

interface LessonDetailProps {
  lesson: CurriculumLesson;
  onBack: () => void;
}

export function LessonDetail({ lesson, onBack }: LessonDetailProps) {
  const { lessonProgress, recordLessonProgress, recordSession } = useLearner();
  const [stage, setStage] = useState<'learn' | 'check' | 'done'>('learn');
  const [lastScore, setLastScore] = useState<{ score: number; total: number } | null>(null);

  const checkQuestions = QUIZ_QUESTIONS.filter((q) => lesson.checkQuestionIds.includes(q.id));
  const vocabItems = lesson.vocabIds
    ? VOCABULARY_ITEMS.filter((v) => lesson.vocabIds!.includes(v.id))
    : [];
  const scenario = lesson.scenarioId
    ? CONVERSATION_SCENARIOS.find((s) => s.id === lesson.scenarioId)
    : undefined;

  const existing = lessonProgress[lesson.id];

  const handleComplete = async (res: {
    score: number;
    totalQuestions: number;
    grammarAccuracy: number;
    vocabAccuracy: number;
    conversationAccuracy: number;
  }) => {
    const pct = Math.round((res.score / Math.max(1, res.totalQuestions)) * 100);
    setLastScore({ score: res.score, total: res.totalQuestions });
    setStage('done');
    await recordLessonProgress(
      lesson.id,
      { skill: lesson.skill, level: lesson.level, context: lesson.context },
      pct
    );
    await recordSession({
      sessionType:
        lesson.skill === 'grammar'
          ? 'grammar_drill'
          : lesson.skill === 'vocabulary'
          ? 'vocab_review'
          : 'conversation',
      level: lesson.level,
      context: lesson.context === 'both' ? 'mixed' : lesson.context,
      durationMinutes: lesson.minutes,
      score: res.score,
      totalQuestions: res.totalQuestions,
      grammarAccuracy: res.grammarAccuracy,
      vocabAccuracy: res.vocabAccuracy,
      conversationAccuracy: res.conversationAccuracy,
    });
  };

  return (
    <div className="space-y-6">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to lessons
      </button>

      <header className="pb-6 border-b border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Lesson {String(lesson.order).padStart(2, '0')} ·{' '}
            {lesson.level.charAt(0).toUpperCase() + lesson.level.slice(1)} ·{' '}
            {lesson.skill.charAt(0).toUpperCase() + lesson.skill.slice(1)} · {lesson.minutes} min
          </p>
          <h1 className="mt-2 font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 text-balance">
            {lesson.title}
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            {lesson.summary}
          </p>
        </div>
        {existing?.status === 'completed' && (
          <div className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0 tabular-nums">
            <Check className="w-4 h-4" />
            Completed · Best {existing.bestScore}%
          </div>
        )}
      </header>

      {stage === 'learn' && (
        <div className="space-y-6">
          {lesson.grammar && (
            <div className="space-y-5">
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Core pattern</p>
                <p className="mt-2 font-mono text-sm sm:text-base text-blue-700 dark:text-blue-400">
                  {lesson.grammar.formula}
                </p>
                <p className="mt-4 text-base text-slate-700 dark:text-slate-300 leading-relaxed max-w-2xl">
                  {lesson.grammar.explanation}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
                  <p className="text-xs font-medium text-rose-700 dark:text-rose-400">Common mistake</p>
                  <p className="mt-2 text-base text-slate-700 dark:text-slate-300 line-through decoration-rose-400/70">
                    “{lesson.grammar.commonMistake}”
                  </p>
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-emerald-700 dark:text-emerald-400">Natural phrasing</p>
                    <p className="mt-2 text-base text-slate-900 dark:text-slate-100 font-medium">
                      “{lesson.grammar.betterVersion}”
                    </p>
                  </div>
                  {canSpeak() && (
                    <button
                      type="button"
                      onClick={() => speakText(lesson.grammar!.betterVersion)}
                      className="p-2 rounded-lg text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 shrink-0"
                      aria-label="Listen to natural phrasing"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Professional example</p>
                    <p className="mt-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      “{lesson.grammar.examplePro}”
                    </p>
                  </div>
                  {canSpeak() && (
                    <button
                      type="button"
                      onClick={() => speakText(lesson.grammar!.examplePro)}
                      className="p-2 rounded-lg text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 shrink-0"
                      aria-label="Listen to professional example"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
                <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Social example</p>
                    <p className="mt-2 text-sm text-slate-800 dark:text-slate-200 leading-relaxed">
                      “{lesson.grammar.exampleSocial}”
                    </p>
                  </div>
                  {canSpeak() && (
                    <button
                      type="button"
                      onClick={() => speakText(lesson.grammar!.exampleSocial)}
                      className="p-2 rounded-lg text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 shrink-0"
                      aria-label="Listen to social example"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {vocabItems.length > 0 && <VocabDeck items={vocabItems} />}

          {scenario && <ScenarioPlayer scenario={scenario} />}

          <div className="flex justify-end pt-2">
            <button
              type="button"
              onClick={() => setStage('check')}
              className="px-6 py-3 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap"
            >
              Take lesson check ({checkQuestions.length} questions)
            </button>
          </div>
        </div>
      )}

      {stage === 'check' && (
        <QuizRunner
          questions={checkQuestions}
          title="Quick comprehension check"
          subtitle="Apply what you just practiced to mark this lesson complete."
          completeLabel="Complete lesson"
          onComplete={(res) => void handleComplete(res)}
        />
      )}

      {stage === 'done' && lastScore && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 text-center">
          <p className="text-sm font-medium text-emerald-700 dark:text-emerald-400">Lesson complete</p>
          <p className="mt-2 font-mono tabular-nums text-4xl font-medium text-slate-900 dark:text-slate-100">
            {lastScore.score} / {lastScore.total}
          </p>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Great consistency. Your score and practice minutes have been recorded.
          </p>
          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => setStage('learn')}
              className="px-5 py-2.5 text-sm font-medium text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors"
            >
              Review lesson
            </button>
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
            >
              Back to curriculum
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
