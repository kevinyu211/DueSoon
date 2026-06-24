import { Ionicons } from '@expo/vector-icons';
import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors, withAlpha } from '@/theme';

/** Shown when notification permission is denied (PRD §12). */
export function NotificationBanner() {
  return (
    <View style={styles.container}>
      <Ionicons name="notifications-off" size={20} color={Colors.warning} />
      <View style={styles.body}>
        <Text style={styles.title}>Reminders are off</Text>
        <Text style={styles.message}>
          Turn on notifications in Settings to get deadline reminders.
        </Text>
      </View>
      <Pressable onPress={() => Linking.openSettings()} hitSlop={8}>
        <Text style={styles.action}>Settings</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: withAlpha(Colors.warning, 0.12),
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
  },
  body: {
    flex: 1,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: Colors.text,
  },
  message: {
    fontSize: 12,
    color: Colors.secondaryText,
  },
  action: {
    fontSize: 13,
    fontWeight: '700',
    color: Colors.tint,
  },
});
