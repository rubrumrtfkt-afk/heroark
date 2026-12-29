import { createInitialState } from '../data/defaults';
import { HeroArkBackup, HeroArkState } from '../types/training';

const DB_NAME = 'heroark-db';
const DB_VERSION = 1;
const STORE_NAME = 'app_state';
const STATE_KEY = 'primary';
const LS_FALLBACK_KEY = 'heroark_state_v1';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export async function loadAppState(): Promise<HeroArkState> {
  try {
    const db = await openDB();
    const result = await new Promise<HeroArkState | undefined>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve(req.result as HeroArkState | undefined);
      req.onerror = () => reject(req.error);
    });
    db.close();
    if (result && typeof result === 'object' && result.profile && result.workouts) {
      return mergeWithDefaults(result);
    }
  } catch {
    // Fallback to localStorage below
  }

  try {
    const raw = localStorage.getItem(LS_FALLBACK_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as HeroArkState;
      if (parsed && parsed.profile && parsed.workouts) {
        return mergeWithDefaults(parsed);
      }
    }
  } catch {
    // Ignore parse errors and return fresh state
  }

  return createInitialState();
}

export async function saveAppState(state: HeroArkState): Promise<void> {
  try {
    localStorage.setItem(LS_FALLBACK_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota errors on fallback mirror
  }

  try {
    const db = await openDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
    db.close();
  } catch {
    // Fallback already saved to localStorage
  }
}

export function mergeWithDefaults(partial: Partial<HeroArkState>): HeroArkState {
  const fresh = createInitialState();
  return {
    version: partial.version ?? fresh.version,
    profile: {
      ...fresh.profile,
      ...(partial.profile ?? {}),
      priorities: {
        ...fresh.profile.priorities,
        ...(partial.profile?.priorities ?? {}),
      },
    },
    cycleSettings: {
      ...fresh.cycleSettings,
      ...(partial.cycleSettings ?? {}),
      extraRestDates: Array.isArray(partial.cycleSettings?.extraRestDates)
        ? partial.cycleSettings.extraRestDates
        : fresh.cycleSettings.extraRestDates,
    },
    bands: Array.isArray(partial.bands) && partial.bands.length > 0 ? partial.bands : fresh.bands,
    workouts: partial.workouts ? { ...fresh.workouts, ...partial.workouts } : fresh.workouts,
    sessions: Array.isArray(partial.sessions) ? partial.sessions : [],
    activeDraft: partial.activeDraft ?? null,
  };
}

export function createBackupPayload(state: HeroArkState): HeroArkBackup {
  return {
    app: 'HeroArk',
    exportedAt: new Date().toISOString(),
    ...state,
  };
}

export function parseAndValidateBackup(jsonText: string): HeroArkState {
  const parsed: unknown = JSON.parse(jsonText);
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Invalid backup file: expected a JSON object.');
  }
  const obj = parsed as Record<string, unknown>;
  if (obj.app !== undefined && obj.app !== 'HeroArk') {
    throw new Error('Backup file does not belong to HeroArk.');
  }
  if (!obj.profile || typeof obj.profile !== 'object') {
    throw new Error('Backup missing athlete profile.');
  }
  if (!obj.cycleSettings || typeof obj.cycleSettings !== 'object') {
    throw new Error('Backup missing cycle settings.');
  }
  if (!Array.isArray(obj.sessions)) {
    throw new Error('Backup missing sessions array.');
  }
  if (!Array.isArray(obj.bands)) {
    throw new Error('Backup missing resistance bands array.');
  }
  if (!obj.workouts || typeof obj.workouts !== 'object') {
    throw new Error('Backup missing workouts configuration.');
  }
  return mergeWithDefaults(obj as Partial<HeroArkState>);
}
