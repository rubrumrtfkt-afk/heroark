import { describe, expect, it } from 'vitest';
import { createDefaultCycleSettings } from '../data/defaults';
import {
  addDays,
  calculateConsistency,
  delayCycleOnDate,
  getNextScheduledWorkout,
  getScheduleForDate,
  undoDelayOnDate,
} from '../lib/cycle';
import { WorkoutSessionLog } from '../types/training';

describe('8-day continuous training cycle', () => {
  it('cycles continuously across week/month boundaries without fixed weekdays', () => {
    const settings = createDefaultCycleSettings('2027-01-01');
    const sequence = Array.from({ length: 10 }, (_, idx) => {
      const date = addDays('2027-01-01', idx);
      const info = getScheduleForDate(date, settings, []);
      return info.slot.workoutId ?? 'Rest';
    });

    expect(sequence).toEqual(['A', 'Rest', 'B', 'Rest', 'C', 'Rest', 'D', 'Rest', 'A', 'Rest']);
  });

  it('never schedules two workouts back-to-back even across 8-day restarts', () => {
    const settings = createDefaultCycleSettings('2027-01-01');
    let prevWasWorkout = false;
    for (let i = 0; i < 365; i += 1) {
      const info = getScheduleForDate(addDays('2027-01-01', i), settings, []);
      const isWorkout = info.slot.type === 'workout';
      expect(isWorkout && prevWasWorkout).toBe(false);
      prevWasWorkout = isWorkout;
    }
  });

  it('shifts the cycle forward cleanly when extra rest is inserted', () => {
    let settings = createDefaultCycleSettings('2027-01-01');
    // Day 3 (2027-01-03) would normally be Workout B; athlete takes extra rest
    settings = delayCycleOnDate('2027-01-03', settings);

    expect(getScheduleForDate('2027-01-03', settings).slot.type).toBe('rest');
    expect(getScheduleForDate('2027-01-04', settings).slot.workoutId).toBe('B');
    expect(getScheduleForDate('2027-01-05', settings).slot.type).toBe('rest');
    expect(getScheduleForDate('2027-01-06', settings).slot.workoutId).toBe('C');

    // Undoing restores original schedule
    settings = undoDelayOnDate('2027-01-03', settings);
    expect(getScheduleForDate('2027-01-03', settings).slot.workoutId).toBe('B');
  });

  it('computes next scheduled workout and days remaining accurately', () => {
    const settings = createDefaultCycleSettings('2027-01-01');
    const nextFromDay2 = getNextScheduledWorkout('2027-01-02', settings, [], false);
    expect(nextFromDay2.workoutId).toBe('B');
    expect(nextFromDay2.daysUntil).toBe(1);
    expect(nextFromDay2.date).toBe('2027-01-03');
  });

  it('calculates consistency percentage and streak from completed sessions', () => {
    const settings = createDefaultCycleSettings('2027-01-01');
    const sessions: WorkoutSessionLog[] = [
      {
        id: 's1',
        date: '2027-01-01',
        cycleDay: 1,
        workoutId: 'A',
        workoutTitle: 'Planche Strength',
        startedAt: '2027-01-01T10:00:00Z',
        durationSeconds: 3000,
        exercises: [],
        status: 'completed',
      },
      {
        id: 's2',
        date: '2027-01-03',
        cycleDay: 3,
        workoutId: 'B',
        workoutTitle: 'Front Lever Strength',
        startedAt: '2027-01-03T10:00:00Z',
        durationSeconds: 2800,
        exercises: [],
        status: 'completed',
      },
    ];

    const stats = calculateConsistency('2027-01-04', settings, sessions, 10);
    expect(stats.scheduledCount).toBe(2);
    expect(stats.completedCount).toBe(2);
    expect(stats.percentage).toBe(100);
    expect(stats.streakWorkouts).toBe(2);
  });
});
