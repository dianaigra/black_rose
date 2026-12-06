import {
  BacklogEntry,
  CharacterId,
  HistorySnapshot,
  ItemId,
  ManualSaveSlot,
  ToneStats,
  UserPreferences,
} from '../types/novel';

export interface SavedGameState {
  currentNodeId: string;
  inventory: ItemId[];
  inspectedSpotIds?: string[];
  flags: string[];
  unlockedCharacterIds: CharacterId[];
  revealedAnna: boolean;
  choicesMadeCount: number;
  toneStats?: ToneStats;
  showStatHints?: boolean;
  backlog: BacklogEntry[];
  historyStack: HistorySnapshot[];
  updatedAt: number;
}

export const SAVE_SLOT_COUNT = 6;

const DB_NAME = 'BlackRoseNovelDB';
const DB_VERSION = 1;
const STORE_NAME = 'autosave';
const SAVE_KEY = 'chapter1_latest';
const PREFS_KEY = 'user_preferences';
const SLOTS_KEY = 'manual_save_slots';

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === 'undefined' || !('indexedDB' in window)) {
      reject(new Error('IndexedDB unavailable'));
      return;
    }

    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };

    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Failed to open IndexedDB'));
  });
}

export async function saveProgressAuto(state: SavedGameState): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(state, SAVE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Gracefully ignore in restricted contexts without breaking gameplay
  }
}

export async function loadProgressAuto(): Promise<SavedGameState | null> {
  try {
    const db = await openDatabase();
    return await new Promise<SavedGameState | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(SAVE_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as SavedGameState | undefined) || null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}

export async function clearProgressAuto(): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.delete(SAVE_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore
  }
}

export async function loadManualSaveSlots(): Promise<Record<number, ManualSaveSlot>> {
  try {
    const db = await openDatabase();
    return await new Promise<Record<number, ManualSaveSlot>>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(SLOTS_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as Record<number, ManualSaveSlot> | undefined) || {});
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return {};
  }
}

export async function saveManualSlot(
  slot: ManualSaveSlot
): Promise<Record<number, ManualSaveSlot>> {
  const existing = await loadManualSaveSlots();
  const next: Record<number, ManualSaveSlot> = {
    ...existing,
    [slot.slotId]: slot,
  };
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(next, SLOTS_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore in restricted contexts
  }
  return next;
}

export async function deleteManualSlot(
  slotId: number
): Promise<Record<number, ManualSaveSlot>> {
  const existing = await loadManualSaveSlots();
  const next: Record<number, ManualSaveSlot> = { ...existing };
  delete next[slotId];
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(next, SLOTS_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore
  }
  return next;
}

export async function saveUserPreferences(prefs: UserPreferences): Promise<void> {
  try {
    const db = await openDatabase();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      store.put(prefs, PREFS_KEY);
      tx.oncomplete = () => {
        db.close();
        resolve();
      };
      tx.onerror = () => {
        db.close();
        reject(tx.error);
      };
    });
  } catch {
    // Ignore
  }
}

export async function loadUserPreferences(): Promise<UserPreferences | null> {
  try {
    const db = await openDatabase();
    return await new Promise<UserPreferences | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(PREFS_KEY);
      req.onsuccess = () => {
        db.close();
        resolve((req.result as UserPreferences | undefined) || null);
      };
      req.onerror = () => {
        db.close();
        reject(req.error);
      };
    });
  } catch {
    return null;
  }
}


