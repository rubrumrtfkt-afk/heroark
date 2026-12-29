import React, { useEffect, useState } from 'react';
import { BellRing, Minus, Plus, SkipForward } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playRestCompleteChime } from '../lib/audio';

interface RestTimerBarProps {
  endTimeMs: number | null;
  totalDurationSec: number;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  onAdjustSeconds: (deltaSeconds: number) => void;
  onDismiss: () => void;
}

export function formatMmSs(totalSeconds: number): string {
  const clamped = Math.max(0, Math.ceil(totalSeconds));
  const mins = Math.floor(clamped / 60);
  const secs = clamped % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const RestTimerBar: React.FC<RestTimerBarProps> = ({
  endTimeMs,
  totalDurationSec,
  soundEnabled,
  vibrationEnabled,
  onAdjustSeconds,
  onDismiss,
}) => {
  const { t } = useApp();
  const [remainingSec, setRemainingSec] = useState(0);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (!endTimeMs) {
      setRemainingSec(0);
      setFinished(false);
      return;
    }

    let chimePlayed = false;

    const tick = () => {
      const leftMs = endTimeMs - Date.now();
      if (leftMs <= 0) {
        setRemainingSec(0);
        setFinished(true);
        if (!chimePlayed) {
          chimePlayed = true;
          playRestCompleteChime(soundEnabled, vibrationEnabled);
        }
      } else {
        setRemainingSec(Math.ceil(leftMs / 1000));
        setFinished(false);
      }
    };

    tick();
    const id = window.setInterval(tick, 250);
    return () => window.clearInterval(id);
  }, [endTimeMs, soundEnabled, vibrationEnabled]);

  if (!endTimeMs) return null;

  const progressPct =
    totalDurationSec > 0
      ? Math.min(100, Math.max(0, ((totalDurationSec - remainingSec) / totalDurationSec) * 100))
      : 100;

  return (
    <div className={`rest-timer-bar ${finished ? 'rest-complete' : ''}`} role="status" aria-live="polite">
      <div className="rest-timer-progress" style={{ width: `${progressPct}%` }} />
      <div className="rest-timer-content">
        <div className="rest-timer-left">
          <span className="rest-timer-badge">
            {finished ? (
              <>
                <BellRing size={15} /> {t.execution.restComplete}
              </>
            ) : (
              t.execution.restTimer
            )}
          </span>
          <span className="rest-timer-clock">{formatMmSs(remainingSec)}</span>
        </div>

        <div className="rest-timer-controls">
          {!finished ? (
            <>
              <button
                type="button"
                className="btn-rest-adj"
                onClick={() => onAdjustSeconds(-15)}
                aria-label="Subtract 15 seconds"
              >
                <Minus size={14} /> 15s
              </button>
              <button
                type="button"
                className="btn-rest-adj"
                onClick={() => onAdjustSeconds(15)}
                aria-label="Add 15 seconds"
              >
                <Plus size={14} /> 15s
              </button>
            </>
          ) : null}
          <button type="button" className="btn-rest-skip" onClick={onDismiss}>
            <SkipForward size={14} /> {finished ? t.execution.ready : t.execution.skip}
          </button>
        </div>
      </div>
    </div>
  );
};
