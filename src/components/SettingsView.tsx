import React, { useRef, useState } from 'react';
import {
  Download,
  Globe,
  Plus,
  RotateCcw,
  Sliders,
  Trash2,
  Upload,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { localizeBandName } from '../i18n/translations';
import { createBackupPayload } from '../lib/storage';
import { ResistanceBand } from '../types/training';

export const SettingsView: React.FC = () => {
  const {
    state,
    language,
    t,
    setLanguage,
    updateCycleSettings,
    updateProfile,
    upsertBand,
    deleteBand,
    importBackupJson,
    resetAllData,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [newBandName, setNewBandName] = useState('');
  const [newBandKg, setNewBandKg] = useState(12);
  const [newBandColor, setNewBandColor] = useState('#ec4899');
  const [confirmReset, setConfirmReset] = useState(false);

  const handleAddBand = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newBandName.trim()) return;
    const band: ResistanceBand = {
      id: `band-${Date.now()}`,
      name: newBandName.trim(),
      assistanceKg: Math.max(0, Number(newBandKg)),
      colorHex: newBandColor,
      description: `Custom band (~${newBandKg} kg deload)`,
    };
    upsertBand(band);
    setNewBandName('');
    setNewBandKg(12);
    setStatusMessage({ type: 'ok', text: t.settings.toastAddedBand(band.name) });
  };

  const handleExportBackup = () => {
    const payload = createBackupPayload(state);
    const json = JSON.stringify(payload, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `heroark-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setStatusMessage({ type: 'ok', text: t.settings.toastExported });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      importBackupJson(text);
      setStatusMessage({ type: 'ok', text: t.settings.toastImported });
    } catch (err) {
      setStatusMessage({
        type: 'err',
        text: err instanceof Error ? err.message : t.settings.toastImportError,
      });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="view-stack">
      <header className="page-header">
        <div>
          <span className="brand-kicker">{t.settings.kicker}</span>
          <h1 className="page-title">{t.settings.title}</h1>
        </div>
      </header>

      {statusMessage ? (
        <div className={`toast-banner ${statusMessage.type}`}>{statusMessage.text}</div>
      ) : null}

      {/* Language Selector */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <Globe size={16} className="accent-icon" /> {t.settings.languageLabel}
          </h3>
        </div>
        <div className="pill-row">
          <button
            type="button"
            className={`rpe-pill ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            English (US)
          </button>
          <button
            type="button"
            className={`rpe-pill ${language === 'pt-BR' ? 'active' : ''}`}
            onClick={() => setLanguage('pt-BR')}
          >
            Português (BR)
          </button>
        </div>
      </section>

      {/* Cycle & Timer Configuration */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <Sliders size={16} className="accent-icon" /> {t.settings.cycleAndTimerTitle}
          </h3>
        </div>

        <div className="form-grid">
          <div className="field-block">
            <label htmlFor="cycle-start-input" className="field-label">
              {t.settings.cycleStartDateLabel}
            </label>
            <input
              id="cycle-start-input"
              type="date"
              className="text-input"
              value={state.cycleSettings.cycleStartDate}
              onChange={(e) => {
                if (e.target.value) {
                  updateCycleSettings({ cycleStartDate: e.target.value, extraRestDates: [] });
                  setStatusMessage({ type: 'ok', text: t.settings.toastStartDate(e.target.value) });
                }
              }}
            />
          </div>

          <label className="toggle-row">
            <span>{t.settings.autoStartRest}</span>
            <input
              type="checkbox"
              checked={state.cycleSettings.autoStartRestTimer}
              onChange={(e) => updateCycleSettings({ autoStartRestTimer: e.target.checked })}
            />
          </label>

          <label className="toggle-row">
            <span>{t.settings.countdownBeforeHold}</span>
            <input
              type="checkbox"
              checked={state.cycleSettings.countdownBeforeHold}
              onChange={(e) => updateCycleSettings({ countdownBeforeHold: e.target.checked })}
            />
          </label>

          <label className="toggle-row">
            <span>{t.settings.audioChimes}</span>
            <input
              type="checkbox"
              checked={state.cycleSettings.soundEnabled}
              onChange={(e) => updateCycleSettings({ soundEnabled: e.target.checked })}
            />
          </label>

          <label className="toggle-row">
            <span>{t.settings.vibrationAlerts}</span>
            <input
              type="checkbox"
              checked={state.cycleSettings.vibrationEnabled}
              onChange={(e) => updateCycleSettings({ vibrationEnabled: e.target.checked })}
            />
          </label>
        </div>
      </section>

      {/* Resistance Band Manager */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>{t.settings.bandManagerTitle}</h3>
          <span className="chart-sub">{t.settings.bandFormula}</span>
        </div>

        <div className="band-manager-list">
          {state.bands.map((band) => {
            const effKg = Math.max(0, state.profile.weightKg - band.assistanceKg);
            return (
              <div key={band.id} className="band-manager-row">
                <div className="band-mgr-left">
                  <span className="band-dot" style={{ backgroundColor: band.colorHex }} />
                  <div>
                    <strong>{localizeBandName(band, language)}</strong>
                    <span className="pr-sub">
                      {t.settings.assistanceKg(band.assistanceKg, effKg)}
                    </span>
                  </div>
                </div>
                <div className="band-mgr-actions">
                  {band.id !== 'none' ? (
                    <>
                      <input
                        type="number"
                        min="1"
                        max="65"
                        aria-label={`Assistance kg for ${band.name}`}
                        className="mini-kg-input"
                        value={band.assistanceKg}
                        onChange={(e) =>
                          upsertBand({
                            ...band,
                            assistanceKg: Math.max(0, Number(e.target.value)),
                          })
                        }
                      />
                      <button
                        type="button"
                        className="btn-delete-set"
                        onClick={() => deleteBand(band.id)}
                        aria-label={`Delete ${band.name}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </>
                  ) : (
                    <span className="locked-tag">{t.settings.baseline}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <form className="add-band-form" onSubmit={handleAddBand}>
          <input
            type="color"
            aria-label="Band color"
            value={newBandColor}
            onChange={(e) => setNewBandColor(e.target.value)}
            className="color-picker"
          />
          <input
            type="text"
            placeholder={t.settings.customBandPlaceholder}
            value={newBandName}
            onChange={(e) => setNewBandName(e.target.value)}
            className="text-input"
          />
          <input
            type="number"
            min="1"
            max="65"
            aria-label="Assistance kg"
            value={newBandKg}
            onChange={(e) => setNewBandKg(Number(e.target.value))}
            className="mini-kg-input"
          />
          <button type="submit" className="btn-primary-sm">
            <Plus size={16} /> {t.settings.add}
          </button>
        </form>
      </section>

      {/* Athlete Profile */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>
            <User size={16} className="accent-icon" /> {t.settings.athleteProfileTitle}
          </h3>
        </div>

        <div className="profile-two-col">
          <div className="field-block">
            <label htmlFor="weight-profile" className="field-label">
              {t.settings.bodyweightLabel}
            </label>
            <input
              id="weight-profile"
              type="number"
              step="0.5"
              className="text-input"
              value={state.profile.weightKg}
              onChange={(e) => updateProfile({ weightKg: Math.max(30, Number(e.target.value)) })}
            />
          </div>
          <div className="field-block">
            <label htmlFor="height-profile" className="field-label">
              {t.settings.heightLabel}
            </label>
            <input
              id="height-profile"
              type="number"
              className="text-input"
              value={state.profile.heightCm}
              onChange={(e) => updateProfile({ heightCm: Math.max(100, Number(e.target.value)) })}
            />
          </div>
        </div>

        <div className="profile-meta-list">
          <p>
            <strong>{t.settings.primaryGoal}</strong> {state.profile.primaryGoal}
          </p>
          <p>
            <strong>{t.settings.secondaryGoal}</strong> {state.profile.secondaryGoal}
          </p>
          <p>
            <strong>{t.settings.currentPlanche}</strong> {state.profile.currentPlancheLevel}
          </p>
          <p>
            <strong>{t.settings.currentFL}</strong> {state.profile.currentFrontLeverLevel}
          </p>
        </div>
      </section>

      {/* Data Persistence & Backups */}
      <section className="panel-card">
        <div className="panel-header">
          <h3>{t.settings.backupTitle}</h3>
          <span className="chart-sub">{t.settings.sessionsStored(state.sessions.length)}</span>
        </div>

        <div className="backup-actions-row">
          <button type="button" className="btn-primary" onClick={handleExportBackup}>
            <Download size={16} /> {t.settings.exportBackup}
          </button>

          <button
            type="button"
            className="btn-secondary"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} /> {t.settings.importBackup}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={handleImportFile}
          />
        </div>

        <div className="reset-zone">
          {!confirmReset ? (
            <button
              type="button"
              className="btn-text-danger"
              onClick={() => setConfirmReset(true)}
            >
              <RotateCcw size={14} /> {t.settings.resetAll}
            </button>
          ) : (
            <div className="confirm-discard-row">
              <span>{t.settings.resetConfirm}</span>
              <button
                type="button"
                className="btn-danger-sm"
                onClick={() => {
                  resetAllData();
                  setConfirmReset(false);
                  setStatusMessage({ type: 'ok', text: t.settings.toastReset });
                }}
              >
                {t.settings.confirmReset}
              </button>
              <button
                type="button"
                className="btn-ghost-sm"
                onClick={() => setConfirmReset(false)}
              >
                {t.execution.cancel}
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
