import React, { useMemo, useState } from 'react';
import { Award, ChevronDown, ChevronUp, History, Trash2, TrendingUp } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localizeBandName, localizeWorkout } from '../i18n/translations';
import {
  computeEffectiveLoadKg,
  getBandPersonalRecords,
  getCategoryDistribution,
  getFatigueTrend,
  getFrontLeverProgression,
  getPlancheProgression,
} from '../lib/analytics';
import { formatMmSs } from './RestTimerBar';

interface MiniLineChartProps {
  title: string;
  subtitle: string;
  emptyText: string;
  values: number[];
  labels: string[];
  unit: string;
  color: string;
  secondaryValues?: number[];
  secondaryLabel?: string;
}

const MiniLineChart: React.FC<MiniLineChartProps> = ({
  title,
  subtitle,
  emptyText,
  values,
  labels,
  unit,
  color,
  secondaryValues,
  secondaryLabel,
}) => {
  if (values.length === 0) {
    return (
      <div className="panel-card">
        <div className="panel-header">
          <div>
            <h3>{title}</h3>
            <span className="chart-sub">{subtitle}</span>
          </div>
        </div>
        <p className="muted-empty">{emptyText}</p>
      </div>
    );
  }

  const w = 320;
  const h = 130;
  const padX = 16;
  const padY = 18;
  const minVal = Math.min(...values);
  const maxVal = Math.max(...values);
  const span = maxVal - minVal || 1;

  const coords = values.map((v, i) => {
    const x =
      values.length === 1
        ? w / 2
        : padX + (i / (values.length - 1)) * (w - padX * 2);
    const y = h - padY - ((v - minVal) / span) * (h - padY * 2);
    return { x, y, v, label: labels[i], sec: secondaryValues?.[i] };
  });

  const pathD = coords
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`)
    .join(' ');

  const latest = coords[coords.length - 1];

  return (
    <div className="panel-card">
      <div className="panel-header">
        <div>
          <h3>{title}</h3>
          <span className="chart-sub">{subtitle}</span>
        </div>
        <div className="chart-latest" style={{ color }}>
          <strong>
            {latest.v}
            {unit}
          </strong>
          {latest.sec !== undefined && secondaryLabel ? (
            <span className="chart-sec">
              {latest.sec}
              {secondaryLabel}
            </span>
          ) : null}
        </div>
      </div>

      <svg viewBox={`0 0 ${w} ${h}`} className="svg-chart" role="img" aria-label={title}>
        <line x1={padX} y1={padY} x2={w - padX} y2={padY} stroke="#1f2937" strokeDasharray="3 3" />
        <line x1={padX} y1={h / 2} x2={w - padX} y2={h / 2} stroke="#1f2937" strokeDasharray="3 3" />
        <line x1={padX} y1={h - padY} x2={w - padX} y2={h - padY} stroke="#1f2937" />
        {coords.length > 1 ? (
          <path d={pathD} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
        ) : null}
        {coords.map((pt, idx) => (
          <g key={idx}>
            <circle cx={pt.x} cy={pt.y} r="4.5" fill="#0b0e14" stroke={color} strokeWidth="2.5" />
          </g>
        ))}
      </svg>

      <div className="chart-axis-labels">
        <span>{labels[0]}</span>
        <span>
          Min {minVal}
          {unit} · Max {maxVal}
          {unit}
        </span>
        <span>{labels[labels.length - 1]}</span>
      </div>
    </div>
  );
};

export const AnalyticsAndHistoryView: React.FC = () => {
  const { state, language, t, deleteSession } = useApp();
  const [expandedSessionId, setExpandedSessionId] = useState<string | null>(null);
  const [tab, setTab] = useState<'charts' | 'history'>('charts');

  const completedSessions = useMemo(
    () =>
      [...state.sessions]
        .filter((s) => s.status === 'completed')
        .sort((a, b) => b.date.localeCompare(a.date) || b.startedAt.localeCompare(a.startedAt)),
    [state.sessions]
  );

  const plancheSeries = useMemo(
    () => getPlancheProgression(state.sessions, state.profile, state.bands),
    [state.sessions, state.profile, state.bands]
  );

  const flSeries = useMemo(
    () => getFrontLeverProgression(state.sessions, state.profile, state.bands),
    [state.sessions, state.profile, state.bands]
  );

  const fatigueSeries = useMemo(() => getFatigueTrend(state.sessions), [state.sessions]);
  const dist = useMemo(() => getCategoryDistribution(state.sessions), [state.sessions]);
  const bandPRs = useMemo(
    () => getBandPersonalRecords(state.sessions, state.bands),
    [state.sessions, state.bands]
  );

  return (
    <div className="view-stack">
      <header className="page-header">
        <div>
          <span className="brand-kicker">{t.analytics.kicker}</span>
          <h1 className="page-title">{t.analytics.title}</h1>
        </div>
        <div className="segmented-toggle">
          <button
            type="button"
            className={tab === 'charts' ? 'active' : ''}
            onClick={() => setTab('charts')}
          >
            <TrendingUp size={15} /> {t.analytics.charts}
          </button>
          <button
            type="button"
            className={tab === 'history' ? 'active' : ''}
            onClick={() => setTab('history')}
          >
            <History size={15} /> {t.analytics.history(completedSessions.length)}
          </button>
        </div>
      </header>

      {tab === 'charts' ? (
        <>
          <MiniLineChart
            title={t.analytics.plancheLoadTitle}
            subtitle={t.analytics.plancheLoadSub}
            emptyText={t.analytics.logAtLeastOne}
            values={plancheSeries.map((p) => p.effectiveLoadKg)}
            labels={plancheSeries.map((p) => p.date.slice(5))}
            unit=" kg"
            color="#38bdf8"
            secondaryValues={plancheSeries.map((p) => p.bestHoldSeconds)}
            secondaryLabel="s"
          />

          <MiniLineChart
            title={t.analytics.plancheHoldTitle}
            subtitle={t.analytics.plancheHoldSub}
            emptyText={t.analytics.logAtLeastOne}
            values={plancheSeries.map((p) => p.bestHoldSeconds)}
            labels={plancheSeries.map((p) => p.date.slice(5))}
            unit="s"
            color="#a78bfa"
          />

          <MiniLineChart
            title={t.analytics.flTitle}
            subtitle={t.analytics.flSub}
            emptyText={t.analytics.logAtLeastOne}
            values={flSeries.map((p) => p.bestHoldSeconds)}
            labels={flSeries.map((p) => p.date.slice(5))}
            unit="s"
            color="#34d399"
            secondaryValues={flSeries.map((p) => p.totalPullups)}
            secondaryLabel=" pull-ups"
          />

          <MiniLineChart
            title={t.analytics.fatigueTitle}
            subtitle={t.analytics.fatigueSub}
            emptyText={t.analytics.logAtLeastOne}
            values={fatigueSeries.map((p) => p.fatigue)}
            labels={fatigueSeries.map((p) => p.date.slice(5))}
            unit="/10"
            color="#f59e0b"
          />

          {/* Resistance Band Personal Records */}
          <section className="panel-card">
            <div className="panel-header">
              <h3>
                <Award size={16} className="accent-icon" /> {t.analytics.bandPRTitle}
              </h3>
            </div>
            {bandPRs.length === 0 ? (
              <p className="muted-empty">{t.analytics.bandPREmpty}</p>
            ) : (
              <div className="pr-list">
                {bandPRs.map((pr) => (
                  <div key={pr.bandId} className="pr-row">
                    <div className="pr-left">
                      <span className="band-dot" style={{ backgroundColor: pr.colorHex }} />
                      <div>
                        <strong>
                          {localizeBandName({ id: pr.bandId, name: pr.bandName }, language)}
                        </strong>
                        <span className="pr-sub">
                          {computeEffectiveLoadKg(state.profile.weightKg, pr.assistanceKg)}{' '}
                          {t.analytics.loadSuffix} · {pr.date}
                        </span>
                      </div>
                    </div>
                    <span className="pr-score">{pr.bestHoldSeconds}s</span>
                  </div>
                ))}
              </div>
            )}
          </section>

          {/* Actual vs Target Priority Distribution */}
          <section className="panel-card">
            <div className="panel-header">
              <h3>{t.analytics.splitTitle}</h3>
              <span className="chart-sub">{t.analytics.totalSets(dist.totalSets)}</span>
            </div>
            <div className="dist-bars">
              <div className="dist-row">
                <span>{t.analytics.plancheTarget(state.profile.priorities.planche)}</span>
                <strong>{dist.planchePct}%</strong>
              </div>
              <div className="dist-track">
                <div className="dist-fill planche" style={{ width: `${dist.planchePct}%` }} />
              </div>

              <div className="dist-row">
                <span>{t.analytics.supportingTarget(state.profile.priorities.supporting)}</span>
                <strong>{dist.supportingPct}%</strong>
              </div>
              <div className="dist-track">
                <div className="dist-fill supporting" style={{ width: `${dist.supportingPct}%` }} />
              </div>

              <div className="dist-row">
                <span>{t.analytics.flTarget(state.profile.priorities.frontLever)}</span>
                <strong>{dist.frontLeverPct}%</strong>
              </div>
              <div className="dist-track">
                <div className="dist-fill fl" style={{ width: `${dist.frontLeverPct}%` }} />
              </div>
            </div>
          </section>
        </>
      ) : (
        <section className="history-stack">
          {completedSessions.length === 0 ? (
            <div className="panel-card">
              <p className="muted-empty">{t.analytics.noCompletedHistory}</p>
            </div>
          ) : (
            completedSessions.map((session) => {
              const isExpanded = expandedSessionId === session.id;
              const setCount = session.exercises.reduce((a, e) => a + e.sets.length, 0);
              const rawTemplate = state.workouts[session.workoutId];
              const localizedTemplate = rawTemplate ? localizeWorkout(rawTemplate, language) : null;
              const accent = rawTemplate?.accentColor ?? '#38bdf8';

              return (
                <article key={session.id} className="history-card">
                  <button
                    type="button"
                    className="history-summary-btn"
                    onClick={() => setExpandedSessionId(isExpanded ? null : session.id)}
                  >
                    <div>
                      <div className="history-top-meta">
                        <span className="workout-pill" style={{ borderColor: accent, color: accent }}>
                          {t.dashboard.workoutLabel(session.workoutId)}
                        </span>
                        <span className="history-date">{session.date}</span>
                        <span className="history-cycle">{t.calendar.dayOf8(session.cycleDay)}</span>
                      </div>
                      <h3 className="history-title">
                        {localizedTemplate?.title ?? session.workoutTitle}
                      </h3>
                      <p className="history-stats">
                        {setCount} {t.execution.sets} · {formatMmSs(session.durationSeconds)} ·{' '}
                        {t.analytics.fatigueLabel(session.fatigue ?? '-')}
                        {session.jointStatus && session.jointStatus !== 'none'
                          ? ` · ${t.analytics.jointPrefix} ${t.execution.joints[session.jointStatus]}`
                          : ''}
                      </p>
                    </div>
                    {isExpanded ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </button>

                  {isExpanded ? (
                    <div className="history-details">
                      {session.notes ? <p className="history-notes">&ldquo;{session.notes}&rdquo;</p> : null}
                      {session.exercises.map((ex) => {
                        const localizedExName =
                          localizedTemplate?.exercises.find((e) => e.id === ex.exerciseId)?.name ??
                          ex.exerciseName;
                        return ex.sets.length > 0 ? (
                          <div key={ex.exerciseId} className="history-ex-block">
                            <h4>{localizedExName}</h4>
                            <div className="history-sets-chips">
                              {ex.sets.map((s) => (
                                <span key={s.id} className="history-set-chip">
                                  #{s.setNumber}:{' '}
                                  {s.holdSeconds ? `${s.holdSeconds}s` : ''}
                                  {s.holdSeconds && s.reps ? ' × ' : ''}
                                  {s.reps ? `${s.reps}r` : ''}
                                  {s.assistanceKgSnapshot
                                    ? ` (-${s.assistanceKgSnapshot}kg)`
                                    : s.bandId === 'none'
                                      ? ' (BW)'
                                      : ''}
                                  {s.addedWeightKg ? ` (+${s.addedWeightKg}kg)` : ''} · RPE {s.rpe}
                                </span>
                              ))}
                            </div>
                          </div>
                        ) : null;
                      })}
                      <div className="history-footer-actions">
                        <button
                          type="button"
                          className="btn-danger-sm"
                          onClick={() => deleteSession(session.id)}
                        >
                          <Trash2 size={14} /> {t.analytics.deleteSession}
                        </button>
                      </div>
                    </div>
                  ) : null}
                </article>
              );
            })
          )}
        </section>
      )}
    </div>
  );
};
