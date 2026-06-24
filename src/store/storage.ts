import AsyncStorage from '@react-native-async-storage/async-storage';

import { Assignment, SchoolClass } from '@/types';

const STORAGE_KEY = 'duesoon.v1';

export interface PersistedState {
  assignments: Assignment[];
  classes: SchoolClass[];
}

const EMPTY: PersistedState = { assignments: [], classes: [] };

export async function loadState(): Promise<PersistedState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      assignments: parsed.assignments ?? [],
      classes: parsed.classes ?? [],
    };
  } catch {
    return EMPTY;
  }
}

export async function saveState(state: PersistedState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Best-effort persistence; in-memory state remains the source of truth.
  }
}
