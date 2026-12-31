import { useMemo, useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { CURRICULUM_LESSONS } from '../data/lessons';
import type { CurriculumLesson, ProficiencyLevel, SkillDomain } from '../types';
import { useLearner } from '../context/LearnerContext';
import { LessonDetail } from './LessonDetail';

export function LessonsView() {
  const { lessonProgress, profile } = useLearner();
  const [levelFilter, setLevelFilter] = useState<'all' | ProficiencyLevel>('all');
  const [skillFilter, setSkillFilter] = useState<'all' | SkillDomain>('all');
  const [activeLesson, setActiveLesson] = useState<CurriculumLesson | null>(null);

  const filteredLessons = useMemo(
    () =>
      CURRICULUM_LESSONS.filter(
        (l) =>
          (levelFilter === 'all' || l.level === levelFilter) &&
          (skillFilter === 'all' || l.skill === skillFilter)
      ),
    [levelFilter, skillFilter]
  );

  if (activeLesson) {
    return <LessonDetail lesson={activeLesson} onBack={() => setActiveLesson(null)} />;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100 text-balance">
            Structured curriculum
          </h1>
          <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
            Move steadily from everyday basics (A1–A2) to confident professional and social fluency (C1–C2). Every lesson fits in under 8 minutes.
          </p>
        </div>
        <p className="text-sm text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
          Active level: {profile.currentLevel.charAt(0).toUpperCase() + profile.currentLevel.slice(1)}
        </p>
      </div>

      {/* Interactive segmented filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Filter by level"
        >
          {(['all', 'basic', 'intermediate', 'advanced'] as const).map((lv) => (
            <button
              key={lv}
              type="button"
              role="tab"
              aria-selected={levelFilter === lv}
              onClick={() => setLevelFilter(lv)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                levelFilter === lv
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {lv === 'all' ? 'All levels' : lv.charAt(0).toUpperCase() + lv.slice(1)}
            </button>
          ))}
        </div>

        <div
          className="inline-flex items-center gap-1 p-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg overflow-x-auto"
          role="tablist"
          aria-label="Filter by skill"
        >
          {(['all', 'grammar', 'vocabulary', 'conversation'] as const).map((sk) => (
            <button
              key={sk}
              type="button"
              role="tab"
              aria-selected={skillFilter === sk}
              onClick={() => setSkillFilter(sk)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                skillFilter === sk
                  ? 'bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
              }`}
            >
              {sk === 'all' ? 'All skills' : sk.charAt(0).toUpperCase() + sk.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Editorial lesson rows */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y divide-slate-200 dark:divide-slate-800 overflow-hidden">
        {filteredLessons.map((lesson) => {
          const rec = lessonProgress[lesson.id];
          const done = rec?.status === 'completed';
          return (
            <button
              key={lesson.id}
              type="button"
              onClick={() => setActiveLesson(lesson)}
              className="w-full text-left px-6 py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600"
            >
              <div className="flex items-start gap-4 min-w-0">
                <span className="font-mono tabular-nums text-xs text-slate-400 dark:text-slate-500 pt-1 shrink-0">
                  {String(lesson.order).padStart(2, '0')}
                </span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{lesson.level.charAt(0).toUpperCase() + lesson.level.slice(1)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{lesson.skill.charAt(0).toUpperCase() + lesson.skill.slice(1)}</span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {lesson.context === 'both'
                        ? 'Professional & Social'
                        : lesson.context.charAt(0).toUpperCase() + lesson.context.slice(1)}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{lesson.minutes} min</span>
                  </div>
                  <h2 className="mt-1 font-display text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {lesson.title}
                  </h2>
                  <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                    {lesson.summary}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 pl-8 sm:pl-0 shrink-0">
                {done ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400 whitespace-nowrap tabular-nums">
                    <Check className="w-4 h-4" />
                    Done · {rec.bestScore}%
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-blue-700 dark:text-blue-400 whitespace-nowrap">
                    Open lesson
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
