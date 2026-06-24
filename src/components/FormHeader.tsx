import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/theme';

interface FormHeaderProps {
  title: string;
  onCancel: () => void;
  onSave: () => void;
  saveDisabled?: boolean;
  saveLabel?: string;
}

export function FormHeader({
  title,
  onCancel,
  onSave,
  saveDisabled,
  saveLabel = 'Save',
}: FormHeaderProps) {
  return (
    <View style={styles.container}>
      <Pressable onPress={onCancel} hitSlop={10}>
        <Text style={styles.cancel}>Cancel</Text>
      </Pressable>
      <Text style={styles.title} numberOfLines={1}>
        {title}
      </Text>
      <Pressable onPress={onSave} hitSlop={10} disabled={saveDisabled}>
        <Text style={[styles.save, saveDisabled && styles.saveDisabled]}>{saveLabel}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 10,
    paddingTop: 6,
  },
  title: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: '600',
    color: Colors.text,
  },
  cancel: {
    fontSize: 16,
    color: Colors.tint,
    width: 60,
  },
  save: {
    fontSize: 16,
    fontWeight: '700',
    color: Colors.tint,
    width: 60,
    textAlign: 'right',
  },
  saveDisabled: {
    color: Colors.border,
  },
});
