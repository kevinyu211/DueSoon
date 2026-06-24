// Core data model for DueSoon. Dates are stored as ISO strings so the whole
// state serializes cleanly to AsyncStorage.

export type ReminderOption =
  | 'none'
  | 'atDueTime'
  | 'oneHourBefore'
  | 'morningOf'
  | 'oneDayBefore'
  | 'custom';

export interface SchoolClass {
  id: string;
  name: string;
  colorHex: string;
  createdAt: string;
  updatedAt: string;
}

export interface Assignment {
  id: string;
  title: string;
  /** Owning class id, or null when unassigned. */
  classId: string | null;
  /** Full due moment (date + time) as an ISO string. */
  dueDate: string;
  reminderOption: ReminderOption;
  /** Concrete fire time for a `custom` reminder; null otherwise. */
  customReminderDate: string | null;
  notes: string;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
  completedAt: string | null;
  /** Identifier of the scheduled local notification, if any. */
  notificationId: string | null;
}

/** Draft used by the add/edit form before it becomes an Assignment. */
export interface AssignmentInput {
  title: string;
  classId: string | null;
  dueDate: string;
  reminderOption: ReminderOption;
  customReminderDate: string | null;
  notes: string;
}
