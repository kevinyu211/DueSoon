import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { Assignment } from '@/types';
import { reminderFireDate } from './reminders';
import { formatTime } from './datetime';

// Show reminders as a banner with sound even while the app is foregrounded.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

const ANDROID_CHANNEL = 'reminders';

export async function ensureAndroidChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(ANDROID_CHANNEL, {
    name: 'Deadline reminders',
    importance: Notifications.AndroidImportance.HIGH,
  });
}

export async function getPermissionStatus(): Promise<Notifications.PermissionStatus> {
  const settings = await Notifications.getPermissionsAsync();
  return settings.status;
}

export async function requestPermissions(): Promise<Notifications.PermissionStatus> {
  const settings = await Notifications.requestPermissionsAsync();
  return settings.status;
}

/** Builds a friendly body, e.g. "Stats Homework 3 is due tonight at 11:59 PM." */
function notificationBody(assignment: Assignment): string {
  const due = new Date(assignment.dueDate);
  const now = new Date();
  const time = formatTime(due);

  const sameDay =
    due.getFullYear() === now.getFullYear() &&
    due.getMonth() === now.getMonth() &&
    due.getDate() === now.getDate();
  if (sameDay) {
    const when = due.getHours() >= 17 ? 'tonight' : 'today';
    return `${assignment.title} is due ${when} at ${time}.`;
  }

  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  const isTomorrow =
    due.getFullYear() === tomorrow.getFullYear() &&
    due.getMonth() === tomorrow.getMonth() &&
    due.getDate() === tomorrow.getDate();
  if (isTomorrow) return `${assignment.title} is due tomorrow at ${time}.`;

  return `${assignment.title} is due ${due.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  })} at ${time}.`;
}

/**
 * Schedules a local notification for an assignment's reminder.
 * Returns the notification id, or null if nothing was scheduled (no reminder,
 * already completed, or the fire time is in the past).
 */
export async function scheduleReminder(
  assignment: Assignment,
  className?: string | null
): Promise<string | null> {
  if (assignment.isCompleted) return null;

  const fire = reminderFireDate(
    assignment.reminderOption,
    assignment.dueDate,
    assignment.customReminderDate
  );
  if (!fire) return null;

  return Notifications.scheduleNotificationAsync({
    content: {
      title: assignment.title,
      subtitle: className ?? undefined,
      body: notificationBody(assignment),
      sound: true,
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fire,
      channelId: ANDROID_CHANNEL,
    },
  });
}

export async function cancelReminder(notificationId: string | null): Promise<void> {
  if (!notificationId) return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  } catch {
    // Already fired or removed — nothing to do.
  }
}
