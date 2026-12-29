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
import { localizeBandName, localizeWorkout } from '../i18n/translations';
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
    language,
    t,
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
      ? localizeWorkout(state.workouts[todayInfo.slot.workoutId], language)
      : null;

  const nextWorkoutTemplate = localizeWorkout(state.workouts[nextWorkout.workoutId], language);

  const latestBandName = latestPlanche
    ? localizeBandName(
        {
          id:
            state.bands.find((b) => b.name === latestPlanche.bandName)?.id ?? 'none',
          name: latestPlanche.bandName,
        },
        language
      )
    : '';

  const draftWorkoutTitle = state.activeDraft
    ? localizeWorkout(state.workouts[state.activeDraft.workoutId], language).title
    : '';

  const completedWorkoutTitle = todayInfo.completedSession
    ? localizeWorkout(state.workouts[todayInfo.completedSession.workoutId], language).title
    : '';

  return (
    <div className="view-stack">
      {/* Header */}
      <header className="page-header">
        <div>
          <span className="brand-kicker">{t.dashboard.kicker}</span>
          <h1 className="page-title">{t.dashboard.title}</h1>
        </div>
        <button
          type="button"
          className="cycle-day-badge"
          onClick={() => setActiveScreen('calendar')}
        >
          {t.dashboard.dayOf8(todayInfo.cycleDay)}
        </button>
      </header>

      {/* Active Draft Resume Banner */}
      {state.activeDraft ? (
        <div className="draft-banner">
          <div>
            <span className="draft-kicker">{t.dashboard.draftKicker}</span>
            <strong>
              {t.dashboard.workoutLabel(state.activeDraft.workoutId)} — {draftWorkoutTitle}
            </strong>
          </div>
          <button type="button" className="btn-primary-sm" onClick={resumeDraft}>
            {t.dashboard.resume}
          </button>
        </div>
      ) : null}

      {/* Today's Hero Card */}
      <section className="hero-card">
        <div className="hero-top-row">
          <span className="date-pill">{today}</span>
          <span className={`status-badge ${todayInfo.completedSession ? 'done' : todayInfo.slot.type}`}>
            {todayInfo.completedSession
              ? t.dashboard.completedToday
              : todayInfo.isBeforeStart
                ? t.dashboard.preCycle
                : todayInfo.slot.type === 'workout'
                  ? t.dashboard.cycleDay(todayInfo.cycleDay)
                  : todayInfo.isExtraRest
                    ? t.dashboard.shiftedRest
                    : t.dashboard.restDayBadge(todayInfo.cycleDay)}
          </span>
        </div>

        {todayInfo.isBeforeStart ? (
          <div className="hero-body">
            <h2>{t.dashboard.cycleStartsOn(state.cycleSettings.cycleStartDate)}</h2>
            <p className="hero-sub">
              {t.dashboard.cycleBeginsIn(
                nextWorkout.daysUntil,
                `${t.dashboard.workoutLabel(nextWorkout.workoutId)} — ${nextWorkoutTemplate.title}`
              )}
            </p>
            <div className="hero-actions">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setActiveScreen('settings')}
              >
                {t.dashboard.adjustStartDate}
              </button>
            </div>
          </div>
        ) : todayInfo.completedSession ? (
          <div className="hero-body">
            <div className="completed-check">
              <CheckCircle2 size={24} />
              <h2>{t.dashboard.workoutCompleteTitle(todayInfo.completedSession.workoutId)}</h2>
            </div>
            <p className="hero-sub">
              {t.dashboard.workoutCompleteSub(
                completedWorkoutTitle,
                todayInfo.completedSession.exercises.reduce((s, e) => s + e.sets.length, 0),
                todayInfo.completedSession.fatigue ?? '-'
              )}
            </p>
          </div>
        ) : scheduledWorkout ? (
          <div className="hero-body">
            <span className="workout-code-label" style={{ color: scheduledWorkout.accentColor }}>
              {t.dashboard.todaysSession(scheduledWorkout.code)}
            </span>
            <h2>{scheduledWorkout.title}</h2>
            <p className="hero-sub">{scheduledWorkout.subtitle}</p>

            {yesterdaySession ? (
              <div className="warning-banner">
                <AlertCircle size={16} />
                <span>{t.dashboard.yesterdayWarning(yesterdaySession.workoutId)}</span>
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
                <span>{t.dashboard.startWorkout(scheduledWorkout.code)}</span>
              </button>
              <button
                type="button"
                className="btn-ghost btn-full"
                onClick={() => delayToday(today)}
              >
                <PauseCircle size={17} />
                <span>{t.dashboard.needExtraRest}</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="hero-body">
            <span className="workout-code-label rest-accent">
              <ShieldCheck size={15} />{' '}
              {todayInfo.isExtraRest
                ? t.dashboard.extraRecoveryBanner
                : t.dashboard.scheduledRecoveryBanner}
            </span>
            <h2>{t.dashboard.restTitle}</h2>
            <p className="hero-sub">{t.dashboard.restDesc}</p>
            <div className="hero-actions">
              {todayInfo.isExtraRest ? (
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => undoDelay(today)}
                >
                  <RotateCcw size={16} /> {t.dashboard.undoExtraRest}
                </button>
              ) : null}
              <button
                type="button"
                className="btn-ghost"
                onClick={() => startWorkout(nextWorkout.workoutId, today)}
              >
                <Dumbbell size={16} /> {t.dashboard.trainNextEarly(nextWorkout.workoutId)}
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
            <span>{t.dashboard.nextWorkout}</span>
          </div>
          <div className="kpi-main">
            <strong>
              {nextWorkout.daysUntil === 1
                ? t.dashboard.tomorrow
                : t.dashboard.inDays(nextWorkout.daysUntil)}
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
            <span>{t.dashboard.consistency28d}</span>
          </div>
          <div className="kpi-main">
            <strong>{consistency.percentage}%</strong>
            <span className="kpi-sub">
              {t.dashboard.sessionsCount(consistency.completedCount, consistency.scheduledCount)}
            </span>
            <span className="kpi-date">{t.dashboard.streakWorkouts(consistency.streakWorkouts)}</span>
          </div>
        </div>
      </section>

      {/* 8-Day Cycle Strip */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>{t.dashboard.continuousCycle}</h3>
          <button
            type="button"
            className="btn-link"
            onClick={() => setActiveScreen('calendar')}
          >
            {t.dashboard.openCalendar}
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
            <Target size={16} className="accent-icon" /> {t.dashboard.goal2027}
          </h3>
          <button
            type="button"
            className="btn-link"
            onClick={() => setActiveScreen('analytics')}
          >
            {t.dashboard.viewCharts}
          </button>
        </div>

        <div className="goal-summary-row">
          <div>
            <span className="goal-lbl">{t.dashboard.latestPlancheBest}</span>
            <strong className="goal-val">
              {latestPlanche
                ? `${latestPlanche.bestHoldSeconds}s @ ${latestPlanche.effectiveLoadKg}kg`
                : t.dashboard.noSetsLoggedYet}
            </strong>
            <span className="goal-meta">
              {latestPlanche
                ? `${latestBandName} (${latestPlanche.date})`
                : t.dashboard.targetUnassisted(state.profile.weightKg)}
            </span>
          </div>
          <div className="priority-bars">
            <div className="prio-item">
              <span>{t.dashboard.planche}</span>
              <strong>{state.profile.priorities.planche}%</strong>
            </div>
            <div className="prio-item">
              <span>{t.dashboard.support}</span>
              <strong>{state.profile.priorities.supporting}%</strong>
            </div>
            <div className="prio-item">
              <span>{t.dashboard.frontLever}</span>
              <strong>{state.profile.priorities.frontLever}%</strong>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Start Any Workout */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <Clock size={16} className="accent-icon" /> {t.dashboard.all4Workouts}
          </h3>
        </div>
        <div className="quick-workouts-grid">
          {(['A', 'B', 'C', 'D'] as const).map((wId) => {
            const w = localizeWorkout(state.workouts[wId], language);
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
                <span className="tile-meta">{t.dashboard.exercisesCount(w.exercises.length)}</span>
              </button>
            );
          })}
        </div>
      </section>
    </div>
  );
};
