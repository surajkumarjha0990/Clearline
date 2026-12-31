import { useState } from 'react';
import { ArrowRight, Check, Volume2, X } from 'lucide-react';
import type { QuizQuestion } from '../types';
import { canSpeak, speakText } from '../lib/speech';
import { computeSkillAccuracy } from '../lib/dateUtils';

interface QuizRunnerProps {
  questions: QuizQuestion[];
  title: string;
  subtitle?: string;
  completeLabel?: string;
  onComplete: (result: {
    score: number;
    totalQuestions: number;
    grammarAccuracy: number;
    vocabAccuracy: number;
    conversationAccuracy: number;
    answers: Record<string, number>;
  }) => void;
}

const skillLabel = (skill: QuizQuestion['skill']) =>
  skill === 'grammar' ? 'Grammar' : skill === 'vocabulary' ? 'Vocabulary' : 'Conversation';

const contextLabel = (context: QuizQuestion['context']) =>
  context === 'professional' ? 'Professional' : 'Social';

const levelLabel = (level: QuizQuestion['level']) =>
  level === 'basic' ? 'Basic' : level === 'intermediate' ? 'Intermediate' : 'Advanced';

export function QuizRunner({
  questions,
  title,
  subtitle,
  completeLabel = 'Finish & save score',
  onComplete,
}: QuizRunnerProps) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [revealed, setRevealed] = useState(false);

  const current = questions[index];
  if (!current) return null;

  const selectedOption = answers[current.id];
  const isLast = index === questions.length - 1;
  const isCorrect = selectedOption === current.correctIndex;
  const progressPct = Math.round(((index + (revealed ? 1 : 0)) / questions.length) * 100);

  const handleSelect = (optIdx: number) => {
    if (revealed) return;
    setAnswers((prev) => ({ ...prev, [current.id]: optIdx }));
    setRevealed(true);
  };

  const handleNext = () => {
    if (!revealed) return;
    if (isLast) {
      const score = questions.filter((q) => answers[q.id] === q.correctIndex).length;
      const breakdown = computeSkillAccuracy(questions, answers);
      onComplete({
        score,
        totalQuestions: questions.length,
        ...breakdown,
        answers,
      });
      return;
    }
    setIndex((prev) => prev + 1);
    setRevealed(false);
  };

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-8">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>
          )}
        </div>
        <div className="font-mono tabular-nums text-sm text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
          Question {index + 1} of {questions.length}
        </div>
      </div>

      {/* Slim progress line */}
      <div className="mt-5 h-1.5 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-blue-700 dark:bg-blue-500 transition-all duration-200 rounded-full"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Unboxed metadata line */}
      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{skillLabel(current.skill)}</span>
          <span aria-hidden="true">·</span>
          <span>{levelLabel(current.level)}</span>
          <span aria-hidden="true">·</span>
          <span>{contextLabel(current.context)}</span>
        </div>
        {canSpeak() && (
          <button
            type="button"
            onClick={() => speakText(current.prompt)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-blue-400 transition-colors whitespace-nowrap shrink-0 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Listen to question"
          >
            <Volume2 className="w-4 h-4" />
            Listen
          </button>
        )}
      </div>

      <p className="mt-3 text-lg sm:text-xl font-medium text-slate-900 dark:text-slate-100 leading-snug max-w-2xl">
        {current.prompt}
      </p>

      <div className="mt-6 grid gap-3">
        {current.options.map((option, optIdx) => {
          const isPicked = selectedOption === optIdx;
          const isRightOption = optIdx === current.correctIndex;

          let stateClasses =
            'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-950/40 text-slate-800 dark:text-slate-200 hover:border-blue-400 dark:hover:border-blue-500 hover:bg-white dark:hover:bg-slate-900';

          if (revealed) {
            if (isRightOption) {
              stateClasses =
                'border-emerald-600 dark:border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-950 dark:text-emerald-100';
            } else if (isPicked && !isRightOption) {
              stateClasses =
                'border-rose-500 dark:border-rose-500 bg-rose-50 dark:bg-rose-950/40 text-rose-950 dark:text-rose-100';
            } else {
              stateClasses =
                'border-slate-200 dark:border-slate-800 bg-slate-50/30 dark:bg-slate-950/20 text-slate-500 dark:text-slate-500 opacity-75';
            }
          }

          return (
            <button
              key={option}
              type="button"
              onClick={() => handleSelect(optIdx)}
              disabled={revealed}
              className={`w-full text-left px-4 py-3.5 rounded-xl border transition-colors flex items-center justify-between gap-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${stateClasses}`}
            >
              <span className="text-sm sm:text-base leading-relaxed">{option}</span>
              {revealed && isRightOption && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400 whitespace-nowrap shrink-0">
                  <Check className="w-4 h-4" /> Correct
                </span>
              )}
              {revealed && isPicked && !isRightOption && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-rose-700 dark:text-rose-400 whitespace-nowrap shrink-0">
                  <X className="w-4 h-4" /> Incorrect
                </span>
              )}
            </button>
          );
        })}
      </div>

      {revealed && (
        <div className="mt-6 pt-5 border-t border-slate-200 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="max-w-xl">
            <p
              className={`text-sm font-semibold ${
                isCorrect
                  ? 'text-emerald-700 dark:text-emerald-400'
                  : 'text-rose-700 dark:text-rose-400'
              }`}
            >
              {isCorrect ? 'Well chosen.' : 'Good learning moment.'}
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
              {current.explanation}
            </p>
          </div>
          <button
            type="button"
            onClick={handleNext}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            {isLast ? completeLabel : 'Next question'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
