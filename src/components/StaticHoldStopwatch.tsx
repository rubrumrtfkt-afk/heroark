import React, { useEffect, useRef, useState } from 'react';
import { Check, Play, RotateCcw, Square, Timer } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { playCountdownBeep, playGoTone, playHoldMilestoneTick } from '../lib/audio';

interface StaticHoldStopwatchProps {
  countdownEnabled: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  targetHoldSeconds?: number;
  onApplySeconds: (seconds: number) => void;
}

type Phase = 'idle' | 'countdown' | 'running' | 'stopped';

export const StaticHoldStopwatch: React.FC<StaticHoldStopwatchProps> = ({
  countdownEnabled,
  soundEnabled,
  vibrationEnabled,
  targetHoldSeconds,
  onApplySeconds,
}) => {
  const { t } = useApp();
  const [phase, setPhase] = useState<Phase>('idle');
  const [countdownLeft, setCountdownLeft] = useState(3);
  const [elapsedMs, setElapsedMs] = useState(0);

  const startTimestampRef = useRef<number>(0);
  const lastMilestoneRef = useRef<number>(0);

  useEffect(() => {
    if (phase !== 'countdown') return;

    playCountdownBeep(soundEnabled, vibrationEnabled);
    const interval = window.setInterval(() => {
      setCountdownLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          startTimestampRef.current = performance.now();
          lastMilestoneRef.current = 0;
          setElapsedMs(0);
          setPhase('running');
          playGoTone(soundEnabled, vibrationEnabled);
          return 0;
        }
        playCountdownBeep(soundEnabled, vibrationEnabled);
        return prev - 1;
      });
    }, 1000);

    return () => window.clearInterval(interval);
  }, [phase, soundEnabled, vibrationEnabled]);

  useEffect(() => {
    if (phase !== 'running') return;

    const interval = window.setInterval(() => {
      const nowElapsed = performance.now() - startTimestampRef.current;
      setElapsedMs(nowElapsed);
      const secFloor = Math.floor(nowElapsed / 1000);
      if (secFloor > 0 && secFloor % 5 === 0 && secFloor !== lastMilestoneRef.current) {
        lastMilestoneRef.current = secFloor;
        playHoldMilestoneTick(soundEnabled);
      }
    }, 50);

    return () => window.clearInterval(interval);
  }, [phase, soundEnabled]);

  const handleStart = () => {
    if (countdownEnabled) {
      setCountdownLeft(3);
      setElapsedMs(0);
      setPhase('countdown');
    } else {
      startTimestampRef.current = performance.now();
      lastMilestoneRef.current = 0;
      setElapsedMs(0);
      setPhase('running');
      playGoTone(soundEnabled, vibrationEnabled);
    }
  };

  const handleStop = () => {
    if (phase === 'running') {
      const finalMs = performance.now() - startTimestampRef.current;
      setElapsedMs(finalMs);
      setPhase('stopped');
      const rounded = Math.max(0.5, Math.round((finalMs / 1000) * 10) / 10);
      onApplySeconds(rounded);
    } else if (phase === 'countdown') {
      setPhase('idle');
    }
  };

  const handleReset = () => {
    setPhase('idle');
    setElapsedMs(0);
  };

  const secondsDisplay = (elapsedMs / 1000).toFixed(1);
  const targetHit = targetHoldSeconds ? elapsedMs / 1000 >= targetHoldSeconds : false;

  return (
    <div className="stopwatch-card">
      <div className="stopwatch-header">
        <span className="stopwatch-label">
          <Timer size={15} /> {t.execution.stopwatchLabel}
        </span>
        {targetHoldSeconds ? (
          <span className={`target-chip ${targetHit ? 'hit' : ''}`}>
            {t.execution.targetChip(targetHoldSeconds)}
          </span>
        ) : null}
      </div>

      <div className="stopwatch-readout-row">
        {phase === 'countdown' ? (
          <div className="stopwatch-countdown">
            <span className="countdown-num">{countdownLeft}</span>
            <span className="countdown-sub">{t.execution.getIntoPosition}</span>
          </div>
        ) : (
          <div className={`stopwatch-time ${phase === 'running' ? 'active' : ''}`}>
            {secondsDisplay}
            <span className="stopwatch-unit">s</span>
          </div>
        )}

        <div className="stopwatch-actions">
          {phase === 'idle' || phase === 'stopped' ? (
            <button
              type="button"
              className="btn-stopwatch-start"
              onClick={handleStart}
              aria-label="Start hold stopwatch"
            >
              <Play size={18} fill="currentColor" />
              <span>
                {phase === 'stopped'
                  ? t.execution.retry
                  : countdownEnabled
                    ? t.execution.start3s
                    : t.execution.start}
              </span>
            </button>
          ) : (
            <button
              type="button"
              className="btn-stopwatch-stop"
              onClick={handleStop}
              aria-label="Stop hold stopwatch"
            >
              <Square size={18} fill="currentColor" />
              <span>{phase === 'countdown' ? t.execution.cancel : t.execution.stop}</span>
            </button>
          )}

          {phase === 'stopped' && elapsedMs > 0 ? (
            <>
              <button
                type="button"
                className="btn-stopwatch-apply"
                onClick={() => onApplySeconds(Math.max(0.5, Math.round((elapsedMs / 1000) * 10) / 10))}
                title="Apply hold time to set logger"
              >
                <Check size={16} />
              </button>
              <button
                type="button"
                className="btn-icon-muted"
                onClick={handleReset}
                aria-label="Reset stopwatch"
              >
                <RotateCcw size={16} />
              </button>
            </>
          ) : null}
        </div>
      </div>
    </div>
  );
};
