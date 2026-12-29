import { describe, expect, it } from 'vitest';
import { createInitialState } from '../data/defaults';
import {
  computeEffectiveLoadKg,
  getBandPersonalRecords,
  getPlancheProgression,
} from '../lib/analytics';
import { createBackupPayload, parseAndValidateBackup } from '../lib/storage';
import { WorkoutSessionLog } from '../types/training';

describe('Resistance bands, analytics, and backup serialization', () => {
  it('computes effective bodyweight load accurately with resistance bands', () => {
    expect(computeEffectiveLoadKg(70, 28)).toBe(42);
    expect(computeEffectiveLoadKg(70, 10)).toBe(60);
    expect(computeEffectiveLoadKg(70, 0)).toBe(70);
    expect(computeEffectiveLoadKg(70, 0, 15)).toBe(85);
  });

  it('derives Planche progression and Band PRs directly from logged sessions', () => {
    const state = createInitialState('2027-01-01');
    const session1: WorkoutSessionLog = {
      id: 'sess-1',
      date: '2027-01-01',
      cycleDay: 1,
      workoutId: 'A',
      workoutTitle: 'Planche Strength',
      startedAt: '2027-01-01T10:00:00Z',
      durationSeconds: 3200,
      fatigue: 7,
      exercises: [
        {
          exerciseId: 'a1-banded-full-planche',
          exerciseName: 'Banded Full Planche Hold',
          category: 'planche',
          trackingMode: 'hold',
          sets: [
            {
              id: 'set-1',
              setNumber: 1,
              holdSeconds: 4.5,
              bandId: 'black',
              bandNameSnapshot: 'Black — Medium',
              assistanceKgSnapshot: 18,
              rpe: 8,
              quality: 'clean',
              completedAt: '2027-01-01T10:10:00Z',
            },
          ],
        },
      ],
      status: 'completed',
    };

    const session2: WorkoutSessionLog = {
      id: 'sess-2',
      date: '2027-01-09',
      cycleDay: 1,
      workoutId: 'A',
      workoutTitle: 'Planche Strength',
      startedAt: '2027-01-09T10:00:00Z',
      durationSeconds: 3300,
      fatigue: 6,
      exercises: [
        {
          exerciseId: 'a1-banded-full-planche',
          exerciseName: 'Banded Full Planche Hold',
          category: 'planche',
          trackingMode: 'hold',
          sets: [
            {
              id: 'set-2',
              setNumber: 1,
              holdSeconds: 5.5,
              bandId: 'red',
              bandNameSnapshot: 'Red — Light',
              assistanceKgSnapshot: 10,
              rpe: 9,
              quality: 'clean',
              completedAt: '2027-01-09T10:10:00Z',
            },
          ],
        },
      ],
      status: 'completed',
    };

    const prog = getPlancheProgression([session1, session2], state.profile, state.bands);
    expect(prog).toHaveLength(2);
    expect(prog[0].effectiveLoadKg).toBe(52);
    expect(prog[1].effectiveLoadKg).toBe(60);
    expect(prog[1].bestHoldSeconds).toBe(5.5);

    const prs = getBandPersonalRecords([session1, session2], state.bands);
    expect(prs.map((p) => p.bandId)).toEqual(['red', 'black']);
  });

  it('round-trips JSON backups and rejects malformed payloads', () => {
    const initial = createInitialState('2027-01-01');
    const payload = createBackupPayload(initial);
    const json = JSON.stringify(payload);

    const restored = parseAndValidateBackup(json);
    expect(restored.cycleSettings.cycleStartDate).toBe('2027-01-01');
    expect(restored.bands.length).toBe(initial.bands.length);
    expect(restored.profile.weightKg).toBe(70);

    expect(() => parseAndValidateBackup('{"app":"OtherApp"}')).toThrow();
  });
});
