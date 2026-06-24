import { Assignment } from '@/types';
import { Colors } from '@/theme';

export type UrgencyKey = 'overdue' | 'today' | 'tomorrow' | 'thisWeek' | 'later';

export interface UrgencyMeta {
  key: UrgencyKey;
  title: string;
  tint: string;
}

export const URGENCY_ORDER: UrgencyMeta[] = [
  { key: 'overdue', title: 'Overdue', tint: Colors.danger },
  { key: 'today', title: 'Today', tint: Colors.warning },
  { key: 'tomorrow', title: 'Tomorrow', tint: Colors.tint },
  { key: 'thisWeek', title: 'This Week', tint: '#8B5CF6' },
  { key: 'later', title: 'Later', tint: Colors.secondaryText },
];

function startOfDay(d: Date): Date {
  const x = new Date(d);
  x.setHours(0, 0, 0, 0);
  return x;
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Classifies a due date into its urgency bucket relative to `now`. */
export function urgencyForDate(dueISO: string, now: Date = new Date()): UrgencyKey {
  const due = new Date(dueISO);

  if (due.getTime() < now.getTime()) return 'overdue';
  if (isSameDay(due, now)) return 'today';

  const tomorrow = new Date(startOfDay(now));
  tomorrow.setDate(tomorrow.getDate() + 1);
  if (isSameDay(due, tomorrow)) return 'tomorrow';

  // "This week" = within the next 7 days from the start of today.
  const weekEnd = new Date(startOfDay(now));
  weekEnd.setDate(weekEnd.getDate() + 7);
  if (due.getTime() < weekEnd.getTime()) return 'thisWeek';

  return 'later';
}

export interface UrgencySection {
  meta: UrgencyMeta;
  data: Assignment[];
}

/**
 * Groups active (non-completed) assignments into ordered urgency sections,
 * sorted by due date within each. Empty sections are omitted.
 */
export function groupByUrgency(
  assignments: Assignment[],
  now: Date = new Date()
): UrgencySection[] {
  const active = assignments.filter((a) => !a.isCompleted);
  const buckets = new Map<UrgencyKey, Assignment[]>();

  for (const a of active) {
    const key = urgencyForDate(a.dueDate, now);
    const list = buckets.get(key) ?? [];
    list.push(a);
    buckets.set(key, list);
  }

  const sections: UrgencySection[] = [];
  for (const meta of URGENCY_ORDER) {
    const data = buckets.get(meta.key);
    if (!data || data.length === 0) continue;
    data.sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
    sections.push({ meta, data });
  }
  return sections;
}
