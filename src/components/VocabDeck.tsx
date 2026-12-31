import { Check, Volume2 } from 'lucide-react';
import type { VocabItem, VocabMastery } from '../types';
import { useLearner } from '../context/LearnerContext';
import { canSpeak, speakText } from '../lib/speech';

interface VocabDeckProps {
  items: VocabItem[];
}

function masteryMeta(mastery?: VocabMastery) {
  if (mastery === 'mastered') {
    return {
      label: 'Mastered',
      classes: 'text-emerald-700 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/40',
    };
  }
  if (mastery === 'reviewing') {
    return {
      label: 'Reviewing',
      classes: 'text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/40',
    };
  }
  if (mastery === 'learning') {
    return {
      label: 'Learning',
      classes: 'text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40',
    };
  }
  return {
    label: 'Mark learning',
    classes: 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800',
  };
}

export function VocabDeck({ items }: VocabDeckProps) {
  const { savedVocab, cycleVocabMastery } = useLearner();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {items.map((item) => {
        const saved = savedVocab[item.id];
        const status = masteryMeta(saved?.mastery);
        return (
          <article
            key={item.id}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
                    {item.word}
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 font-mono">
                    {item.pronunciation} · {item.partOfSpeech} ·{' '}
                    {item.context === 'professional' ? 'Professional' : 'Social'}
                  </p>
                </div>
                {canSpeak() && (
                  <button
                    type="button"
                    onClick={() => speakText(`${item.word}. ${item.example}`)}
                    className="p-2 rounded-lg text-slate-500 hover:text-blue-700 dark:text-slate-400 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                    aria-label={`Listen to ${item.word}`}
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <p className="mt-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {item.definition}
              </p>

              <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-1.5 text-sm">
                <p className="text-slate-600 dark:text-slate-400">
                  <span className="font-medium text-slate-800 dark:text-slate-200">Instead of:</span>{' '}
                  {item.plainAlternative}
                </p>
                <p className="text-slate-700 dark:text-slate-300 italic">
                  “{item.example}”
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800">
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {saved ? `Reviewed ${saved.reviewCount}×` : 'Not practiced yet'}
              </span>
              <button
                type="button"
                onClick={() =>
                  void cycleVocabMastery({
                    vocabId: item.id,
                    word: item.word,
                    level: item.level,
                    context: item.context,
                  })
                }
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${status.classes}`}
              >
                {saved?.mastery === 'mastered' && <Check className="w-3.5 h-3.5" />}
                {status.label}
              </button>
            </div>
          </article>
        );
      })}
    </div>
  );
}
