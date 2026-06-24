// Small date formatting helpers shared across screens.

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function isTomorrow(d: Date, now: Date): boolean {
  const t = new Date(now);
  t.setDate(t.getDate() + 1);
  return isSameDay(d, t);
}

export function formatTime(d: Date): string {
  return d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
}

export function formatDate(d: Date): string {
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatDateTime(d: Date): string {
  return `${formatDate(d)}, ${formatTime(d)}`;
}

/** Friendly relative description, e.g. "Today, 11:59 PM". */
export function relativeDueLabel(dueISO: string, now: Date = new Date()): string {
  const due = new Date(dueISO);
  if (isSameDay(due, now)) return `Today, ${formatTime(due)}`;
  if (isTomorrow(due, now)) return `Tomorrow, ${formatTime(due)}`;
  return formatDateTime(due);
}

/** Default due date for a new assignment: 11:59 PM today. */
export function defaultDueDate(now: Date = new Date()): Date {
  const d = new Date(now);
  d.setHours(23, 59, 0, 0);
  return d;
}

/** Merges the calendar day of `day` with the hour/minute of `time`. */
export function combineDateAndTime(day: Date, time: Date): Date {
  const d = new Date(day);
  d.setHours(time.getHours(), time.getMinutes(), 0, 0);
  return d;
}
