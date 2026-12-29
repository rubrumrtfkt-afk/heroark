import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Calendar,
  Download,
  Dumbbell,
  Home,
  Settings,
  WifiOff,
  X,
} from 'lucide-react';
import { AnalyticsAndHistoryView } from './components/AnalyticsAndHistoryView';
import { CalendarView } from './components/CalendarView';
import { DashboardView } from './components/DashboardView';
import { SettingsView } from './components/SettingsView';
import { WorkoutExecution } from './components/WorkoutExecution';
import { AppProvider, useApp } from './context/AppContext';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

const AppShell: React.FC = () => {
  const {
    state,
    language,
    t,
    setLanguage,
    loaded,
    today,
    activeScreen,
    setActiveScreen,
    startWorkout,
  } = useApp();
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false
  );
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [dismissInstall, setDismissInstall] = useState(false);

  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };

    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    const res = await installPrompt.userChoice;
    if (res.outcome === 'accepted') {
      setInstallPrompt(null);
    }
  };

  if (!loaded) {
    return (
      <div className="loading-screen">
        <div className="loading-mark">HEROARK</div>
        <p>{t.appLoading}</p>
      </div>
    );
  }

  const handleTrainNav = () => {
    if (state.activeDraft) {
      setActiveScreen('execute');
    } else if (activeScreen === 'execute') {
      return;
    } else {
      startWorkout('A', today);
    }
  };

  return (
    <div className="app-frame">
      {isOffline ? (
        <div className="offline-pill" role="status">
          <WifiOff size={13} /> {t.offlineBanner}
        </div>
      ) : null}

      {installPrompt && !dismissInstall ? (
        <div className="install-banner">
          <div>
            <strong>{t.installTitle}</strong>
            <span>{t.installSub}</span>
          </div>
          <div className="install-actions">
            <button type="button" className="btn-primary-sm" onClick={handleInstallClick}>
              <Download size={14} /> {t.installBtn}
            </button>
            <button
              type="button"
              className="btn-icon-muted"
              onClick={() => setDismissInstall(true)}
              aria-label="Dismiss install banner"
            >
              <X size={16} />
            </button>
          </div>
        </div>
      ) : null}

      <div className="top-lang-bar">
        <div className="lang-switch" role="group" aria-label="Language selector">
          <button
            type="button"
            className={`lang-btn ${language === 'en' ? 'active' : ''}`}
            onClick={() => setLanguage('en')}
          >
            EN
          </button>
          <button
            type="button"
            className={`lang-btn ${language === 'pt-BR' ? 'active' : ''}`}
            onClick={() => setLanguage('pt-BR')}
          >
            PT-BR
          </button>
        </div>
      </div>

      <main className="app-main">
        {activeScreen === 'dashboard' && <DashboardView />}
        {activeScreen === 'execute' && <WorkoutExecution />}
        {activeScreen === 'calendar' && <CalendarView />}
        {activeScreen === 'analytics' && <AnalyticsAndHistoryView />}
        {activeScreen === 'settings' && <SettingsView />}
      </main>

      <nav className="bottom-nav" aria-label="Primary navigation">
        <button
          type="button"
          className={`nav-item ${activeScreen === 'dashboard' ? 'active' : ''}`}
          onClick={() => setActiveScreen('dashboard')}
        >
          <Home size={20} />
          <span>{t.nav.today}</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeScreen === 'execute' ? 'active' : ''}`}
          onClick={handleTrainNav}
        >
          <div className="nav-icon-wrap">
            <Dumbbell size={20} />
            {state.activeDraft ? <span className="live-dot" /> : null}
          </div>
          <span>{t.nav.train}</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeScreen === 'calendar' ? 'active' : ''}`}
          onClick={() => setActiveScreen('calendar')}
        >
          <Calendar size={20} />
          <span>{t.nav.cycle}</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeScreen === 'analytics' ? 'active' : ''}`}
          onClick={() => setActiveScreen('analytics')}
        >
          <BarChart3 size={20} />
          <span>{t.nav.progress}</span>
        </button>

        <button
          type="button"
          className={`nav-item ${activeScreen === 'settings' ? 'active' : ''}`}
          onClick={() => setActiveScreen('settings')}
        >
          <Settings size={20} />
          <span>{t.nav.gear}</span>
        </button>
      </nav>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
