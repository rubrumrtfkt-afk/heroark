import React from 'react';
import {
  AlertCircle,
  Calendar as CalendarIcon,
  CheckCircle2,
  Clock,
  Dumbbell,
  Flame,
  PauseCircle,
  Play,
  RotateCcw,
  ShieldCheck,
  Target,
} from 'lucide-react';
import { CYCLE_SLOTS } from '../data/defaults';
import { useApp } from '../context/AppContext';
import { getPlancheProgression } from '../lib/analytics';
import {
  calculateConsistency,
  getNextScheduledWorkout,
  getScheduleForDate,
  trainedYesterday,
} from '../lib/cycle';

export const DashboardView: React.FC = () => {
  const {
    state,
    today,
    startWorkout,
    resumeDraft,
    delayToday,
    undoDelay,
    setActiveScreen,
  } = useApp();

  const todayInfo = getScheduleForDate(today, state.cycleSettings, state.sessions);
  const nextWorkout = getNextScheduledWorkout(today, state.cycleSettings, state.sessions, false);
  const consistency = calculateConsistency(today, state.cycleSettings, state.sessions, 28);
  const yesterdaySession = trainedYesterday(today, state.sessions);
  const plancheSeries = getPlancheProgression(state.sessions, state.profile, state.bands);
  const latestPlanche = plancheSeries[plancheSeries.length - 1];

  const scheduledWorkout =
    todayInfo.slot.type === 'workout' && todayInfo.slot.workoutId
      ? state.workouts[todayInfo.slot.workoutId]
      : null;

  const nextWorkoutTemplate = state.workouts[nextWorkout.workoutId];

  return (
    <div className="view-stack">
      {/* Header */}
      <header className="page-header">
        <div>
          <span className="brand-kicker">HEROARK · 2027 PERIODIZATION</span>
          <h1 className="page-title">Training Command</h1>
        </div>
        <button
          type="button"
          className="cycle-day-badge"
          onClick={() => setActiveScreen('calendar')}
        >
          Day {todayInfo.cycleDay} / 8
        </button>
      </header>

      {/* Active Draft Resume Banner */}
      {state.activeDraft ? (
        <div className="draft-banner">
          <div>
            <span className="draft-kicker">WORKOUT IN PROGRESS</span>
            <strong>
              Workout {state.activeDraft.workoutId} — {state.activeDraft.workoutTitle}
            </strong>
          </div>
          <button type="button" className="btn-primary-sm" onClick={resumeDraft}>
            Resume
          </button>
        </div>
      ) : null}

      {/* Today's Hero Card */}
      <section className="hero-card">
        <div className="hero-top-row">
          <span className="date-pill">{today}</span>
          <span className={`status-badge ${todayInfo.completedSession ? 'done' : todayInfo.slot.type}`}>
            {todayInfo.completedSession
              ? 'Completed Today'
              : todayInfo.isBeforeStart
                ? 'Pre-Cycle'
                : todayInfo.slot.type === 'workout'
                  ? `Cycle Day ${todayInfo.cycleDay}`
                  : todayInfo.isExtraRest
                    ? 'Shifted Rest'
                    : `Rest Day (${todayInfo.cycleDay}/8)`}
          </span>
        </div>

        {todayInfo.isBeforeStart ? (
          <div className="hero-body">
            <h2>Cycle Starts on {state.cycleSettings.cycleStartDate}</h2>
            <p className="hero-sub">
              Your 8-day periodization cycle begins in{' '}
              <strong>{nextWorkout.daysUntil} day{nextWorkout.daysUntil === 1 ? '' : 's'}</strong> with{' '}
              {nextWorkout.label}.
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveScreen('settings')}
              >
                Adjust Cycle Start Date
              </button>
            </div>
          </div>
        ) : todayInfo.completedSession ? (
          <div className="hero-body">
            <div className="completed-check">
              <CheckCircle2 size={24} />
              <h2>Workout {todayInfo.completedSession.workoutId} Complete</h2>
            </div>
            <p className="hero-sub">
              {todayInfo.completedSession.workoutTitle} logged (
              {todayInfo.completedSession.exercises.reduce((s, e) => s + e.sets.length, 0)} sets · Fatigue{' '}
              {todayInfo.completedSession.fatigue ?? '-'}/10). Recovery day tomorrow!
            </p>
          </div>
        ) : scheduledWorkout ? (
          <div className="hero-body">
            <span className="workout-code-label" style={{ color: scheduledWorkout.accentColor }}>
              TODAY&apos;S SESSION · WORKOUT {scheduledWorkout.code}
            </span>
            <h2>{scheduledWorkout.title}</h2>
            <p className="hero-sub">{scheduledWorkout.subtitle}</p>

            {yesterdaySession ? (
              <div className="warning-banner">
                <AlertCircle size={16} />
                <span>
                  You logged Workout {yesterdaySession.workoutId} yesterday. Consider resting today to keep 1 rest day between sessions.
                </span>
              </div>
            ) : null}

            <div className="exercise-preview-list">
              {scheduledWorkout.exercises.map((ex, i) => (
                <div key={ex.id} className="preview-row">
                  <span className="preview-idx">{i + 1}</span>
                  <span className="preview-name">{ex.name}</span>
                  <span className="preview-target">
                    {ex.targetSets}×
                    {ex.targetHoldSeconds
                      ? `${ex.targetHoldSeconds}s`
                      : `${ex.targetReps ?? ''}r`}
                  </span>
                </div>
              ))}
            </div>

            <div className="hero-actions">
              <button
                type="button"
                className="btn-primary btn-full"
                onClick={() => startWorkout(scheduledWorkout.id, today)}
              >
                <Play size={18} fill="currentColor" />
                <span>Start Workout {scheduledWorkout.code}</span>
              </button>
              <button
                type="button"
                className="btn-ghost btn-full"
                onClick={() => delayToday(today)}
              >
                <PauseCircle size={17} />
                <span>Need Extra Rest (Shift Cycle +1 Day)</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="hero-body">
            <span className="workout-code-label rest-accent">
              <ShieldCheck size={15} /> {todayInfo.isExtraRest ? 'EXTRA RECOVERY DAY' : 'SCHEDULED RECOVERY DAY'}
            </span>
            <h2>Rest & Tendon Recovery</h2>
            <p className="hero-sub">
              Straight-arm connective tissue recovers slower than muscle. Hydrate, sleep, and stay light on the wrists today.
            </p>
            <div className="hero-actions">
              {todayInfo.isExtraRest ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => undoDelay(today)}
                >
                  <RotateCcw size={16} /> Undo Extra Rest Shift
                </button>
              ) : null}
              <button
                type="button"
                className="btn-ghost"
                onClick={() => startWorkout(nextWorkout.workoutId, today)}
              >
                <Dumbbell size={16} /> Train Next ({nextWorkout.workoutId}) Early
              </button>
            </div>
          </div>
        )}
      </section>

      {/* Next Workout & Consistency KPIs */}
      <section className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-header">
            <CalendarIcon size={16} className="accent-icon" />
            <span>Next Workout</span>
          </div>
          <div className="kpi-main">
            <strong>
              {nextWorkout.daysUntil === 1
                ? 'Tomorrow'
                : `In ${nextWorkout.daysUntil} days`}
            </strong>
            <span className="kpi-sub" style={{ color: nextWorkoutTemplate.accentColor }}>
              {nextWorkout.workoutId}: {nextWorkoutTemplate.title}
            </span>
            <span className="kpi-date">{nextWorkout.date}</span>
          </div>
        </div>

        <div className="kpi-card">
          <div className="kpi-header">
            <Flame size={16} className="accent-icon" />
            <span>Consistency (28d)</span>
          </div>
          <div className="kpi-main">
            <strong>{consistency.percentage}%</strong>
            <span className="kpi-sub">
              {consistency.completedCount}/{consistency.scheduledCount} sessions
            </span>
            <span className="kpi-date">Streak: {consistency.streakWorkouts} workouts</span>
          </div>
        </div>
      </section>

      {/* 8-Day Cycle Strip */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>Continuous 8-Day Cycle</h3>
          <button
            type="button"
            className="btn-link"
            onClick={() => setActiveScreen('calendar')}
          >
            Open Calendar
          </button>
        </div>
        <div className="cycle-strip">
          {([1, 2, 3, 4, 5, 6, 7, 8] as const).map((dayNum) => {
            const slot = CYCLE_SLOTS[dayNum];
            const isCurrent = !todayInfo.isBeforeStart && todayInfo.cycleDay === dayNum;
            return (
              <div
                key={dayNum}
                className={`cycle-cell ${slot.type} ${isCurrent ? 'current' : ''}`}
              >
                <span className="cell-day">D{dayNum}</span>
                <span className="cell-code">
                  {slot.workoutId ? slot.workoutId : 'R'}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* Planche Road & Athlete Priorities */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <Target size={16} className="accent-icon" /> 2027 Full Planche Goal
          </h3>
          <button
            type="button"
            className="btn-link"
            onClick={() => setActiveScreen('analytics')}
          >
            View Charts
          </button>
        </div>

        <div className="goal-summary-row">
          <div>
            <span className="goal-lbl">Latest Planche Best</span>
            <strong className="goal-val">
              {latestPlanche
                ? `${latestPlanche.bestHoldSeconds}s @ ${latestPlanche.effectiveLoadKg}kg`
                : 'No sets logged yet'}
            </strong>
            <span className="goal-meta">
              {latestPlanche
                ? `${latestPlanche.bandName} (${latestPlanche.date})`
                : `Target: ${state.profile.weightKg}kg unassisted Full Planche`}
            </span>
          </div>
          <div className="priority-bars">
            <div className="prio-item">
              <span>Planche</span>
              <strong>{state.profile.priorities.planche}%</strong>
            </div>
            <div className="prio-item">
              <span>Support</span>
              <strong>{state.profile.priorities.supporting}%</strong>
            </div>
            <div className="prio-item">
              <span>Front Lever</span>
              <strong>{state.profile.priorities.frontLever}%</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start Any Workout */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <Clock size={16} className="accent-icon" /> All 4 Cycle Workouts
          </h3>
        </div>
        <div className="quick-workouts-grid">
          {(['A', 'B', 'C', 'D'] as const).map((wId) => {
            const w = state.workouts[wId];
            return (
              <button
                key={wId}
                type="button"
                className="quick-workout-tile"
                onClick={() => startWorkout(wId, today)}
              >
                <span className="tile-code" style={{ color: w.accentColor }}>
                  {w.code}
                </span>
                <span className="tile-title">{w.title}</span>
                <span className="tile-meta">{w.exercises.length} exercises</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
