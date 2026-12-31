import type {
  LessonProgressRecord,
  PracticeSessionRecord,
  ProficiencyLevel,
  SavedVocabRecord,
  ThemeMode,
  TrackFilter,
  UserProfile,
} from '../types';

export const ID_PATTERN = /^[a-zA-Z0-9_-]+$/;
export const DATE_KEY_PATTERN = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

const GUEST_STORAGE_KEY = 'clearline_guest_state_v1';
export const THEME_STORAGE_KEY = 'clearline_theme';

export interface LocalGuestState {
  profile: UserProfile;
  sessions: PracticeSessionRecord[];
  lessonProgress: Record<string, LessonProgressRecord>;
  savedVocab: Record<string, SavedVocabRecord>;
}

export function clampInt(val: number, min: number, max: number): number {
  if (!Number.isFinite(val)) return min;
  return Math.max(min, Math.min(max, Math.round(val)));
}

export function safeId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned.length > 0 && ID_PATTERN.test(cleaned)
    ? cleaned
    : `${fallbackPrefix}_${Date.now()}`;
}

export function createDefaultGuestProfile(theme: ThemeMode): UserProfile {
  return {
    uid: 'guest',
    displayName: 'Guest learner',
    email: '',
    preferredTrack: 'all',
    currentLevel: 'basic',
    dailyGoalMinutes: 15,
    theme,
    streakDays: 0,
    longestStreak: 0,
    lastPracticeDate: '',
    totalMinutes: 0,
    totalQuizzes: 0,
    correctAnswers: 0,
    totalQuestions: 0,
  };
}

export function readInitialTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore storage errors
  }
  return 'light';
}

export function applyThemeToDom(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export function loadGuestState(theme: ThemeMode): LocalGuestState {
  if (typeof window === 'undefined') {
    return {
      profile: createDefaultGuestProfile(theme),
      sessions: [],
      lessonProgress: {},
      savedVocab: {},
    };
  }
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) {
      return {
        profile: createDefaultGuestProfile(theme),
        sessions: [],
        lessonProgress: {},
        savedVocab: {},
      };
    }
    const parsed = JSON.parse(raw) as Partial<LocalGuestState>;
    const base = createDefaultGuestProfile(theme);
    return {
      profile: {
        ...base,
        ...(parsed.profile || {}),
        theme,
      },
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions.slice(0, 60) : [],
      lessonProgress: parsed.lessonProgress && typeof parsed.lessonProgress === 'object' ? parsed.lessonProgress : {},
      savedVocab: parsed.savedVocab && typeof parsed.savedVocab === 'object' ? parsed.savedVocab : {},
    };
  } catch {
    return {
      profile: createDefaultGuestProfile(theme),
      sessions: [],
      lessonProgress: {},
      savedVocab: {},
    };
  }
}

export function saveGuestState(state: LocalGuestState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors
  }
}

export function sanitizePreferencePatch(patch: {
  preferredTrack?: TrackFilter;
  currentLevel?: ProficiencyLevel;
  dailyGoalMinutes?: number;
  theme?: ThemeMode;
  displayName?: string;
}) {
  const out: {
    preferredTrack?: TrackFilter;
    currentLevel?: ProficiencyLevel;
    dailyGoalMinutes?: number;
    theme?: ThemeMode;
    displayName?: string;
  } = {};
  if (patch.preferredTrack && ['all', 'professional', 'social'].includes(patch.preferredTrack)) {
    out.preferredTrack = patch.preferredTrack;
  }
  if (patch.currentLevel && ['basic', 'intermediate', 'advanced'].includes(patch.currentLevel)) {
    out.currentLevel = patch.currentLevel;
  }
  if (typeof patch.dailyGoalMinutes === 'number') {
    out.dailyGoalMinutes = clampInt(patch.dailyGoalMinutes, 10, 30);
  }
  if (patch.theme && ['light', 'dark'].includes(patch.theme)) {
    out.theme = patch.theme;
  }
  if (typeof patch.displayName === 'string') {
    const trimmed = patch.displayName.trim().slice(0, 100);
    if (trimmed.length > 0) out.displayName = trimmed;
  }
  return out;
}
