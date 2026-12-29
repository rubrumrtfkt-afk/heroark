export type AppLanguage = 'en' | 'pt-BR';

export type WorkoutId = 'A' | 'B' | 'C' | 'D';

export type CycleDayNumber = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type ExerciseCategory = 'planche' | 'front_lever' | 'supporting';

export type TrackingMode = 'hold' | 'reps' | 'hold_and_reps';

export type FormQuality = 'clean' | 'shaky' | 'failed';

export type JointStatus = 'none' | 'wrist' | 'shoulder' | 'elbow' | 'lower_back';

export interface AthleteProfile {
  name: string;
  age: number;
  weightKg: number;
  heightCm: number;
  frequencyPerCycle: number;
  restBetweenWorkoutsDays: number;
  primaryGoal: string;
  secondaryGoal: string;
  currentPlancheLevel: string;
  currentFrontLeverLevel: string;
  equipment: string;
  jointDiscomfort: string;
  priorities: {
    planche: number;
    supporting: number;
    frontLever: number;
  };
}

export interface ResistanceBand {
  id: string;
  name: string;
  colorHex: string;
  assistanceKg: number;
  description: string;
  archived?: boolean;
}

export interface ExerciseTemplate {
  id: string;
  name: string;
  category: ExerciseCategory;
  trackingMode: TrackingMode;
  usesBand: boolean;
  usesAddedWeight: boolean;
  targetSets: number;
  targetHoldSeconds?: number;
  targetHoldMaxSeconds?: number;
  targetReps?: number;
  targetRepsMax?: number;
  restSeconds: number;
  cues: string;
}

export interface WorkoutTemplate {
  id: WorkoutId;
  code: string;
  title: string;
  focus: string;
  subtitle: string;
  accentColor: string;
  estimatedMinutes: number;
  exercises: ExerciseTemplate[];
}

export interface SetLog {
  id: string;
  setNumber: number;
  holdSeconds?: number;
  reps?: number;
  bandId?: string;
  bandNameSnapshot?: string;
  assistanceKgSnapshot?: number;
  addedWeightKg?: number;
  rpe: number;
  quality: FormQuality;
  notes?: string;
  completedAt: string;
}

export interface ExerciseLog {
  exerciseId: string;
  exerciseName: string;
  category: ExerciseCategory;
  trackingMode: TrackingMode;
  sets: SetLog[];
}

export interface WorkoutSessionLog {
  id: string;
  date: string; // YYYY-MM-DD local date
  cycleDay: CycleDayNumber;
  workoutId: WorkoutId;
  workoutTitle: string;
  startedAt: string; // ISO timestamp
  completedAt?: string; // ISO timestamp
  durationSeconds: number;
  readiness?: number; // 1-5
  jointStatus?: JointStatus;
  fatigue?: number; // 1-10
  notes?: string;
  exercises: ExerciseLog[];
  status: 'in_progress' | 'completed';
}

export interface CycleSettings {
  cycleStartDate: string; // YYYY-MM-DD
  extraRestDates: string[]; // sorted unique YYYY-MM-DD dates where user pushed/rested on a workout day
  autoStartRestTimer: boolean;
  countdownBeforeHold: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  language: AppLanguage;
}

export interface HeroArkState {
  version: number;
  profile: AthleteProfile;
  cycleSettings: CycleSettings;
  bands: ResistanceBand[];
  workouts: Record<WorkoutId, WorkoutTemplate>;
  sessions: WorkoutSessionLog[];
  activeDraft: WorkoutSessionLog | null;
}

export interface HeroArkBackup extends HeroArkState {
  app: 'HeroArk';
  exportedAt: string;
}
