import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { createInitialState, getTodayLocalDate } from '../data/defaults';
import { TRANSLATIONS, TranslationStrings } from '../i18n/translations';
import { delayCycleOnDate, getScheduleForDate, undoDelayOnDate } from '../lib/cycle';
import { loadAppState, parseAndValidateBackup, saveAppState } from '../lib/storage';
import {
  AppLanguage,
  AthleteProfile,
  CycleSettings,
  HeroArkState,
  ResistanceBand,
  WorkoutId,
  WorkoutSessionLog,
  WorkoutTemplate,
} from '../types/training';

interface AppContextValue {
  state: HeroArkState;
  language: AppLanguage;
  t: TranslationStrings;
  setLanguage: (lang: AppLanguage) => void;
  loaded: boolean;
  today: string;
  startWorkout: (workoutId: WorkoutId, customDate?: string) => void;
  resumeDraft: () => void;
  updateDraft: (draft: WorkoutSessionLog) => void;
  discardDraft: () => void;
  completeWorkout: (completedSession: WorkoutSessionLog) => void;
  deleteSession: (sessionId: string) => void;
  updateCycleSettings: (patch: Partial<CycleSettings>) => void;
  delayToday: (date?: string) => void;
  undoDelay: (date: string) => void;
  updateProfile: (patch: Partial<AthleteProfile>) => void;
  upsertBand: (band: ResistanceBand) => void;
  deleteBand: (bandId: string) => void;
  updateWorkoutTemplate: (workout: WorkoutTemplate) => void;
  importBackupJson: (jsonText: string) => void;
  resetAllData: () => void;
  activeScreen: 'dashboard' | 'execute' | 'calendar' | 'analytics' | 'settings';
  setActiveScreen: (screen: 'dashboard' | 'execute' | 'calendar' | 'analytics' | 'settings') => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<HeroArkState>(() => createInitialState());
  const [loaded, setLoaded] = useState(false);
  const [today, setToday] = useState(() => getTodayLocalDate());
  const [activeScreen, setActiveScreen] = useState<
    'dashboard' | 'execute' | 'calendar' | 'analytics' | 'settings'
  >('dashboard');

  useEffect(() => {
    let active = true;
    loadAppState().then((loadedState) => {
      if (!active) return;
      setState(loadedState);
      setLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Keep `today` fresh if app stays open past midnight
  useEffect(() => {
    const id = window.setInterval(() => {
      const current = getTodayLocalDate();
      setToday((prev) => (prev !== current ? current : prev));
    }, 30_000);
    return () => window.clearInterval(id);
  }, []);

  const persistState = useCallback((updater: (prev: HeroArkState) => HeroArkState) => {
    setState((prev) => {
      const next = updater(prev);
      void saveAppState(next);
      return next;
    });
  }, []);

  const startWorkout = useCallback(
    (workoutId: WorkoutId, customDate?: string) => {
      const targetDate = customDate ?? getTodayLocalDate();
      const template = state.workouts[workoutId];
      const schedule = getScheduleForDate(targetDate, state.cycleSettings, state.sessions);

      const newDraft: WorkoutSessionLog = {
        id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: targetDate,
        cycleDay: schedule.cycleDay,
        workoutId,
        workoutTitle: template.title,
        startedAt: new Date().toISOString(),
        durationSeconds: 0,
        readiness: 4,
        jointStatus: 'none',
        exercises: template.exercises.map((ex) => ({
          exerciseId: ex.id,
          exerciseName: ex.name,
          category: ex.category,
          trackingMode: ex.trackingMode,
          sets: [],
        })),
        status: 'in_progress',
      };

      persistState((prev) => ({
        ...prev,
        activeDraft: newDraft,
      }));
      setActiveScreen('execute');
    },
    [state.workouts, state.cycleSettings, state.sessions, persistState]
  );

  const resumeDraft = useCallback(() => {
    setActiveScreen('execute');
  }, []);

  const updateDraft = useCallback(
    (draft: WorkoutSessionLog) => {
      persistState((prev) => ({
        ...prev,
        activeDraft: draft,
      }));
    },
    [persistState]
  );

  const discardDraft = useCallback(() => {
    persistState((prev) => ({
      ...prev,
      activeDraft: null,
    }));
    setActiveScreen('dashboard');
  }, [persistState]);

  const completeWorkout = useCallback(
    (completedSession: WorkoutSessionLog) => {
      const finalized: WorkoutSessionLog = {
        ...completedSession,
        status: 'completed',
        completedAt: new Date().toISOString(),
      };
      persistState((prev) => ({
        ...prev,
        sessions: [
          ...prev.sessions.filter((s) => s.id !== finalized.id),
          finalized,
        ].sort((a, b) => b.date.localeCompare(a.date) || b.startedAt.localeCompare(a.startedAt)),
        activeDraft: null,
      }));
      setActiveScreen('dashboard');
    },
    [persistState]
  );

  const deleteSession = useCallback(
    (sessionId: string) => {
      persistState((prev) => ({
        ...prev,
        sessions: prev.sessions.filter((s) => s.id !== sessionId),
      }));
    },
    [persistState]
  );

  const updateCycleSettings = useCallback(
    (patch: Partial<CycleSettings>) => {
      persistState((prev) => ({
        ...prev,
        cycleSettings: { ...prev.cycleSettings, ...patch },
      }));
    },
    [persistState]
  );

  const delayToday = useCallback(
    (date?: string) => {
      const target = date ?? getTodayLocalDate();
      persistState((prev) => ({
        ...prev,
        cycleSettings: delayCycleOnDate(target, prev.cycleSettings),
      }));
    },
    [persistState]
  );

  const undoDelay = useCallback(
    (date: string) => {
      persistState((prev) => ({
        ...prev,
        cycleSettings: undoDelayOnDate(date, prev.cycleSettings),
      }));
    },
    [persistState]
  );

  const updateProfile = useCallback(
    (patch: Partial<AthleteProfile>) => {
      persistState((prev) => ({
        ...prev,
        profile: {
          ...prev.profile,
          ...patch,
          priorities: {
            ...prev.profile.priorities,
            ...(patch.priorities ?? {}),
          },
        },
      }));
    },
    [persistState]
  );

  const upsertBand = useCallback(
    (band: ResistanceBand) => {
      persistState((prev) => {
        const exists = prev.bands.some((b) => b.id === band.id);
        const bands = exists
          ? prev.bands.map((b) => (b.id === band.id ? band : b))
          : [...prev.bands, band];
        return {
          ...prev,
          bands: bands.sort((a, b) => a.assistanceKg - b.assistanceKg),
        };
      });
    },
    [persistState]
  );

  const deleteBand = useCallback(
    (bandId: string) => {
      if (bandId === 'none') return;
      persistState((prev) => ({
        ...prev,
        bands: prev.bands.filter((b) => b.id !== bandId),
      }));
    },
    [persistState]
  );

  const updateWorkoutTemplate = useCallback(
    (workout: WorkoutTemplate) => {
      persistState((prev) => ({
        ...prev,
        workouts: {
          ...prev.workouts,
          [workout.id]: workout,
        },
      }));
    },
    [persistState]
  );

  const importBackupJson = useCallback(
    (jsonText: string) => {
      const nextState = parseAndValidateBackup(jsonText);
      persistState(() => nextState);
    },
    [persistState]
  );

  const resetAllData = useCallback(() => {
    persistState(() => createInitialState());
    setActiveScreen('dashboard');
  }, [persistState]);

  const language: AppLanguage = state.cycleSettings.language ?? 'en';
  const t = TRANSLATIONS[language];

  const setLanguage = useCallback(
    (lang: AppLanguage) => {
      updateCycleSettings({ language: lang });
    },
    [updateCycleSettings]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        language,
        t,
        setLanguage,
        loaded,
        today,
        startWorkout,
        resumeDraft,
        updateDraft,
        discardDraft,
        completeWorkout,
        deleteSession,
        updateCycleSettings,
        delayToday,
        undoDelay,
        updateProfile,
        upsertBand,
        deleteBand,
        updateWorkoutTemplate,
        importBackupJson,
        resetAllData,
        activeScreen,
        setActiveScreen,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
