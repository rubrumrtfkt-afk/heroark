import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, PauseCircle, Play, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localizeWorkout } from '../i18n/translations';
import { formatUTCDate, getScheduleForDate } from '../lib/cycle';

export const CalendarView: React.FC = () => {
  const { state, language, t, today, startWorkout, delayToday, undoDelay } = useApp();

  const [year, month] = useMemo(() => {
    const [y, m] = today.split('-').map(Number);
    return [y, m - 1];
  }, [today]);

  const [viewYear, setViewYear] = useState(year);
  const [viewMonth, setViewMonth] = useState(month);
  const [selectedDate, setSelectedDate] = useState(today);

  const calendarCells = useMemo(() => {
    const firstDayWeekday = new Date(Date.UTC(viewYear, viewMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();

    const cells: Array<{ date: string; dayNum: number } | null> = [];
    for (let i = 0; i < firstDayWeekday; i += 1) {
      cells.push(null);
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      const dateStr = formatUTCDate(Date.UTC(viewYear, viewMonth, d));
      cells.push({ date: dateStr, dayNum: d });
    }
    return cells;
  }, [viewYear, viewMonth]);

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const jumpToToday = () => {
    const [y, m] = today.split('-').map(Number);
    setViewYear(y);
    setViewMonth(m - 1);
    setSelectedDate(today);
  };

  const selectedInfo = getScheduleForDate(selectedDate, state.cycleSettings, state.sessions);
  const selectedWorkout =
    selectedInfo.slot.type === 'workout' && selectedInfo.slot.workoutId
      ? localizeWorkout(state.workouts[selectedInfo.slot.workoutId], language)
      : null;

  const completedTitle = selectedInfo.completedSession
    ? localizeWorkout(state.workouts[selectedInfo.completedSession.workoutId], language).title
    : '';

  return (
    <div className="view-stack">
      <header className="page-header">
        <div>
          <span className="brand-kicker">{t.calendar.kicker}</span>
          <h1 className="page-title">{t.calendar.title}</h1>
        </div>
        <button type="button" className="btn-secondary-sm" onClick={jumpToToday}>
          {t.calendar.today}
        </button>
      </header>

      <section className="panel-card">
        <div className="cal-nav-row">
          <button type="button" className="btn-icon-muted" onClick={prevMonth} aria-label="Previous month">
            <ChevronLeft size={20} />
          </button>
          <h2 className="cal-month-title">
            {t.calendar.months[viewMonth]} {viewYear}
          </h2>
          <button type="button" className="btn-icon-muted" onClick={nextMonth} aria-label="Next month">
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="cal-weekdays">
          {t.calendar.weekdays.map((wd) => (
            <span key={wd}>{wd}</span>
          ))}
        </div>

        <div className="cal-grid">
          {calendarCells.map((cell, idx) => {
            if (!cell) {
              return <div key={`empty-${idx}`} className="cal-cell empty" />;
            }
            const info = getScheduleForDate(cell.date, state.cycleSettings, state.sessions);
            const isToday = cell.date === today;
            const isSelected = cell.date === selectedDate;
            const workoutColor =
              info.slot.workoutId ? state.workouts[info.slot.workoutId].accentColor : undefined;

            return (
              <button
                key={cell.date}
                type="button"
                className={`cal-cell ${isToday ? 'is-today' : ''} ${isSelected ? 'is-selected' : ''} ${
                  info.isBeforeStart ? 'before-start' : ''
                } ${info.completedSession ? 'has-completed' : ''}`}
                onClick={() => setSelectedDate(cell.date)}
              >
                <span className="cal-day-num">{cell.dayNum}</span>
                {info.completedSession ? (
                  <span className="cal-badge completed">
                    <Check size={10} /> {info.completedSession.workoutId}
                  </span>
                ) : info.isBeforeStart ? (
                  <span className="cal-badge muted">—</span>
                ) : info.slot.workoutId ? (
                  <span
                    className="cal-badge workout"
                    style={{ borderColor: workoutColor, color: workoutColor }}
                  >
                    {info.slot.workoutId}
                  </span>
                ) : (
                  <span className="cal-badge rest">
                    {info.isExtraRest ? 'S' : 'R'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="cal-legend">
          <span>
            <i className="legend-dot workout" /> {t.calendar.legendScheduled}
          </span>
          <span>
            <i className="legend-dot rest" /> {t.calendar.legendRest}
          </span>
          <span>
            <i className="legend-dot done" /> {t.calendar.legendDone}
          </span>
        </div>
      </section>

      {/* Selected Day Inspector */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            {selectedDate} {selectedDate === today ? t.calendar.todayTag : ''}
          </h3>
          <span className="cycle-day-badge">
            {selectedInfo.isBeforeStart
              ? t.calendar.preCycle
              : t.calendar.dayOf8(selectedInfo.cycleDay)}
          </span>
        </div>

        {selectedInfo.completedSession ? (
          <div className="selected-day-body">
            <p className="selected-title">
              {t.calendar.completedPrefix}{' '}
              {t.dashboard.workoutLabel(selectedInfo.completedSession.workoutId)} — {completedTitle}
            </p>
            <p className="hero-sub">
              {t.calendar.setsLoggedMeta(
                selectedInfo.completedSession.exercises.reduce((a, e) => a + e.sets.length, 0),
                selectedInfo.completedSession.fatigue ?? '-'
              )}
            </p>
          </div>
        ) : selectedInfo.isBeforeStart ? (
          <p className="hero-sub">{t.calendar.beforeStartMsg(state.cycleSettings.cycleStartDate)}</p>
        ) : selectedWorkout ? (
          <div className="selected-day-body">
            <p className="selected-title" style={{ color: selectedWorkout.accentColor }}>
              {t.dashboard.workoutLabel(selectedWorkout.code)} — {selectedWorkout.title}
            </p>
            <p className="hero-sub">{selectedWorkout.subtitle}</p>
            <div className="selected-day-actions">
              <button
                type="button"
                className="btn-primary-sm"
                onClick={() => startWorkout(selectedWorkout.id, selectedDate)}
              >
                <Play size={15} fill="currentColor" /> {t.calendar.logStartOn(selectedDate)}
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => delayToday(selectedDate)}
              >
                <PauseCircle size={15} /> {t.calendar.shift1Day}
              </button>
            </div>
          </div>
        ) : (
          <div className="selected-day-body">
            <p className="selected-title">
              {selectedInfo.isExtraRest
                ? t.calendar.extraRecoveryTitle
                : t.calendar.scheduledRestTitle}
            </p>
            <p className="hero-sub">{t.calendar.restGuidance}</p>
            {selectedInfo.isExtraRest ? (
              <button
                type="button"
                className="btn-secondary-sm"
                onClick={() => undoDelay(selectedDate)}
              >
                <RotateCcw size={14} /> {t.calendar.removeExtraRest}
              </button>
            ) : null}
          </div>
        )}
      </section>
    </div>
  );
};
