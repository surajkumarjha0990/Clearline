import type { ProficiencyLevel, QuizQuestion, TrackFilter } from '../types';
import { QUIZ_QUESTIONS } from '../data/questions';

export function getTodayDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getTodayDateKey(d);
}

export function formatShortDate(dateKey: string): string {
  const parts = dateKey.split('-');
  if (parts.length !== 3) return dateKey;
  const dt = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function getLastNDaysKeys(n: number): string[] {
  const keys: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    keys.push(getTodayDateKey(d));
  }
  return keys;
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function buildDailyQuizQuestions(
  dateKey: string,
  level: ProficiencyLevel,
  track: TrackFilter,
  count = 6
): QuizQuestion[] {
  const primaryPool = QUIZ_QUESTIONS.filter(
    (q) => q.level === level && (track === 'all' || q.context === track)
  );
  const secondaryPool = QUIZ_QUESTIONS.filter(
    (q) => q.level === level && track !== 'all' && q.context !== track
  );
  const fallbackPool = QUIZ_QUESTIONS.filter((q) => q.level !== level);

  const ranked = (arr: QuizQuestion[], salt: string) =>
    [...arr].sort((a, b) => hashSeed(dateKey + salt + a.id) - hashSeed(dateKey + salt + b.id));

  const grammar = ranked(
    primaryPool.filter((q) => q.skill === 'grammar'),
    'g'
  );
  const vocab = ranked(
    primaryPool.filter((q) => q.skill === 'vocabulary'),
    'v'
  );
  const conv = ranked(
    primaryPool.filter((q) => q.skill === 'conversation'),
    'c'
  );

  // Interleave Grammar, Vocabulary, and Conversation evenly for balanced daily practice
  const balanced: QuizQuestion[] = [];
  for (let i = 0; i < Math.max(grammar.length, vocab.length, conv.length); i++) {
    if (grammar[i]) balanced.push(grammar[i]);
    if (vocab[i]) balanced.push(vocab[i]);
    if (conv[i]) balanced.push(conv[i]);
  }

  for (const extra of [...ranked(secondaryPool, 's'), ...ranked(fallbackPool, 'f')]) {
    if (balanced.length >= count) break;
    if (!balanced.some((item) => item.id === extra.id)) {
      balanced.push(extra);
    }
  }

  return balanced.slice(0, count);
}

export function computeSkillAccuracy(
  questions: QuizQuestion[],
  answers: Record<string, number>
): { grammarAccuracy: number; vocabAccuracy: number; conversationAccuracy: number } {
  const calc = (skill: QuizQuestion['skill']) => {
    const subset = questions.filter((q) => q.skill === skill);
    if (subset.length === 0) return 0;
    const correct = subset.filter((q) => answers[q.id] === q.correctIndex).length;
    return Math.round((correct / subset.length) * 100);
  };
  return {
    grammarAccuracy: calc('grammar'),
    vocabAccuracy: calc('vocabulary'),
    conversationAccuracy: calc('conversation'),
  };
}
