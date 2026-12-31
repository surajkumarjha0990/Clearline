import { useState } from 'react';
import { Volume2 } from 'lucide-react';
import type { ConversationScenario } from '../types';
import { canSpeak, speakText } from '../lib/speech';

interface ScenarioPlayerProps {
  scenario: ConversationScenario;
}

export function ScenarioPlayer({ scenario }: ScenarioPlayerProps) {
  const [draft, setDraft] = useState('');
  const [showSample, setShowSample] = useState(false);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 sm:p-7">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
          <span>{scenario.context === 'professional' ? 'Professional' : 'Social'}</span>
          <span aria-hidden="true">·</span>
          <span>{scenario.setting}</span>
        </div>
        <h3 className="mt-2 font-display text-2xl font-semibold text-slate-900 dark:text-slate-100">
          {scenario.title}
        </h3>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-2xl">
          Tip: {scenario.toneTip}
        </p>

        <div className="mt-6 divide-y divide-slate-100 dark:divide-slate-800">
          {scenario.turns.map((turn, idx) => (
            <div key={idx} className="py-4 flex items-start justify-between gap-4">
              <div className="min-w-0">
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  {turn.speaker}
                </span>
                <p className="mt-1 text-base text-slate-900 dark:text-slate-100 leading-relaxed">
                  {turn.line}
                </p>
                {turn.note && (
                  <p className="mt-1 text-xs text-blue-700 dark:text-blue-400">{turn.note}</p>
                )}
              </div>
              {canSpeak() && (
                <button
                  type="button"
                  onClick={() => speakText(turn.line)}
                  className="p-2 rounded-lg text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shrink-0"
                  aria-label={`Play line by ${turn.speaker}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {scenario.keyPhrases.map((kp) => (
          <div
            key={kp.phrase}
            className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-medium text-slate-900 dark:text-slate-100">“{kp.phrase}”</p>
              {canSpeak() && (
                <button
                  type="button"
                  onClick={() => speakText(kp.phrase)}
                  className="p-1.5 rounded-md text-slate-400 hover:text-blue-700 dark:hover:text-blue-400 shrink-0"
                  aria-label={`Listen to phrase ${kp.phrase}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
              )}
            </div>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{kp.whyItWorks}</p>
          </div>
        ))}
      </div>

      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6">
        <h4 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
          Your turn to reply
        </h4>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          {scenario.practicePrompt}
        </p>
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          maxLength={400}
          placeholder="Type what you would say out loud..."
          className="mt-4 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600"
        />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowSample((prev) => !prev)}
            className="px-4 py-2 text-sm font-medium text-blue-700 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/40 rounded-lg transition-colors whitespace-nowrap"
          >
            {showSample ? 'Hide strong example' : 'Compare with strong example'}
          </button>
          {draft.trim().length > 0 && canSpeak() && (
            <button
              type="button"
              onClick={() => speakText(draft)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Volume2 className="w-4 h-4" />
              Hear my reply
            </button>
          )}
        </div>
        {showSample && (
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Model response</p>
            <p className="mt-1 text-sm text-slate-900 dark:text-slate-100 leading-relaxed">
              “{scenario.strongResponse}”
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
