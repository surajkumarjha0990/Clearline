import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type Timestamp,
} from 'firebase/firestore';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import { getTodayDateKey, getYesterdayDateKey } from '../lib/dateUtils';
import {
  applyThemeToDom,
  clampInt,
  DATE_KEY_PATTERN,
  loadGuestState,
  readInitialTheme,
  safeId,
  sanitizePreferencePatch,
  saveGuestState,
} from '../lib/storage';
import type {
  ContextSetting,
  LessonProgressRecord,
  PracticeSessionRecord,
  ProficiencyLevel,
  SessionType,
  SkillDomain,
  ThemeMode,
  TrackFilter,
  UserProfile,
  VocabMastery,
  SavedVocabRecord,
} from '../types';

interface RecordSessionInput {
  sessionType: SessionType;
  level: ProficiencyLevel;
  context: 'professional' | 'social' | 'mixed';
  durationMinutes: number;
  score: number;
  totalQuestions: number;
  grammarAccuracy: number;
  vocabAccuracy: number;
  conversationAccuracy: number;
}

interface LearnerContextValue {
  authReady: boolean;
  user: User | null;
  isSyncing: boolean;
  authError: string | null;
  saveNotice: string | null;
  theme: ThemeMode;
  profile: UserProfile;
  sessions: PracticeSessionRecord[];
  lessonProgress: Record<string, LessonProgressRecord>;
  savedVocab: Record<string, SavedVocabRecord>;
  todayMinutes: number;
  todayCompleted: boolean;
  toggleTheme: () => Promise<void>;
  updatePreferences: (patch: {
    preferredTrack?: TrackFilter;
    currentLevel?: ProficiencyLevel;
    dailyGoalMinutes?: number;
  }) => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signOutAccount: () => Promise<void>;
  recordSession: (input: RecordSessionInput) => Promise<void>;
  recordLessonProgress: (
    lessonId: string,
    meta: { skill: SkillDomain; level: ProficiencyLevel; context: 'professional' | 'social' | 'both' },
    scorePercent: number
  ) => Promise<void>;
  cycleVocabMastery: (item: {
    vocabId: string;
    word: string;
    level: ProficiencyLevel;
    context: ContextSetting;
  }) => Promise<void>;
  clearAuthError: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function tsToMs(val: unknown): number {
  if (!val) return Date.now();
  if (typeof val === 'number') return val;
  if (typeof (val as Timestamp)?.toMillis === 'function') {
    return (val as Timestamp).toMillis();
  }
  return Date.now();
}

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const initialTheme = useMemo(() => readInitialTheme(), []);
  const initialGuest = useMemo(() => loadGuestState(initialTheme), [initialTheme]);

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<string | null>(null);

  const [theme, setTheme] = useState<ThemeMode>(initialTheme);
  const [profile, setProfile] = useState<UserProfile>(initialGuest.profile);
  const [sessions, setSessions] = useState<PracticeSessionRecord[]>(initialGuest.sessions);
  const [lessonProgress, setLessonProgress] = useState<Record<string, LessonProgressRecord>>(
    initialGuest.lessonProgress
  );
  const [savedVocab, setSavedVocab] = useState<Record<string, SavedVocabRecord>>(
    initialGuest.savedVocab
  );

  const showNotice = useCallback((text: string) => {
    setSaveNotice(text);
    window.setTimeout(() => {
      setSaveNotice((prev) => (prev === text ? null : prev));
    }, 2600);
  }, []);

  // Ensure DOM theme matches state
  useEffect(() => {
    applyThemeToDom(theme);
  }, [theme]);

  // Persist guest state to localStorage when signed out
  useEffect(() => {
    if (!authReady || user) return;
    saveGuestState({
      profile: { ...profile, theme },
      sessions,
      lessonProgress,
      savedVocab,
    });
  }, [authReady, user, profile, theme, sessions, lessonProgress, savedVocab]);

  const loadUserCloudData = useCallback(async (firebaseUser: User) => {
    const uid = firebaseUser.uid;
    setIsSyncing(true);
    try {
      const profileRef = doc(db, 'users', uid);
      let loadedProfile: UserProfile;

      try {
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          const data = snap.data();
          loadedProfile = {
            uid,
            displayName: String(data.displayName || firebaseUser.displayName || 'Learner').slice(0, 100),
            email: String(data.email || firebaseUser.email || '').slice(0, 160),
            preferredTrack: (['all', 'professional', 'social'].includes(data.preferredTrack)
              ? data.preferredTrack
              : 'all') as TrackFilter,
            currentLevel: (['basic', 'intermediate', 'advanced'].includes(data.currentLevel)
              ? data.currentLevel
              : 'basic') as ProficiencyLevel,
            dailyGoalMinutes: clampInt(Number(data.dailyGoalMinutes || 15), 10, 30),
            theme: data.theme === 'dark' ? 'dark' : 'light',
            streakDays: clampInt(Number(data.streakDays || 0), 0, 36500),
            longestStreak: clampInt(Number(data.longestStreak || 0), 0, 36500),
            lastPracticeDate: DATE_KEY_PATTERN.test(String(data.lastPracticeDate || ''))
              ? String(data.lastPracticeDate)
              : '',
            totalMinutes: clampInt(Number(data.totalMinutes || 0), 0, 1000000),
            totalQuizzes: clampInt(Number(data.totalQuizzes || 0), 0, 100000),
            correctAnswers: clampInt(Number(data.correctAnswers || 0), 0, 5000000),
            totalQuestions: clampInt(Number(data.totalQuestions || 0), 0, 5000000),
          };
        } else {
          const fallbackTheme = readInitialTheme();
          const newProfile: UserProfile = {
            uid,
            displayName: (firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Learner').slice(0, 100),
            email: (firebaseUser.email || '').slice(0, 160),
            preferredTrack: 'all',
            currentLevel: 'basic',
            dailyGoalMinutes: 15,
            theme: fallbackTheme,
            streakDays: 0,
            longestStreak: 0,
            lastPracticeDate: '',
            totalMinutes: 0,
            totalQuizzes: 0,
            correctAnswers: 0,
            totalQuestions: 0,
          };
          await setDoc(profileRef, {
            ...newProfile,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          loadedProfile = newProfile;
        }
      } catch (err) {
        handleFirestoreError(err, OperationType.GET, `users/${uid}`);
      }

      // Load bounded subcollections with strict ownerId filter matching security rules
      const sessionsPath = `users/${uid}/sessions`;
      const lessonPath = `users/${uid}/lessonProgress`;
      const vocabPath = `users/${uid}/savedVocab`;

      const [sessionsSnap, lessonsSnap, vocabSnap] = await Promise.all([
        getDocs(
          query(
            collection(db, sessionsPath),
            where('ownerId', '==', uid),
            limit(40)
          )
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, sessionsPath)),
        getDocs(
          query(collection(db, lessonPath), where('ownerId', '==', uid), limit(50))
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, lessonPath)),
        getDocs(
          query(collection(db, vocabPath), where('ownerId', '==', uid), limit(60))
        ).catch((err) => handleFirestoreError(err, OperationType.LIST, vocabPath)),
      ]);

      const fetchedSessions: PracticeSessionRecord[] = sessionsSnap.docs.map((d) => {
        const x = d.data();
        return {
          id: d.id,
          ownerId: uid,
          dateKey: String(x.dateKey),
          sessionType: x.sessionType,
          level: x.level,
          context: x.context,
          durationMinutes: clampInt(Number(x.durationMinutes || 5), 1, 120),
          score: clampInt(Number(x.score || 0), 0, 50),
          totalQuestions: clampInt(Number(x.totalQuestions || 1), 1, 50),
          grammarAccuracy: clampInt(Number(x.grammarAccuracy || 0), 0, 100),
          vocabAccuracy: clampInt(Number(x.vocabAccuracy || 0), 0, 100),
          conversationAccuracy: clampInt(Number(x.conversationAccuracy || 0), 0, 100),
          status: 'completed' as const,
          createdAtMs: tsToMs(x.createdAt),
        };
      }).sort((a, b) => b.createdAtMs - a.createdAtMs);

      const fetchedLessons: Record<string, LessonProgressRecord> = {};
      lessonsSnap.docs.forEach((d) => {
        const x = d.data();
        fetchedLessons[d.id] = {
          lessonId: d.id,
          ownerId: uid,
          skill: x.skill,
          level: x.level,
          context: x.context,
          status: x.status,
          bestScore: clampInt(Number(x.bestScore || 0), 0, 100),
          attempts: clampInt(Number(x.attempts || 1), 1, 1000),
          updatedAtMs: tsToMs(x.updatedAt),
        };
      });

      const fetchedVocab: Record<string, SavedVocabRecord> = {};
      vocabSnap.docs.forEach((d) => {
        const x = d.data();
        fetchedVocab[d.id] = {
          vocabId: d.id,
          ownerId: uid,
          word: String(x.word || ''),
          level: x.level,
          context: x.context,
          mastery: x.mastery,
          reviewCount: clampInt(Number(x.reviewCount || 0), 0, 1000),
          updatedAtMs: tsToMs(x.updatedAt),
        };
      });

      setProfile(loadedProfile);
      setTheme(loadedProfile.theme);
      setSessions(fetchedSessions);
      setLessonProgress(fetchedLessons);
      setSavedVocab(fetchedVocab);
    } catch (err) {
      console.error('Failed to sync learner account:', err);
      setAuthError('Could not load saved cloud progress right now.');
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        await loadUserCloudData(firebaseUser);
      } else {
        const guest = loadGuestState(readInitialTheme());
        setProfile(guest.profile);
        setSessions(guest.sessions);
        setLessonProgress(guest.lessonProgress);
        setSavedVocab(guest.savedVocab);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, [loadUserCloudData]);

  const updatePreferences = useCallback(
    async (patch: {
      preferredTrack?: TrackFilter;
      currentLevel?: ProficiencyLevel;
      dailyGoalMinutes?: number;
      theme?: ThemeMode;
    }) => {
      const clean = sanitizePreferencePatch(patch);
      if (Object.keys(clean).length === 0) return;

      if (clean.theme) {
        setTheme(clean.theme);
      }
      setProfile((prev) => ({ ...prev, ...clean }));

      if (user) {
        const path = `users/${user.uid}`;
        try {
          await updateDoc(doc(db, 'users', user.uid), {
            ...clean,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, path);
        }
      }
    },
    [user]
  );

  const toggleTheme = useCallback(async () => {
    const next: ThemeMode = theme === 'dark' ? 'light' : 'dark';
    await updatePreferences({ theme: next });
  }, [theme, updatePreferences]);

  const signInWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
      showNotice('Signed in — progress synced to your account');
    } catch (err: unknown) {
      const code = (err as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        return;
      }
      setAuthError('Google sign-in could not be completed. Please try again.');
    }
  }, [showNotice]);

  const signOutAccount = useCallback(async () => {
    setAuthError(null);
    try {
      await signOut(auth);
      const resetTheme = readInitialTheme();
      const guest = loadGuestState(resetTheme);
      setProfile(guest.profile);
      setSessions(guest.sessions);
      setLessonProgress(guest.lessonProgress);
      setSavedVocab(guest.savedVocab);
      showNotice('Signed out');
    } catch {
      setAuthError('Could not sign out right now.');
    }
  }, [showNotice]);

  const recordSession = useCallback(
    async (input: RecordSessionInput) => {
      const todayKey = getTodayDateKey();
      const yesterdayKey = getYesterdayDateKey();
      const durationMinutes = clampInt(input.durationMinutes, 1, 120);
      const totalQuestions = clampInt(input.totalQuestions, 1, 50);
      const score = clampInt(input.score, 0, totalQuestions);
      const sessionId = safeId(`sess_${todayKey}_${Date.now()}`);

      const nextStreak =
        profile.lastPracticeDate === todayKey
          ? Math.max(1, profile.streakDays)
          : profile.lastPracticeDate === yesterdayKey
          ? profile.streakDays + 1
          : 1;
      const nextLongest = Math.max(profile.longestStreak, nextStreak);
      const nextTotalMinutes = clampInt(profile.totalMinutes + durationMinutes, 0, 1000000);
      const nextTotalQuizzes = clampInt(profile.totalQuizzes + 1, 0, 100000);
      const nextTotalQuestions = clampInt(profile.totalQuestions + totalQuestions, 0, 5000000);
      const nextCorrect = clampInt(profile.correctAnswers + score, 0, nextTotalQuestions);

      const newSession: PracticeSessionRecord = {
        id: sessionId,
        ownerId: user ? user.uid : 'guest',
        dateKey: todayKey,
        sessionType: input.sessionType,
        level: input.level,
        context: input.context,
        durationMinutes,
        score,
        totalQuestions,
        grammarAccuracy: clampInt(input.grammarAccuracy, 0, 100),
        vocabAccuracy: clampInt(input.vocabAccuracy, 0, 100),
        conversationAccuracy: clampInt(input.conversationAccuracy, 0, 100),
        status: 'completed',
        createdAtMs: Date.now(),
      };

      setSessions((prev) => [newSession, ...prev].slice(0, 60));
      setProfile((prev) => ({
        ...prev,
        streakDays: nextStreak,
        longestStreak: nextLongest,
        lastPracticeDate: todayKey,
        totalMinutes: nextTotalMinutes,
        totalQuizzes: nextTotalQuizzes,
        correctAnswers: nextCorrect,
        totalQuestions: nextTotalQuestions,
      }));

      if (user) {
        const sessionPath = `users/${user.uid}/sessions/${sessionId}`;
        try {
          await setDoc(doc(db, 'users', user.uid, 'sessions', sessionId), {
            id: sessionId,
            ownerId: user.uid,
            dateKey: todayKey,
            sessionType: input.sessionType,
            level: input.level,
            context: input.context,
            durationMinutes,
            score,
            totalQuestions,
            grammarAccuracy: newSession.grammarAccuracy,
            vocabAccuracy: newSession.vocabAccuracy,
            conversationAccuracy: newSession.conversationAccuracy,
            status: 'completed',
            createdAt: serverTimestamp(),
          });
          await updateDoc(doc(db, 'users', user.uid), {
            streakDays: nextStreak,
            longestStreak: nextLongest,
            lastPracticeDate: todayKey,
            totalMinutes: nextTotalMinutes,
            totalQuizzes: nextTotalQuizzes,
            correctAnswers: nextCorrect,
            totalQuestions: nextTotalQuestions,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, sessionPath);
        }
      }
      showNotice(user ? 'Session saved to your account' : 'Session saved on this device');
    },
    [profile, user, showNotice]
  );

  const recordLessonProgress = useCallback(
    async (
      rawLessonId: string,
      meta: { skill: SkillDomain; level: ProficiencyLevel; context: 'professional' | 'social' | 'both' },
      scorePercent: number
    ) => {
      const lessonId = safeId(rawLessonId, 'lesson');
      const existingRec = lessonProgress[lessonId];
      const clampedScore = clampInt(scorePercent, 0, 100);
      const bestScore = existingRec ? Math.max(existingRec.bestScore, clampedScore) : clampedScore;
      const attempts = existingRec ? clampInt(existingRec.attempts + 1, 1, 1000) : 1;
      const status: 'completed' | 'in_progress' = bestScore >= 50 ? 'completed' : 'in_progress';

      const updated: LessonProgressRecord = {
        lessonId,
        ownerId: user ? user.uid : 'guest',
        skill: meta.skill,
        level: meta.level,
        context: meta.context,
        status,
        bestScore,
        attempts,
        updatedAtMs: Date.now(),
      };

      setLessonProgress((prev) => ({ ...prev, [lessonId]: updated }));

      if (user) {
        const path = `users/${user.uid}/lessonProgress/${lessonId}`;
        try {
          if (existingRec) {
            await updateDoc(doc(db, 'users', user.uid, 'lessonProgress', lessonId), {
              status,
              bestScore,
              attempts,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'users', user.uid, 'lessonProgress', lessonId), {
              lessonId,
              ownerId: user.uid,
              skill: meta.skill,
              level: meta.level,
              context: meta.context,
              status,
              bestScore,
              attempts,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
      showNotice(status === 'completed' ? 'Lesson completed' : 'Progress saved');
    },
    [lessonProgress, user, showNotice]
  );

  const cycleVocabMastery = useCallback(
    async (item: {
      vocabId: string;
      word: string;
      level: ProficiencyLevel;
      context: ContextSetting;
    }) => {
      const vocabId = safeId(item.vocabId, 'vocab');
      const existingRec = savedVocab[vocabId];
      const nextMastery: VocabMastery = !existingRec
        ? 'learning'
        : existingRec.mastery === 'learning'
        ? 'reviewing'
        : existingRec.mastery === 'reviewing'
        ? 'mastered'
        : 'learning';
      const reviewCount = existingRec ? clampInt(existingRec.reviewCount + 1, 0, 1000) : 1;

      const updated: SavedVocabRecord = {
        vocabId,
        ownerId: user ? user.uid : 'guest',
        word: item.word.slice(0, 80),
        level: item.level,
        context: item.context,
        mastery: nextMastery,
        reviewCount,
        updatedAtMs: Date.now(),
      };

      setSavedVocab((prev) => ({ ...prev, [vocabId]: updated }));

      if (user) {
        const path = `users/${user.uid}/savedVocab/${vocabId}`;
        try {
          if (existingRec) {
            await updateDoc(doc(db, 'users', user.uid, 'savedVocab', vocabId), {
              mastery: nextMastery,
              reviewCount,
              updatedAt: serverTimestamp(),
            });
          } else {
            await setDoc(doc(db, 'users', user.uid, 'savedVocab', vocabId), {
              vocabId,
              ownerId: user.uid,
              word: updated.word,
              level: item.level,
              context: item.context,
              mastery: nextMastery,
              reviewCount,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, path);
        }
      }
    },
    [savedVocab, user]
  );

  const todayKey = getTodayDateKey();
  const todayMinutes = useMemo(
    () =>
      sessions
        .filter((s) => s.dateKey === todayKey)
        .reduce((acc, s) => acc + s.durationMinutes, 0),
    [sessions, todayKey]
  );
  const todayCompleted = todayMinutes >= profile.dailyGoalMinutes || sessions.some((s) => s.dateKey === todayKey);

  const value = useMemo<LearnerContextValue>(
    () => ({
      authReady,
      user,
      isSyncing,
      authError,
      saveNotice,
      theme,
      profile: { ...profile, theme },
      sessions,
      lessonProgress,
      savedVocab,
      todayMinutes,
      todayCompleted,
      toggleTheme,
      updatePreferences,
      signInWithGoogle,
      signOutAccount,
      recordSession,
      recordLessonProgress,
      cycleVocabMastery,
      clearAuthError: () => setAuthError(null),
    }),
    [
      authReady,
      user,
      isSyncing,
      authError,
      saveNotice,
      theme,
      profile,
      sessions,
      lessonProgress,
      savedVocab,
      todayMinutes,
      todayCompleted,
      toggleTheme,
      updatePreferences,
      signInWithGoogle,
      signOutAccount,
      recordSession,
      recordLessonProgress,
      cycleVocabMastery,
    ]
  );

  return <LearnerContext.Provider value={value}>{children}</LearnerContext.Provider>;
}

export function useLearner(): LearnerContextValue {
  const ctx = useContext(LearnerContext);
  if (!ctx) {
    throw new Error('useLearner must be used inside LearnerProvider');
  }
  return ctx;
}
