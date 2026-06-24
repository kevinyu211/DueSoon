import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import * as Notifications from 'expo-notifications';

import { Assignment, AssignmentInput, SchoolClass } from '@/types';
import { loadState, saveState, PersistedState } from './storage';
import {
  cancelReminder,
  ensureAndroidChannel,
  getPermissionStatus,
  requestPermissions,
  scheduleReminder,
} from '@/logic/notifications';

const EMPTY: PersistedState = { assignments: [], classes: [] };

function makeId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

function nowISO(): string {
  return new Date().toISOString();
}

interface DataContextValue {
  ready: boolean;
  assignments: Assignment[];
  classes: SchoolClass[];
  permissionStatus: Notifications.PermissionStatus;
  permissionDenied: boolean;

  refreshPermission: () => Promise<void>;
  requestPermission: () => Promise<void>;

  getAssignment: (id: string) => Assignment | undefined;
  addAssignment: (input: AssignmentInput) => Promise<void>;
  updateAssignment: (id: string, input: AssignmentInput) => Promise<void>;
  deleteAssignment: (id: string) => Promise<void>;
  toggleComplete: (id: string) => Promise<void>;

  getClass: (id: string | null) => SchoolClass | undefined;
  addClass: (name: string, colorHex: string) => Promise<void>;
  updateClass: (id: string, name: string, colorHex: string) => Promise<void>;
  deleteClass: (id: string) => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<PersistedState>(EMPTY);
  const [ready, setReady] = useState(false);
  const [permissionStatus, setPermissionStatus] =
    useState<Notifications.PermissionStatus>('undetermined' as Notifications.PermissionStatus);

  // Mirror of state so async mutations always read the latest snapshot.
  const stateRef = useRef<PersistedState>(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    (async () => {
      await ensureAndroidChannel();
      const loaded = await loadState();
      stateRef.current = loaded;
      setState(loaded);
      setReady(true);

      let status = await getPermissionStatus();
      if (status === 'undetermined') {
        status = await requestPermissions();
      }
      setPermissionStatus(status);
    })();
  }, []);

  const commit = useCallback((next: PersistedState) => {
    stateRef.current = next;
    setState(next);
    void saveState(next);
  }, []);

  const classNameFor = useCallback((classId: string | null): string | null => {
    if (!classId) return null;
    return stateRef.current.classes.find((c) => c.id === classId)?.name ?? null;
  }, []);

  const refreshPermission = useCallback(async () => {
    setPermissionStatus(await getPermissionStatus());
  }, []);

  const requestPermission = useCallback(async () => {
    setPermissionStatus(await requestPermissions());
  }, []);

  // --- Assignments -------------------------------------------------------

  const getAssignment = useCallback(
    (id: string) => stateRef.current.assignments.find((a) => a.id === id),
    []
  );

  const addAssignment = useCallback(
    async (input: AssignmentInput) => {
      const ts = nowISO();
      const draft: Assignment = {
        id: makeId(),
        ...input,
        isCompleted: false,
        createdAt: ts,
        updatedAt: ts,
        completedAt: null,
        notificationId: null,
      };
      const notificationId = await scheduleReminder(draft, classNameFor(input.classId));
      const assignment: Assignment = { ...draft, notificationId };
      commit({
        ...stateRef.current,
        assignments: [...stateRef.current.assignments, assignment],
      });
    },
    [commit, classNameFor]
  );

  const updateAssignment = useCallback(
    async (id: string, input: AssignmentInput) => {
      const current = stateRef.current.assignments.find((a) => a.id === id);
      if (!current) return;

      // Cancel the old reminder and schedule a fresh one for the new values.
      await cancelReminder(current.notificationId);
      const updated: Assignment = { ...current, ...input, updatedAt: nowISO() };
      updated.notificationId = await scheduleReminder(updated, classNameFor(input.classId));

      commit({
        ...stateRef.current,
        assignments: stateRef.current.assignments.map((a) => (a.id === id ? updated : a)),
      });
    },
    [commit, classNameFor]
  );

  const deleteAssignment = useCallback(
    async (id: string) => {
      const current = stateRef.current.assignments.find((a) => a.id === id);
      if (current) await cancelReminder(current.notificationId);
      commit({
        ...stateRef.current,
        assignments: stateRef.current.assignments.filter((a) => a.id !== id),
      });
    },
    [commit]
  );

  const toggleComplete = useCallback(
    async (id: string) => {
      const current = stateRef.current.assignments.find((a) => a.id === id);
      if (!current) return;

      const isCompleted = !current.isCompleted;
      let notificationId = current.notificationId;
      if (isCompleted) {
        // Completing cancels any pending reminder.
        await cancelReminder(current.notificationId);
        notificationId = null;
      } else {
        // Reopening reschedules if the deadline is still in the future.
        notificationId = await scheduleReminder(
          { ...current, isCompleted: false },
          classNameFor(current.classId)
        );
      }

      const updated: Assignment = {
        ...current,
        isCompleted,
        completedAt: isCompleted ? nowISO() : null,
        notificationId,
        updatedAt: nowISO(),
      };
      commit({
        ...stateRef.current,
        assignments: stateRef.current.assignments.map((a) => (a.id === id ? updated : a)),
      });
    },
    [commit, classNameFor]
  );

  // --- Classes -----------------------------------------------------------

  const getClass = useCallback(
    (id: string | null) =>
      id ? stateRef.current.classes.find((c) => c.id === id) : undefined,
    []
  );

  const addClass = useCallback(
    async (name: string, colorHex: string) => {
      const ts = nowISO();
      const schoolClass: SchoolClass = {
        id: makeId(),
        name,
        colorHex,
        createdAt: ts,
        updatedAt: ts,
      };
      commit({ ...stateRef.current, classes: [...stateRef.current.classes, schoolClass] });
    },
    [commit]
  );

  const updateClass = useCallback(
    async (id: string, name: string, colorHex: string) => {
      commit({
        ...stateRef.current,
        classes: stateRef.current.classes.map((c) =>
          c.id === id ? { ...c, name, colorHex, updatedAt: nowISO() } : c
        ),
      });
    },
    [commit]
  );

  const deleteClass = useCallback(
    async (id: string) => {
      // Keep the assignments but drop their link to the deleted class.
      commit({
        classes: stateRef.current.classes.filter((c) => c.id !== id),
        assignments: stateRef.current.assignments.map((a) =>
          a.classId === id ? { ...a, classId: null } : a
        ),
      });
    },
    [commit]
  );

  const value = useMemo<DataContextValue>(
    () => ({
      ready,
      assignments: state.assignments,
      classes: state.classes,
      permissionStatus,
      permissionDenied: permissionStatus === 'denied',
      refreshPermission,
      requestPermission,
      getAssignment,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      toggleComplete,
      getClass,
      addClass,
      updateClass,
      deleteClass,
    }),
    [
      ready,
      state.assignments,
      state.classes,
      permissionStatus,
      refreshPermission,
      requestPermission,
      getAssignment,
      addAssignment,
      updateAssignment,
      deleteAssignment,
      toggleComplete,
      getClass,
      addClass,
      updateClass,
      deleteClass,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData(): DataContextValue {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within a DataProvider');
  return ctx;
}
