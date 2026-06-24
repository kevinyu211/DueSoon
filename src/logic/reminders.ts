import { ReminderOption } from '@/types';

export const REMINDER_OPTIONS: { value: ReminderOption; label: string }[] = [
  { value: 'none', label: 'No reminder' },
  { value: 'atDueTime', label: 'At due time' },
  { value: 'oneHourBefore', label: '1 hour before' },
  { value: 'morningOf', label: 'Morning of due date' },
  { value: 'oneDayBefore', label: '1 day before' },
  { value: 'custom', label: 'Custom time' },
];

export function reminderLabel(option: ReminderOption): string {
  return REMINDER_OPTIONS.find((o) => o.value === option)?.label ?? 'No reminder';
}

/** Hour (24h) used for the "morning of" reminder. */
const MORNING_HOUR = 9;

/**
 * Computes the concrete fire time for a reminder option.
 * Returns null when there's no reminder or the computed time is in the past.
 */
export function reminderFireDate(
  option: ReminderOption,
  dueDateISO: string,
  customDateISO: string | null,
  now: Date = new Date()
): Date | null {
  const due = new Date(dueDateISO);
  let candidate: Date | null = null;

  switch (option) {
    case 'none':
      candidate = null;
      break;
    case 'atDueTime':
      candidate = due;
      break;
    case 'oneHourBefore':
      candidate = new Date(due.getTime() - 60 * 60 * 1000);
      break;
    case 'morningOf': {
      const m = new Date(due);
      m.setHours(MORNING_HOUR, 0, 0, 0);
      candidate = m;
      break;
    }
    case 'oneDayBefore':
      candidate = new Date(due.getTime() - 24 * 60 * 60 * 1000);
      break;
    case 'custom':
      candidate = customDateISO ? new Date(customDateISO) : null;
      break;
  }

  if (!candidate || candidate.getTime() <= now.getTime()) return null;
  return candidate;
}
