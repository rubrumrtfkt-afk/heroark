import React, { useEffect, useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  Clock,
  Flame,
  Info,
  Minus,
  Plus,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { computeEffectiveLoadKg } from '../lib/analytics';
import { FormQuality, JointStatus, SetLog } from '../types/training';
import { formatMmSs, RestTimerBar } from './RestTimerBar';
import { StaticHoldStopwatch } from './StaticHoldStopwatch';

export const WorkoutExecution: React.FC = () => {
  const {
    state,
    updateDraft,
    discardDraft,
    completeWorkout,
    setActiveScreen,
  } = useApp();

  const draft = state.activeDraft;
  const template = draft ? state.workouts[draft.workoutId] : null;
  const activeBands = useMemo(
    () => state.bands.filter((b) => !b.archived).sort((a, b) => a.assistanceKg - b.assistanceKg),
    [state.bands]
  );

  const [exerciseIdx, setExerciseIdx] = useState(0);
  const [holdSeconds, setHoldSeconds] = useState<number>(5);
  const [reps, setReps] = useState<number>(3);
  const [selectedBandId, setSelectedBandId] = useState<string>('red');
  const [addedWeightKg, setAddedWeightKg] = useState<number>(0);
  const [rpe, setRpe] = useState<number>(8);
  const [quality, setQuality] = useState<FormQuality>('clean');
  const [setNotes, setSetNotes] = useState<string>('');
  const [showCues, setShowCues] = useState<boolean>(true);

  const [restEndTimeMs, setRestEndTimeMs] = useState<number | null>(null);
  const [restTotalSec, setRestTotalSec] = useState<number>(180);

  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [showFinishModal, setShowFinishModal] = useState<boolean>(false);
  const [fatigue, setFatigue] = useState<number>(6);
  const [jointStatus, setJointStatus] = useState<JointStatus>(draft?.jointStatus ?? 'none');
  const [sessionNotes, setSessionNotes] = useState<string>(draft?.notes ?? '');
  const [confirmDiscard, setConfirmDiscard] = useState<boolean>(false);

  // Elapsed workout timer
  useEffect(() => {
    if (!draft) return;
    const startMs = Date.parse(draft.startedAt);
    const updateClock = () => {
      const secs = Math.max(0, Math.floor((Date.now() - startMs) / 1000));
      setElapsedSec(secs);
    };
    updateClock();
    const id = window.setInterval(updateClock, 1000);
    return () => window.clearInterval(id);
  }, [draft?.id, draft?.startedAt]);

  const currentExerciseTemplate = template?.exercises[exerciseIdx];
  const currentExerciseLog = draft?.exercises[exerciseIdx];

  // Lookup previous completed session's sets for this exercise
  const previousExerciseData = useMemo(() => {
    if (!currentExerciseTemplate) return null;
    for (const sess of state.sessions) {
      if (sess.status !== 'completed') continue;
      const found = sess.exercises.find((e) => e.exerciseId === currentExerciseTemplate.id);
      if (found && found.sets.length > 0) {
        return { date: sess.date, sets: found.sets };
      }
    }
    return null;
  }, [state.sessions, currentExerciseTemplate]);

  // Smart pre-fill when switching exercises
  useEffect(() => {
    if (!currentExerciseTemplate) return;
    const loggedSets = currentExerciseLog?.sets ?? [];
    const lastLogged = loggedSets[loggedSets.length - 1];
    const prevBest = previousExerciseData?.sets[0];

    if (currentExerciseTemplate.trackingMode !== 'reps') {
      setHoldSeconds(
        lastLogged?.holdSeconds ??
          prevBest?.holdSeconds ??
          currentExerciseTemplate.targetHoldSeconds ??
          5
      );
    }
    if (currentExerciseTemplate.trackingMode !== 'hold') {
      setReps(lastLogged?.reps ?? prevBest?.reps ?? currentExerciseTemplate.targetReps ?? 3);
    }
    if (currentExerciseTemplate.usesBand) {
      const fallbackBand =
        lastLogged?.bandId ??
        prevBest?.bandId ??
        (activeBands.find((b) => b.id === 'red')?.id ?? activeBands[0]?.id ?? 'none');
      setSelectedBandId(fallbackBand);
    } else {
      setSelectedBandId('none');
    }
    setAddedWeightKg(lastLogged?.addedWeightKg ?? prevBest?.addedWeightKg ?? 0);
    setRpe(lastLogged?.rpe ?? 8);
    setQuality('clean');
    setSetNotes('');
  }, [
    exerciseIdx,
    currentExerciseTemplate?.id,
    activeBands,
    // Intentionally omit currentExerciseLog?.sets so changing sets doesn't reset user's current tweaks unless desired
  ]);

  if (!draft || !template || !currentExerciseTemplate || !currentExerciseLog) {
    return (
      <div className="empty-state-card">
        <Activity size={36} className="accent-icon" />
        <h2>No Active Workout</h2>
        <p>Start today&apos;s scheduled workout from the Dashboard to track sets and rest intervals.</p>
        <button type="button" className="btn-primary" onClick={() => setActiveScreen('dashboard')}>
          Go to Dashboard
        </button>
      </div>
    );
  }

  const selectedBand = activeBands.find((b) => b.id === selectedBandId) ?? activeBands[0];
  const effectiveLoadKg = computeEffectiveLoadKg(
    state.profile.weightKg,
    currentExerciseTemplate.usesBand ? selectedBand?.assistanceKg ?? 0 : 0,
    currentExerciseTemplate.usesAddedWeight ? addedWeightKg : 0
  );

  const totalSetsLogged = draft.exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

  const handleLogSet = () => {
    const nextSetNumber = currentExerciseLog.sets.length + 1;
    const bandForSet = currentExerciseTemplate.usesBand ? selectedBand : undefined;

    const newSet: SetLog = {
      id: `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      setNumber: nextSetNumber,
      holdSeconds:
        currentExerciseTemplate.trackingMode === 'hold' ||
        currentExerciseTemplate.trackingMode === 'hold_and_reps'
          ? Math.max(0.5, Math.round(holdSeconds * 10) / 10)
          : undefined,
      reps:
        currentExerciseTemplate.trackingMode === 'reps' ||
        currentExerciseTemplate.trackingMode === 'hold_and_reps'
          ? Math.max(1, Math.round(reps))
          : undefined,
      bandId: bandForSet?.id,
      bandNameSnapshot: bandForSet?.name,
      assistanceKgSnapshot: bandForSet?.assistanceKg,
      addedWeightKg: currentExerciseTemplate.usesAddedWeight ? addedWeightKg : undefined,
      rpe,
      quality,
      notes: setNotes.trim() || undefined,
      completedAt: new Date().toISOString(),
    };

    const updatedExercises = draft.exercises.map((ex, idx) =>
      idx === exerciseIdx ? { ...ex, sets: [...ex.sets, newSet] } : ex
    );

    updateDraft({
      ...draft,
      durationSeconds: elapsedSec,
      exercises: updatedExercises,
    });

    setSetNotes('');

    if (state.cycleSettings.autoStartRestTimer) {
      const restSec = currentExerciseTemplate.restSeconds;
      setRestTotalSec(restSec);
      setRestEndTimeMs(Date.now() + restSec * 1000);
    }
  };

  const handleDeleteSet = (setId: string) => {
    const updatedExercises = draft.exercises.map((ex, idx) => {
      if (idx !== exerciseIdx) return ex;
      const remaining = ex.sets
        .filter((s) => s.id !== setId)
        .map((s, i) => ({ ...s, setNumber: i + 1 }));
      return { ...ex, sets: remaining };
    });

    updateDraft({
      ...draft,
      exercises: updatedExercises,
    });
  };

  const handleAdjustRest = (deltaSec: number) => {
    setRestEndTimeMs((prev) => {
      if (!prev) return null;
      const next = prev + deltaSec * 1000;
      if (deltaSec > 0) setRestTotalSec((t) => t + deltaSec);
      return Math.max(Date.now() + 1000, next);
    });
  };

  const handleFinishSession = () => {
    completeWorkout({
      ...draft,
      durationSeconds: elapsedSec,
      fatigue,
      jointStatus,
      notes: sessionNotes.trim() || undefined,
    });
    setShowFinishModal(false);
  };

  return (
    <div className="execution-shell">
      {/* Top Bar */}
      <header className="exec-header">
        <button
          type="button"
          className="btn-icon-muted"
          onClick={() => setActiveScreen('dashboard')}
          aria-label="Back to dashboard (draft stays saved)"
        >
          <ArrowLeft size={20} />
        </button>

        <div className="exec-title-block">
          <div className="exec-badge-row">
            <span className="workout-pill" style={{ borderColor: template.accentColor, color: template.accentColor }}>
              Workout {template.code}
            </span>
            <span className="exec-clock">
              <Clock size={13} /> {formatMmSs(elapsedSec)}
            </span>
          </div>
          <h1 className="exec-title">{template.title}</h1>
        </div>

        <button
          type="button"
          className="btn-finish-top"
          onClick={() => setShowFinishModal(true)}
        >
          Finish
        </button>
      </header>

      {/* Readiness & Quick Rest Trigger */}
      <div className="readiness-strip">
        <div className="readiness-group">
          <span className="strip-label">Readiness:</span>
          {[1, 2, 3, 4, 5].map((lvl) => (
            <button
              key={lvl}
              type="button"
              className={`mini-pill ${draft.readiness === lvl ? 'active' : ''}`}
              onClick={() => updateDraft({ ...draft, readiness: lvl })}
            >
              {lvl}
            </button>
          ))}
        </div>
        <button
          type="button"
          className="btn-manual-rest"
          onClick={() => {
            setRestTotalSec(currentExerciseTemplate.restSeconds);
            setRestEndTimeMs(Date.now() + currentExerciseTemplate.restSeconds * 1000);
          }}
        >
          Start {formatMmSs(currentExerciseTemplate.restSeconds)} Rest
        </button>
      </div>

      {/* Exercise Stepper Tabs */}
      <nav className="exercise-tabs" aria-label="Workout exercises">
        {template.exercises.map((ex, idx) => {
          const doneCount = draft.exercises[idx]?.sets.length ?? 0;
          const isComplete = doneCount >= ex.targetSets;
          return (
            <button
              key={ex.id}
              type="button"
              className={`ex-tab ${idx === exerciseIdx ? 'active' : ''} ${isComplete ? 'completed' : ''}`}
              onClick={() => setExerciseIdx(idx)}
            >
              <span className="ex-tab-num">{idx + 1}</span>
              <span className="ex-tab-count">
                {doneCount}/{ex.targetSets}
              </span>
            </button>
          );
        })}
      </nav>

      {/* Sticky / Active Rest Timer */}
      <RestTimerBar
        endTimeMs={restEndTimeMs}
        totalDurationSec={restTotalSec}
        soundEnabled={state.cycleSettings.soundEnabled}
        vibrationEnabled={state.cycleSettings.vibrationEnabled}
        onAdjustSeconds={handleAdjustRest}
        onDismiss={() => setRestEndTimeMs(null)}
      />

      {/* Current Exercise Card */}
      <section className="exercise-card">
        <div className="ex-card-top">
          <div>
            <span className={`category-tag cat-${currentExerciseTemplate.category}`}>
              {currentExerciseTemplate.category === 'planche'
                ? 'Planche Focus'
                : currentExerciseTemplate.category === 'front_lever'
                  ? 'Front Lever'
                  : 'Supporting'}
            </span>
            <h2 className="ex-name">{currentExerciseTemplate.name}</h2>
          </div>
          <button
            type="button"
            className="btn-icon-muted"
            onClick={() => setShowCues((v) => !v)}
            aria-label="Toggle coaching cues"
          >
            <Info size={18} />
          </button>
        </div>

        <div className="ex-targets-row">
          <span>
            Target: <strong>{currentExerciseTemplate.targetSets} sets</strong>
          </span>
          {currentExerciseTemplate.targetHoldSeconds ? (
            <span>
              Hold:{' '}
              <strong>
                {currentExerciseTemplate.targetHoldSeconds}
                {currentExerciseTemplate.targetHoldMaxSeconds
                  ? `–${currentExerciseTemplate.targetHoldMaxSeconds}`
                  : ''}
                s
              </strong>
            </span>
          ) : null}
          {currentExerciseTemplate.targetReps ? (
            <span>
              Reps:{' '}
              <strong>
                {currentExerciseTemplate.targetReps}
                {currentExerciseTemplate.targetRepsMax
                  ? `–${currentExerciseTemplate.targetRepsMax}`
                  : ''}
              </strong>
            </span>
          ) : null}
          <span>
            Rest: <strong>{formatMmSs(currentExerciseTemplate.restSeconds)}</strong>
          </span>
        </div>

        {showCues ? <p className="ex-cues">{currentExerciseTemplate.cues}</p> : null}

        {previousExerciseData ? (
          <div className="prev-ref-box">
            <span className="prev-ref-label">Last ({previousExerciseData.date}):</span>
            <span className="prev-ref-values">
              {previousExerciseData.sets
                .slice(0, 3)
                .map((s) => {
                  const holdStr = s.holdSeconds ? `${s.holdSeconds}s` : '';
                  const repStr = s.reps ? `${s.reps}r` : '';
                  const bandStr =
                    s.assistanceKgSnapshot && s.assistanceKgSnapshot > 0
                      ? ` (-${s.assistanceKgSnapshot}kg)`
                      : s.bandId === 'none'
                        ? ' (BW)'
                        : '';
                  return `${holdStr}${holdStr && repStr ? '×' : ''}${repStr}${bandStr}`;
                })
                .join(' · ')}
            </span>
          </div>
        ) : null}
      </section>

      {/* Static Hold Stopwatch */}
      {currentExerciseTemplate.trackingMode === 'hold' ||
      currentExerciseTemplate.trackingMode === 'hold_and_reps' ? (
        <StaticHoldStopwatch
          countdownEnabled={state.cycleSettings.countdownBeforeHold}
          soundEnabled={state.cycleSettings.soundEnabled}
          vibrationEnabled={state.cycleSettings.vibrationEnabled}
          targetHoldSeconds={currentExerciseTemplate.targetHoldSeconds}
          onApplySeconds={(secs) => setHoldSeconds(secs)}
        />
      ) : null}

      {/* Per-Set Input Logger */}
      <section className="set-logger-card">
        <div className="logger-title-row">
          <h3>Set #{currentExerciseLog.sets.length + 1}</h3>
          <span className="effective-load-pill">
            Effective Load: <strong>{effectiveLoadKg} kg</strong> / {state.profile.weightKg} kg BW
          </span>
        </div>

        {/* Resistance Band Picker */}
        {currentExerciseTemplate.usesBand ? (
          <div className="field-block">
            <label className="field-label">Resistance Band Assistance</label>
            <div className="band-grid">
              {activeBands.map((band) => (
                <button
                  key={band.id}
                  type="button"
                  className={`band-chip ${selectedBandId === band.id ? 'selected' : ''}`}
                  onClick={() => setSelectedBandId(band.id)}
                >
                  <span className="band-dot" style={{ backgroundColor: band.colorHex }} />
                  <span className="band-chip-name">{band.name.split('—')[0].trim()}</span>
                  <span className="band-chip-kg">
                    {band.assistanceKg === 0 ? '0 kg' : `-${band.assistanceKg} kg`}
                  </span>
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {/* Hold & Reps Steppers */}
        <div className="metrics-input-grid">
          {currentExerciseTemplate.trackingMode === 'hold' ||
          currentExerciseTemplate.trackingMode === 'hold_and_reps' ? (
            <div className="stepper-box">
              <label htmlFor="hold-input" className="field-label">
                Hold Duration (s)
              </label>
              <div className="stepper-controls">
                <button
                  type="button"
                  className="btn-stepper"
                  onClick={() => setHoldSeconds((v) => Math.max(0.5, Math.round((v - 0.5) * 10) / 10))}
                  aria-label="Decrease hold seconds"
                >
                  <Minus size={18} />
                </button>
                <input
                  id="hold-input"
                  type="number"
                  step="0.5"
                  min="0.5"
                  className="stepper-input"
                  value={holdSeconds}
                  onChange={(e) => setHoldSeconds(Math.max(0, Number(e.target.value)))}
                />
                <button
                  type="button"
                  className="btn-stepper"
                  onClick={() => setHoldSeconds((v) => Math.round((v + 0.5) * 10) / 10)}
                  aria-label="Increase hold seconds"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          ) : null}

          {currentExerciseTemplate.trackingMode === 'reps' ||
          currentExerciseTemplate.trackingMode === 'hold_and_reps' ? (
            <div className="stepper-box">
              <label htmlFor="reps-input" className="field-label">
                Reps
              </label>
              <div className="stepper-controls">
                <button
                  type="button"
                  className="btn-stepper"
                  onClick={() => setReps((v) => Math.max(1, v - 1))}
                  aria-label="Decrease reps"
                >
                  <Minus size={18} />
                </button>
                <input
                  id="reps-input"
                  type="number"
                  min="1"
                  className="stepper-input"
                  value={reps}
                  onChange={(e) => setReps(Math.max(1, Number(e.target.value)))}
                />
                <button
                  type="button"
                  className="btn-stepper"
                  onClick={() => setReps((v) => v + 1)}
                  aria-label="Increase reps"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          ) : null}

          {currentExerciseTemplate.usesAddedWeight ? (
            <div className="stepper-box">
              <label htmlFor="weight-input" className="field-label">
                Added Weight (kg)
              </label>
              <div className="stepper-controls">
                <button
                  type="button"
                  className="btn-stepper"
                  onClick={() => setAddedWeightKg((v) => Math.max(0, v - 2.5))}
                  aria-label="Decrease added weight"
                >
                  <Minus size={18} />
                </button>
                <input
                  id="weight-input"
                  type="number"
                  step="1.25"
                  min="0"
                  className="stepper-input"
                  value={addedWeightKg}
                  onChange={(e) => setAddedWeightKg(Math.max(0, Number(e.target.value)))}
                />
                <button
                  type="button"
                  className="btn-stepper"
                  onClick={() => setAddedWeightKg((v) => v + 2.5)}
                  aria-label="Increase added weight"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>
          ) : null}
        </div>

        {/* RPE & Form Quality */}
        <div className="rpe-quality-grid">
          <div className="field-block">
            <label className="field-label">RPE (Effort: {rpe}/10)</label>
            <div className="pill-row">
              {[6, 7, 8, 9, 10].map((val) => (
                <button
                  key={val}
                  type="button"
                  className={`rpe-pill ${rpe === val ? 'active' : ''}`}
                  onClick={() => setRpe(val)}
                >
                  {val}
                </button>
              ))}
            </div>
          </div>

          <div className="field-block">
            <label className="field-label">Form Quality</label>
            <div className="pill-row">
              {(['clean', 'shaky', 'failed'] as FormQuality[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  className={`quality-pill quality-${q} ${quality === q ? 'active' : ''}`}
                  onClick={() => setQuality(q)}
                >
                  {q === 'clean' ? 'Clean' : q === 'shaky' ? 'Shaky' : 'Failed'}
                </button>
              ))}
            </div>
          </div>
        </div>

        <input
          type="text"
          className="note-input"
          placeholder="Optional set note (e.g., scapulae stayed protracted)"
          value={setNotes}
          onChange={(e) => setSetNotes(e.target.value)}
        />

        <button type="button" className="btn-log-set" onClick={handleLogSet}>
          <CheckCircle2 size={20} />
          <span>Log Set #{currentExerciseLog.sets.length + 1}</span>
        </button>
      </section>

      {/* Logged Sets List */}
      <section className="logged-sets-card">
        <div className="logged-sets-header">
          <h3>
            Logged Sets ({currentExerciseLog.sets.length}/{currentExerciseTemplate.targetSets})
          </h3>
          {exerciseIdx < template.exercises.length - 1 ? (
            <button
              type="button"
              className="btn-next-ex"
              onClick={() => setExerciseIdx((i) => Math.min(template.exercises.length - 1, i + 1))}
            >
              Next Exercise <ChevronRight size={16} />
            </button>
          ) : (
            <button type="button" className="btn-next-ex" onClick={() => setShowFinishModal(true)}>
              Review & Finish <ChevronRight size={16} />
            </button>
          )}
        </div>

        {currentExerciseLog.sets.length === 0 ? (
          <p className="muted-empty">No sets logged yet for this exercise.</p>
        ) : (
          <div className="sets-list">
            {currentExerciseLog.sets.map((s) => {
              const eff = computeEffectiveLoadKg(
                state.profile.weightKg,
                s.assistanceKgSnapshot ?? 0,
                s.addedWeightKg ?? 0
              );
              return (
                <div key={s.id} className="logged-set-row">
                  <div className="set-row-main">
                    <span className="set-num-badge">#{s.setNumber}</span>
                    <span className="set-metric">
                      {s.holdSeconds ? `${s.holdSeconds}s` : ''}
                      {s.holdSeconds && s.reps ? ' · ' : ''}
                      {s.reps ? `${s.reps} reps` : ''}
                    </span>
                    {s.bandNameSnapshot ? (
                      <span className="set-band-tag">{s.bandNameSnapshot.split('—')[0].trim()}</span>
                    ) : null}
                    {s.addedWeightKg ? (
                      <span className="set-band-tag">+{s.addedWeightKg} kg</span>
                    ) : null}
                  </div>
                  <div className="set-row-meta">
                    <span className="set-eff">{eff}kg</span>
                    <span className="set-rpe">RPE {s.rpe}</span>
                    <span className={`quality-dot quality-${s.quality}`}>{s.quality}</span>
                    <button
                      type="button"
                      className="btn-delete-set"
                      onClick={() => handleDeleteSet(s.id)}
                      aria-label={`Delete set ${s.setNumber}`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Discard Draft */}
      <div className="exec-footer-danger">
        {!confirmDiscard ? (
          <button type="button" className="btn-text-danger" onClick={() => setConfirmDiscard(true)}>
            Discard Workout Draft
          </button>
        ) : (
          <div className="confirm-discard-row">
            <span>Discard all {totalSetsLogged} logged sets?</span>
            <button type="button" className="btn-danger-sm" onClick={discardDraft}>
              Yes, Discard
            </button>
            <button type="button" className="btn-ghost-sm" onClick={() => setConfirmDiscard(false)}>
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Finish Session Modal */}
      {showFinishModal ? (
        <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Complete workout">
          <div className="modal-card">
            <div className="modal-header">
              <h2>
                <Flame size={20} className="accent-icon" /> Complete Workout {template.code}
              </h2>
            </div>

            <div className="summary-stats-grid">
              <div className="summary-stat">
                <span className="stat-val">{totalSetsLogged}</span>
                <span className="stat-lbl">Sets Logged</span>
              </div>
              <div className="summary-stat">
                <span className="stat-val">{formatMmSs(elapsedSec)}</span>
                <span className="stat-lbl">Duration</span>
              </div>
            </div>

            {totalSetsLogged === 0 ? (
              <div className="warning-banner">
                <AlertTriangle size={16} /> You haven&apos;t logged any sets yet.
              </div>
            ) : null}

            <div className="field-block">
              <label htmlFor="fatigue-range" className="field-label">
                Session Fatigue: <strong>{fatigue}/10</strong>
              </label>
              <input
                id="fatigue-range"
                type="range"
                min="1"
                max="10"
                value={fatigue}
                onChange={(e) => setFatigue(Number(e.target.value))}
                className="range-slider"
              />
              <div className="range-labels">
                <span>Fresh (1)</span>
                <span>Optimal (6)</span>
                <span>Drained (10)</span>
              </div>
            </div>

            <div className="field-block">
              <label className="field-label">Joint Comfort After Session</label>
              <div className="pill-row wrap">
                {(['none', 'wrist', 'shoulder', 'elbow', 'lower_back'] as JointStatus[]).map((j) => (
                  <button
                    key={j}
                    type="button"
                    className={`mini-pill ${jointStatus === j ? 'active' : ''}`}
                    onClick={() => setJointStatus(j)}
                  >
                    {j === 'none' ? 'No Pain' : j.replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            <div className="field-block">
              <label htmlFor="session-notes" className="field-label">
                Session Notes
              </label>
              <textarea
                id="session-notes"
                rows={3}
                className="note-textarea"
                placeholder="How did planche protraction & front lever feel today?"
                value={sessionNotes}
                onChange={(e) => setSessionNotes(e.target.value)}
              />
            </div>

            <div className="modal-actions">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => setShowFinishModal(false)}
              >
                Keep Training
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={handleFinishSession}
              >
                Save to History
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
};
