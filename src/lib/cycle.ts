import { CYCLE_SLOTS, CycleSlot } from '../data/defaults';
import { CycleDayNumber, CycleSettings, WorkoutId, WorkoutSessionLog } from '../types/training';

const MS_PER_DAY = 86_400_000;

/** Parse YYYY-MM-DD as UTC midnight to prevent DST off-by-one shifts. */
export function parseDateUTC(dateStr: string): number {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

export function formatUTCDate(utcMs: number): string {
  const dt = new Date(utcMs);
  const y = dt.getUTCFullYear();
  const m = String(dt.getUTCMonth() + 1).padStart(2, '0');
  const d = String(dt.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function addDays(dateStr: string, days: number): string {
  return formatUTCDate(parseDateUTC(dateStr) + days * MS_PER_DAY);
}

export function diffDays(fromDate: string, toDate: string): number {
  return Math.round((parseDateUTC(toDate) - parseDateUTC(fromDate)) / MS_PER_DAY);
}

export interface DayScheduleInfo {
  date: string;
  cycleDay: CycleDayNumber;
  slot: CycleSlot;
  isExtraRest: boolean;
  isBeforeStart: boolean;
  completedSession?: WorkoutSessionLog;
}

/**
 * Resolves what is scheduled on a given YYYY-MM-DD date under the continuous 8-day cycle.
 * Never assigns workouts to fixed weekdays. Extra rest dates shift subsequent cycle days forward
 * by 1 day each so two workouts are never stacked back-to-back.
 */
export function getScheduleForDate(
  targetDate: string,
  settings: CycleSettings,
  sessions: WorkoutSessionLog[] = []
): DayScheduleInfo {
  const completedSession = sessions.find(
    (s) => s.status === 'completed' && s.date === targetDate
  );

  const rawDiff = diffDays(settings.cycleStartDate, targetDate);
  const isBeforeStart = rawDiff < 0;

  // Count extra rest dates strictly on or after cycleStartDate and strictly before targetDate
  const extraRestSet = new Set(settings.extraRestDates);
  const isExtraRest = extraRestSet.has(targetDate);

  let extraRestBefore = 0;
  for (const restDate of extraRestSet) {
    if (restDate >= settings.cycleStartDate && restDate < targetDate) {
      extraRestBefore += 1;
    }
  }

  if (isExtraRest) {
    // On an extra rest day, the athlete rests; the cycle day that would have occurred waits for tomorrow.
    const effectiveOffset = rawDiff - extraRestBefore;
    const cycleDay = ((((effectiveOffset % 8) + 8) % 8) + 1) as CycleDayNumber;
    return {
      date: targetDate,
      cycleDay,
      slot: {
        cycleDay,
        type: 'rest',
        label: 'Extra Recovery Day (Cycle Shifted +1)',
        shortLabel: 'Rest (Shifted)',
      },
      isExtraRest: true,
      isBeforeStart,
      completedSession,
    };
  }

  const effectiveOffset = rawDiff - extraRestBefore;
  const cycleDay = ((((effectiveOffset % 8) + 8) % 8) + 1) as CycleDayNumber;

  return {
    date: targetDate,
    cycleDay,
    slot: CYCLE_SLOTS[cycleDay],
    isExtraRest: false,
    isBeforeStart,
    completedSession,
  };
}

export interface NextWorkoutInfo {
  date: string;
  daysUntil: number;
  cycleDay: CycleDayNumber;
  workoutId: WorkoutId;
  label: string;
}

/**
 * Finds the next scheduled workout starting from `fromDate` (inclusive if `includeFromDate` is true,
 * or strictly after `fromDate` when looking for the upcoming workout after today).
 */
export function getNextScheduledWorkout(
  fromDate: string,
  settings: CycleSettings,
  sessions: WorkoutSessionLog[],
  includeFromDate = false
): NextWorkoutInfo {
  const startOffset = includeFromDate ? 0 : 1;
  for (let i = startOffset; i <= 16; i += 1) {
    const candidateDate = addDays(fromDate, i);
    const info = getScheduleForDate(candidateDate, settings, sessions);
    if (!info.isBeforeStart && info.slot.type === 'workout' && info.slot.workoutId && !info.completedSession) {
      return {
        date: candidateDate,
        daysUntil: i,
        cycleDay: info.cycleDay,
        workoutId: info.slot.workoutId,
        label: info.slot.label,
      };
    }
  }
  // Fallback if cycleStartDate is far in the future
  const startInfo = getScheduleForDate(settings.cycleStartDate, settings, sessions);
  return {
    date: settings.cycleStartDate,
    daysUntil: Math.max(0, diffDays(fromDate, settings.cycleStartDate)),
    cycleDay: startInfo.cycleDay,
    workoutId: startInfo.slot.workoutId ?? 'A',
    label: startInfo.slot.label,
  };
}

/**
 * Delays the cycle from `date` by inserting an extra rest day on `date` (if it's a workout day),
 * or shifting `cycleStartDate` forward by 1 day if `date` is before/on start.
 */
export function delayCycleOnDate(date: string, settings: CycleSettings): CycleSettings {
  if (date < settings.cycleStartDate) {
    return {
      ...settings,
      cycleStartDate: addDays(settings.cycleStartDate, 1),
    };
  }
  if (settings.extraRestDates.includes(date)) {
    return settings;
  }
  const extraRestDates = [...settings.extraRestDates, date].sort();
  return {
    ...settings,
    extraRestDates,
  };
}

export function undoDelayOnDate(date: string, settings: CycleSettings): CycleSettings {
  return {
    ...settings,
    extraRestDates: settings.extraRestDates.filter((d) => d !== date),
  };
}

/**
 * Checks whether yesterday had a completed workout (to enforce the 1-rest-day recovery rule warning).
 */
export function trainedYesterday(date: string, sessions: WorkoutSessionLog[]): WorkoutSessionLog | undefined {
  const yesterday = addDays(date, -1);
  return sessions.find((s) => s.status === 'completed' && s.date === yesterday);
}

/**
 * Calculates adherence / consistency over the last N scheduled workout days up to `today`.
 */
export function calculateConsistency(
  today: string,
  settings: CycleSettings,
  sessions: WorkoutSessionLog[],
  lookbackDays = 28
): { scheduledCount: number; completedCount: number; percentage: number; streakWorkouts: number } {
  const completedDates = new Set(sessions.filter((s) => s.status === 'completed').map((s) => s.date));

  let scheduledCount = 0;
  let completedCount = 0;

  for (let i = lookbackDays - 1; i >= 0; i -= 1) {
    const d = addDays(today, -i);
    if (d < settings.cycleStartDate) continue;
    const info = getScheduleForDate(d, settings, sessions);
    if (info.slot.type === 'workout') {
      // Only count today if already completed or past days
      if (d < today || completedDates.has(d)) {
        scheduledCount += 1;
        if (completedDates.has(d)) {
          completedCount += 1;
        }
      }
    } else if (completedDates.has(d)) {
      completedCount += 1;
      scheduledCount += 1;
    }
  }

  // Current workout streak (consecutive scheduled workout opportunities completed going backwards)
  let streakWorkouts = 0;
  for (let i = 0; i <= 120; i += 1) {
    const d = addDays(today, -i);
    if (d < settings.cycleStartDate) break;
    const info = getScheduleForDate(d, settings, sessions);
    if (completedDates.has(d)) {
      streakWorkouts += 1;
    } else if (info.slot.type === 'workout' && d < today) {
      break;
    }
  }

  const percentage = scheduledCount === 0 ? 100 : Math.round((completedCount / scheduledCount) * 100);
  return { scheduledCount, completedCount, percentage, streakWorkouts };
}
