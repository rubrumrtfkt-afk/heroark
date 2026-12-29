import { AthleteProfile, ResistanceBand, SetLog, WorkoutSessionLog } from '../types/training';

export interface PlancheProgressPoint {
  sessionId: string;
  date: string;
  workoutId: string;
  bestHoldSeconds: number;
  totalHoldSeconds: number;
  effectiveLoadKg: number;
  bandName: string;
  assistanceKg: number;
}

export interface FrontLeverProgressPoint {
  sessionId: string;
  date: string;
  bestHoldSeconds: number;
  totalPullups: number;
  effectiveLoadKg: number;
}

export interface FatiguePoint {
  sessionId: string;
  date: string;
  workoutId: string;
  fatigue: number;
  readiness: number;
}

export function getSetAssistanceKg(set: SetLog, bands: ResistanceBand[]): number {
  if (typeof set.assistanceKgSnapshot === 'number') {
    return set.assistanceKgSnapshot;
  }
  if (set.bandId) {
    const found = bands.find((b) => b.id === set.bandId);
    if (found) return found.assistanceKg;
  }
  return 0;
}

export function computeEffectiveLoadKg(
  bodyweightKg: number,
  assistanceKg: number,
  addedWeightKg = 0
): number {
  return Math.max(0, Math.round((bodyweightKg - assistanceKg + addedWeightKg) * 10) / 10);
}

export function getPlancheProgression(
  sessions: WorkoutSessionLog[],
  profile: AthleteProfile,
  bands: ResistanceBand[]
): PlancheProgressPoint[] {
  const completed = [...sessions]
    .filter((s) => s.status === 'completed')
    .sort((a, b) => a.date.localeCompare(b.date));

  const points: PlancheProgressPoint[] = [];

  for (const session of completed) {
    const plancheSets: Array<{ set: SetLog; assistanceKg: number; effectiveLoadKg: number }> = [];

    for (const ex of session.exercises) {
      if (ex.category !== 'planche') continue;
      for (const s of ex.sets) {
        if (typeof s.holdSeconds === 'number' && s.holdSeconds > 0) {
          const assistanceKg = getSetAssistanceKg(s, bands);
          const effectiveLoadKg = computeEffectiveLoadKg(
            profile.weightKg,
            assistanceKg,
            s.addedWeightKg ?? 0
          );
          plancheSets.push({ set: s, assistanceKg, effectiveLoadKg });
        }
      }
    }

    if (plancheSets.length === 0) continue;

    // Prioritize highest effective load (heaviest bodyweight percentage), breaking ties by longest hold
    const best = [...plancheSets].sort((a, b) => {
      if (b.effectiveLoadKg !== a.effectiveLoadKg) {
        return b.effectiveLoadKg - a.effectiveLoadKg;
      }
      return (b.set.holdSeconds ?? 0) - (a.set.holdSeconds ?? 0);
    })[0];

    const totalHoldSeconds = plancheSets.reduce((sum, item) => sum + (item.set.holdSeconds ?? 0), 0);

    points.push({
      sessionId: session.id,
      date: session.date,
      workoutId: session.workoutId,
      bestHoldSeconds: Math.round((best.set.holdSeconds ?? 0) * 10) / 10,
      totalHoldSeconds: Math.round(totalHoldSeconds * 10) / 10,
      effectiveLoadKg: best.effectiveLoadKg,
      bandName: best.set.bandNameSnapshot ?? 'Unassisted (BW)',
      assistanceKg: best.assistanceKg,
    });
  }

  return points;
}

export function getFrontLeverProgression(
  sessions: WorkoutSessionLog[],
  profile: AthleteProfile,
  bands: ResistanceBand[]
): FrontLeverProgressPoint[] {
  const completed = [...sessions]
    .filter((s) => s.status === 'completed')
    .sort((a, b) => a.date.localeCompare(b.date));

  const points: FrontLeverProgressPoint[] = [];

  for (const session of completed) {
    let bestHoldSeconds = 0;
    let totalPullups = 0;
    let bestLoad = 0;
    let hasFL = false;

    for (const ex of session.exercises) {
      if (ex.category !== 'front_lever') continue;
      for (const s of ex.sets) {
        hasFL = true;
        const hold = s.holdSeconds ?? 0;
        const reps = s.reps ?? 0;
        const assistanceKg = getSetAssistanceKg(s, bands);
        const effLoad = computeEffectiveLoadKg(profile.weightKg, assistanceKg, s.addedWeightKg ?? 0);

        if (hold > bestHoldSeconds) {
          bestHoldSeconds = hold;
          bestLoad = effLoad;
        } else if (hold === 0 && effLoad > bestLoad) {
          bestLoad = effLoad;
        }
        if (ex.exerciseName.toLowerCase().includes('pull-up') || ex.trackingMode === 'reps') {
          totalPullups += reps;
        }
      }
    }

    if (hasFL) {
      points.push({
        sessionId: session.id,
        date: session.date,
        bestHoldSeconds: Math.round(bestHoldSeconds * 10) / 10,
        totalPullups,
        effectiveLoadKg: bestLoad || profile.weightKg,
      });
    }
  }

  return points;
}

export function getCategoryDistribution(sessions: WorkoutSessionLog[]): {
  planchePct: number;
  supportingPct: number;
  frontLeverPct: number;
  totalSets: number;
} {
  let planche = 0;
  let supporting = 0;
  let frontLever = 0;

  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    for (const ex of session.exercises) {
      const count = ex.sets.length;
      if (ex.category === 'planche') planche += count;
      else if (ex.category === 'front_lever') frontLever += count;
      else supporting += count;
    }
  }

  const totalSets = planche + supporting + frontLever;
  if (totalSets === 0) {
    return { planchePct: 0, supportingPct: 0, frontLeverPct: 0, totalSets: 0 };
  }

  return {
    planchePct: Math.round((planche / totalSets) * 100),
    supportingPct: Math.round((supporting / totalSets) * 100),
    frontLeverPct: Math.round((frontLever / totalSets) * 100),
    totalSets,
  };
}

export function getFatigueTrend(sessions: WorkoutSessionLog[]): FatiguePoint[] {
  return [...sessions]
    .filter((s) => s.status === 'completed' && (typeof s.fatigue === 'number' || typeof s.readiness === 'number'))
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((s) => ({
      sessionId: s.id,
      date: s.date,
      workoutId: s.workoutId,
      fatigue: s.fatigue ?? 5,
      readiness: s.readiness ?? 3,
    }));
}

export function getBandPersonalRecords(
  sessions: WorkoutSessionLog[],
  bands: ResistanceBand[]
): Array<{ bandId: string; bandName: string; colorHex: string; assistanceKg: number; bestHoldSeconds: number; date: string; exerciseName: string }> {
  const map = new Map<
    string,
    { bandId: string; bandName: string; colorHex: string; assistanceKg: number; bestHoldSeconds: number; date: string; exerciseName: string }
  >();

  for (const session of sessions) {
    if (session.status !== 'completed') continue;
    for (const ex of session.exercises) {
      if (ex.category !== 'planche') continue;
      for (const s of ex.sets) {
        if (!s.holdSeconds || s.holdSeconds <= 0) continue;
        const bId = s.bandId ?? 'none';
        const bandDef = bands.find((b) => b.id === bId);
        const existing = map.get(bId);
        if (!existing || s.holdSeconds > existing.bestHoldSeconds) {
          map.set(bId, {
            bandId: bId,
            bandName: s.bandNameSnapshot ?? bandDef?.name ?? 'Unassisted (BW)',
            colorHex: bandDef?.colorHex ?? '#22d3ee',
            assistanceKg: getSetAssistanceKg(s, bands),
            bestHoldSeconds: Math.round(s.holdSeconds * 10) / 10,
            date: session.date,
            exerciseName: ex.exerciseName,
          });
        }
      }
    }
  }

  return Array.from(map.values()).sort((a, b) => a.assistanceKg - b.assistanceKg);
}
