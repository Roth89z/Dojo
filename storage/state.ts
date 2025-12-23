import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { createContext, ReactNode, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { nanoid } from './uuid';

export type ProgressState = {
  blockIndex: number;
  stepIndex: number;
  incenseCount: number;
  completed: boolean;
};

export type HistoryEntry = {
  id: string;
  timestamp: string;
  action: 'CANDLE' | 'INCENSE' | 'UNDO';
  stateBefore: ProgressState;
  stateAfter: ProgressState;
  note?: string;
};

export type Settings = {
  confirmCandle: boolean;
  haptics: boolean;
};

export type DojoState = ProgressState & {
  history: HistoryEntry[];
  settings: Settings;
};

const DEFAULT_STATE: DojoState = {
  blockIndex: 1,
  stepIndex: 1,
  incenseCount: 0,
  completed: false,
  history: [],
  settings: {
    confirmCandle: true,
    haptics: true,
  },
};

const STORAGE_KEY = 'dojo-tracker-state-v1';

const DojoContext = createContext<{
  state: DojoState;
  loading: boolean;
  lightCandle: () => Promise<void>;
  addIncense: () => Promise<void>;
  undoLast: () => Promise<void>;
  updateSettings: (changes: Partial<Settings>) => Promise<void>;
  resetForTesting?: () => Promise<void>;
}>({
  state: DEFAULT_STATE,
  loading: true,
  lightCandle: async () => undefined,
  addIncense: async () => undefined,
  undoLast: async () => undefined,
  updateSettings: async () => undefined,
});

const snapshot = (state: DojoState): ProgressState => ({
  blockIndex: state.blockIndex,
  stepIndex: state.stepIndex,
  incenseCount: state.incenseCount,
  completed: state.completed,
});

const persistState = async (state: DojoState) => {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Failed to persist', error);
  }
};

export const DojoProvider = ({ children }: { children: ReactNode }) => {
  const [state, setState] = useState<DojoState>(DEFAULT_STATE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          setState({ ...DEFAULT_STATE, ...parsed });
        }
      } catch (error) {
        console.warn('Failed to load saved state', error);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const triggerHaptics = useCallback(async () => {
    if (!state.settings.haptics) return;
    try {
      await Haptics.selectionAsync();
    } catch (error) {
      console.warn('Haptics not available', error);
    }
  }, [state.settings.haptics]);

  const updateState = useCallback(async (updater: (prev: DojoState) => DojoState) => {
    setState((prev) => {
      const next = updater(prev);
      persistState(next);
      return next;
    });
  }, []);

  const lightCandle = useCallback(async () => {
    await triggerHaptics();
    await updateState((prev) => {
      if (prev.completed) {
        return prev;
      }
      const before = snapshot(prev);
      let { blockIndex, stepIndex } = prev;
      let completed = prev.completed;
      stepIndex += 1;
      if (stepIndex === 4) {
        if (blockIndex >= 12) {
          blockIndex = 12;
          stepIndex = 4;
          completed = true;
        } else {
          blockIndex += 1;
          stepIndex = 1;
        }
      }
      const after: DojoState = {
        ...prev,
        blockIndex,
        stepIndex,
        completed,
        history: [
          ...prev.history,
          {
            id: nanoid(),
            timestamp: new Date().toISOString(),
            action: 'CANDLE',
            stateBefore: before,
            stateAfter: { blockIndex, stepIndex, incenseCount: prev.incenseCount, completed },
          },
        ],
      };
      return after;
    });
  }, [triggerHaptics, updateState]);

  const addIncense = useCallback(async () => {
    await triggerHaptics();
    await updateState((prev) => {
      const before = snapshot(prev);
      const incenseCount = prev.incenseCount + 1;
      const after: DojoState = {
        ...prev,
        incenseCount,
        history: [
          ...prev.history,
          {
            id: nanoid(),
            timestamp: new Date().toISOString(),
            action: 'INCENSE',
            stateBefore: before,
            stateAfter: { ...before, incenseCount },
          },
        ],
      };
      return after;
    });
  }, [triggerHaptics, updateState]);

  const undoLast = useCallback(async () => {
    await triggerHaptics();
    await updateState((prev) => {
      const lastAction = [...prev.history].reverse().find((entry) => entry.action !== 'UNDO');
      if (!lastAction) {
        return prev;
      }
      const beforeUndo = snapshot(prev);
      const restored = lastAction.stateBefore;
      const after: DojoState = {
        ...prev,
        ...restored,
        history: [
          ...prev.history,
          {
            id: nanoid(),
            timestamp: new Date().toISOString(),
            action: 'UNDO',
            stateBefore: beforeUndo,
            stateAfter: restored,
            note: `Reverted ${lastAction.action}`,
          },
        ],
      };
      return after;
    });
  }, [triggerHaptics, updateState]);

  const updateSettings = useCallback(async (changes: Partial<Settings>) => {
    await updateState((prev) => ({
      ...prev,
      settings: { ...prev.settings, ...changes },
    }));
  }, [updateState]);

  const resetForTesting = useCallback(async () => {
    await updateState(() => DEFAULT_STATE);
  }, [updateState]);

  const value = useMemo(
    () => ({ state, loading, lightCandle, addIncense, undoLast, updateSettings, resetForTesting }),
    [addIncense, lightCandle, loading, state, undoLast, updateSettings, resetForTesting]
  );

  return <DojoContext.Provider value={value}>{children}</DojoContext.Provider>;
};

export const useDojo = () => useContext(DojoContext);
