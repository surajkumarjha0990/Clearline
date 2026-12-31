export type ProficiencyLevel = 'basic' | 'intermediate' | 'advanced';
export type SkillDomain = 'grammar' | 'vocabulary' | 'conversation';
export type ContextSetting = 'professional' | 'social';
export type TrackFilter = 'all' | 'professional' | 'social';
export type ThemeMode = 'light' | 'dark';
export type NavView = 'today' | 'lessons' | 'quiz' | 'progress';
export type SessionType = 'daily_session' | 'daily_quiz' | 'grammar_drill' | 'vocab_review' | 'conversation';
export type VocabMastery = 'learning' | 'reviewing' | 'mastered';

export interface UserProfile {
  uid: string;
  displayName: string;
  email: string;
  preferredTrack: TrackFilter;
  currentLevel: ProficiencyLevel;
  dailyGoalMinutes: number;
  theme: ThemeMode;
  streakDays: number;
  longestStreak: number;
  lastPracticeDate: string;
  totalMinutes: number;
  totalQuizzes: number;
  correctAnswers: number;
  totalQuestions: number;
}

export interface PracticeSessionRecord {
  id: string;
  ownerId: string;
  dateKey: string;
  sessionType: SessionType;
  level: ProficiencyLevel;
  context: 'professional' | 'social' | 'mixed';
  durationMinutes: number;
  score: number;
  totalQuestions: number;
  grammarAccuracy: number;
  vocabAccuracy: number;
  conversationAccuracy: number;
  status: 'completed';
  createdAtMs: number;
}

export interface LessonProgressRecord {
  lessonId: string;
  ownerId: string;
  skill: SkillDomain;
  level: ProficiencyLevel;
  context: 'professional' | 'social' | 'both';
  status: 'in_progress' | 'completed';
  bestScore: number;
  attempts: number;
  updatedAtMs: number;
}

export interface SavedVocabRecord {
  vocabId: string;
  ownerId: string;
  word: string;
  level: ProficiencyLevel;
  context: ContextSetting;
  mastery: VocabMastery;
  reviewCount: number;
  updatedAtMs: number;
}

export interface GrammarRuleBlock {
  formula: string;
  explanation: string;
  commonMistake: string;
  betterVersion: string;
  examplePro: string;
  exampleSocial: string;
}

export interface VocabItem {
  id: string;
  word: string;
  pronunciation: string;
  partOfSpeech: string;
  level: ProficiencyLevel;
  context: ContextSetting;
  definition: string;
  plainAlternative: string;
  example: string;
}

export interface DialogueTurn {
  speaker: string;
  line: string;
  note?: string;
}

export interface ConversationScenario {
  id: string;
  title: string;
  setting: string;
  level: ProficiencyLevel;
  context: ContextSetting;
  toneTip: string;
  turns: DialogueTurn[];
  keyPhrases: {
    phrase: string;
    whyItWorks: string;
  }[];
  practicePrompt: string;
  strongResponse: string;
}

export interface QuizQuestion {
  id: string;
  skill: SkillDomain;
  level: ProficiencyLevel;
  context: ContextSetting;
  prompt: string;
  detail?: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface CurriculumLesson {
  id: string;
  order: number;
  title: string;
  summary: string;
  skill: SkillDomain;
  level: ProficiencyLevel;
  context: 'professional' | 'social' | 'both';
  minutes: number;
  grammar?: GrammarRuleBlock;
  vocabIds?: string[];
  scenarioId?: string;
  checkQuestionIds: string[];
}
