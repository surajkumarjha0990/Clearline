import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useLearner } from '../context/LearnerContext';
import { CURRICULUM_LESSONS } from '../data/lessons';
import { formatShortDate, getLastNDaysKeys } from '../lib/dateUtils';

export function ProgressView({ onStartSession }: { onStartSession: () => void }) {
  const { profile, sessions, lessonProgress, savedVocab, theme } = useLearner();

  const overallAccuracy =
    profile.totalQuestions > 0
      ? Math.round((profile.correctAnswers / profile.totalQuestions) * 100)
      : 0;

  const completedLessons = Object.values(lessonProgress).filter(
    (l) => l.status === 'completed'
  ).length;

  const masteredVocab = Object.values(savedVocab).filter((v) => v.mastery === 'mastered').length;

  const weeklyMinutesData = useMemo(() => {
    const keys = getLastNDaysKeys(7);
    return keys.map((key) => {
      const minutes = sessions
        .filter((s) => s.dateKey === key)
        .reduce((sum, s) => sum + s.durationMinutes, 0);
      return {
        day: formatShortDate(key),
        minutes,
      };
    });
  }, [sessions]);

  const accuracyTrendData = useMemo(() => {
    return [...sessions]
      .slice(0, 10)
      .reverse()
      .map((s, idx) => ({
        label: `#${idx + 1} · ${formatShortDate(s.dateKey)}`,
        accuracy: Math.round((s.score / Math.max(1, s.totalQuestions)) * 100),
      }));
  }, [sessions]);

  const skillAverages = useMemo(() => {
    if (sessions.length === 0) {
      return { grammar: 0, vocabulary: 0, conversation: 0 };
    }
    const avg = (key: 'grammarAccuracy' | 'vocabAccuracy' | 'conversationAccuracy') => {
      const nonZero = sessions.filter((s) => s[key] > 0 || s.sessionType === 'daily_session' || s.sessionType === 'daily_quiz');
      if (nonZero.length === 0) return 0;
      return Math.round(nonZero.reduce((sum, s) => sum + s[key], 0) / nonZero.length);
    };
    return {
      grammar: avg('grammarAccuracy'),
      vocabulary: avg('vocabAccuracy'),
      conversation: avg('conversationAccuracy'),
    };
  }, [sessions]);

  const axisColor = theme === 'dark' ? '#94a3b8' : '#64748b';
  const gridColor = theme === 'dark' ? '#1e293b' : '#e2e8f0';
  const accentColor = theme === 'dark' ? '#60a5fa' : '#1d4ed8';
  const tooltipBg = theme === 'dark' ? '#0f172a' : '#ffffff';
  const tooltipBorder = theme === 'dark' ? '#334155' : '#cbd5e1';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-slate-900 dark:text-slate-100">
          Your progress
        </h1>
        <p className="mt-2 text-base text-slate-600 dark:text-slate-400 max-w-2xl">
          Track consistency, accuracy over time, and how evenly your grammar, vocabulary, and conversation skills are growing.
        </p>
      </div>

      {/* 4-column summary strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Current streak</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {profile.streakDays} {profile.streakDays === 1 ? 'day' : 'days'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Best: {profile.longestStreak} days
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Overall accuracy</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {profile.totalQuestions > 0 ? `${overallAccuracy}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {profile.correctAnswers}/{profile.totalQuestions} correct
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Total practice</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {profile.totalMinutes} min
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {profile.totalQuizzes} {profile.totalQuizzes === 1 ? 'session' : 'sessions'}
          </p>
        </div>
        <div className="p-5 sm:p-6">
          <p className="text-xs text-slate-500 dark:text-slate-400">Mastery</p>
          <p className="mt-2 font-mono tabular-nums text-2xl sm:text-3xl font-medium text-slate-900 dark:text-slate-100">
            {completedLessons}/{CURRICULUM_LESSONS.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {masteredVocab} words mastered
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="flex items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
                Daily minutes practiced
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Last 7 days vs. your {profile.dailyGoalMinutes}-minute goal
              </p>
            </div>
          </div>
          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={weeklyMinutesData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                <XAxis dataKey="day" tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: tooltipBg,
                    border: `1px solid ${tooltipBorder}`,
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <ReferenceLine
                  y={profile.dailyGoalMinutes}
                  stroke={axisColor}
                  strokeDasharray="4 4"
                />
                <Bar dataKey="minutes" name="Minutes" fill={accentColor} radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
          <div className="mb-5">
            <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Quiz accuracy trend
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Recent completed sessions
            </p>
          </div>

          {accuracyTrendData.length === 0 ? (
            <div className="h-60 flex flex-col items-center justify-center text-center px-4">
              <p className="text-sm text-slate-600 dark:text-slate-400">
                Complete your first daily session or quiz to see your accuracy trend line.
              </p>
              <button
                type="button"
                onClick={onStartSession}
                className="mt-4 px-4 py-2 text-xs font-medium text-white bg-blue-700 hover:bg-blue-800 dark:bg-blue-600 dark:hover:bg-blue-500 rounded-lg transition-colors"
              >
                Start session
              </button>
            </div>
          ) : (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={accuracyTrendData} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="accuracyFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={accentColor} stopOpacity={0.22} />
                      <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
                  <XAxis dataKey="label" tick={{ fill: axisColor, fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: axisColor, fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: tooltipBg,
                      border: `1px solid ${tooltipBorder}`,
                      borderRadius: '8px',
                      fontSize: '12px',
                    }}
                  />
                  <Area
                    type="monotone"
                    dataKey="accuracy"
                    name="Accuracy (%)"
                    stroke={accentColor}
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#accuracyFill)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Skill balance */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Skill balance
        </h2>
        <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-6">
          {(
            [
              { label: 'Grammar', value: skillAverages.grammar },
              { label: 'Vocabulary', value: skillAverages.vocabulary },
              { label: 'Conversation', value: skillAverages.conversation },
            ] as const
          ).map((item) => (
            <div key={item.label}>
              <div className="flex items-center justify-between text-sm">
                <span className="font-medium text-slate-800 dark:text-slate-200">{item.label}</span>
                <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                  {sessions.length > 0 ? `${item.value}%` : '—'}
                </span>
              </div>
              <div className="mt-2 h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-700 dark:bg-blue-500 rounded-full transition-all duration-200"
                  style={{ width: `${item.value}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Recent session history */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-5 border-b border-slate-200 dark:border-slate-800">
          <h2 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
            Recent history
          </h2>
        </div>

        {sessions.length === 0 ? (
          <p className="px-6 py-10 text-sm text-slate-500 dark:text-slate-400 text-center">
            No completed sessions yet. Finish a quick quiz or guided session to start your log.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-xs text-slate-500 dark:text-slate-400">
                  <th className="py-3 px-6 font-medium">Date</th>
                  <th className="py-3 px-6 font-medium">Activity</th>
                  <th className="py-3 px-6 font-medium">Level</th>
                  <th className="py-3 px-6 font-medium">Setting</th>
                  <th className="py-3 px-6 font-medium text-right">Time</th>
                  <th className="py-3 px-6 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                {sessions.slice(0, 12).map((s) => (
                  <tr key={s.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3.5 px-6 tabular-nums text-slate-700 dark:text-slate-300 whitespace-nowrap">
                      {formatShortDate(s.dateKey)}
                    </td>
                    <td className="py-3.5 px-6 text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {s.sessionType === 'daily_session'
                        ? 'Daily session'
                        : s.sessionType === 'daily_quiz'
                        ? 'Daily quiz'
                        : s.sessionType === 'grammar_drill'
                        ? 'Grammar lesson'
                        : s.sessionType === 'vocab_review'
                        ? 'Vocabulary lesson'
                        : 'Conversation lesson'}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-400 capitalize whitespace-nowrap">
                      {s.level}
                    </td>
                    <td className="py-3.5 px-6 text-slate-600 dark:text-slate-400 capitalize whitespace-nowrap">
                      {s.context}
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums text-slate-600 dark:text-slate-400 whitespace-nowrap">
                      {s.durationMinutes} min
                    </td>
                    <td className="py-3.5 px-6 text-right font-mono tabular-nums font-medium text-slate-900 dark:text-slate-100 whitespace-nowrap">
                      {s.score}/{s.totalQuestions}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
