import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { DateTimeField } from '@/components/DateTimeField';
import { FormHeader } from '@/components/FormHeader';
import { combineDateAndTime, defaultDueDate, formatDateTime } from '@/logic/datetime';
import { REMINDER_OPTIONS, reminderFireDate } from '@/logic/reminders';
import { useData } from '@/store/DataContext';
import { AssignmentInput, ReminderOption } from '@/types';
import { Colors } from '@/theme';

export function AssignmentForm({ assignmentId }: { assignmentId?: string }) {
  const router = useRouter();
  const {
    classes,
    getAssignment,
    addAssignment,
    updateAssignment,
    deleteAssignment,
  } = useData();

  const existing = assignmentId ? getAssignment(assignmentId) : undefined;
  const isEditing = !!existing;

  const initialDue = existing ? new Date(existing.dueDate) : defaultDueDate();

  const [title, setTitle] = useState(existing?.title ?? '');
  const [classId, setClassId] = useState<string | null>(existing?.classId ?? null);
  const [dueDay, setDueDay] = useState<Date>(initialDue);
  const [dueTime, setDueTime] = useState<Date>(initialDue);
  const [reminderOption, setReminderOption] = useState<ReminderOption>(
    existing?.reminderOption ?? 'morningOf'
  );
  const [customReminder, setCustomReminder] = useState<Date>(
    existing?.customReminderDate
      ? new Date(existing.customReminderDate)
      : new Date(initialDue.getTime() - 60 * 60 * 1000)
  );
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const [saving, setSaving] = useState(false);

  // If the assignment vanished (e.g. deleted elsewhere), close the screen.
  useEffect(() => {
    if (assignmentId && !existing) router.back();
  }, [assignmentId, existing, router]);

  const dueDate = useMemo(
    () => combineDateAndTime(dueDay, dueTime),
    [dueDay, dueTime]
  );

  const reminderPreview = useMemo(() => {
    if (reminderOption === 'none') return null;
    const fire = reminderFireDate(
      reminderOption,
      dueDate.toISOString(),
      reminderOption === 'custom' ? customReminder.toISOString() : null
    );
    return fire
      ? `Reminder: ${formatDateTime(fire)}`
      : 'That reminder time has already passed.';
  }, [reminderOption, dueDate, customReminder]);

  const canSave = title.trim().length > 0;

  const handleSave = async () => {
    if (!canSave || saving) return;
    setSaving(true);
    const input: AssignmentInput = {
      title: title.trim(),
      classId,
      dueDate: dueDate.toISOString(),
      reminderOption,
      customReminderDate:
        reminderOption === 'custom' ? customReminder.toISOString() : null,
      notes: notes.trim(),
    };
    if (existing) {
      await updateAssignment(existing.id, input);
    } else {
      await addAssignment(input);
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert('Delete assignment?', 'This also cancels its reminder.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteAssignment(existing.id);
          router.back();
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FormHeader
        title={isEditing ? 'Edit Assignment' : 'New Assignment'}
        onCancel={() => router.back()}
        onSave={handleSave}
        saveDisabled={!canSave}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Section title="Assignment">
          <TextInput
            style={styles.input}
            placeholder="Title"
            placeholderTextColor={Colors.secondaryText}
            value={title}
            onChangeText={setTitle}
            autoFocus={!isEditing}
          />
        </Section>

        <Section title="Class">
          <View style={styles.pills}>
            <ClassPill
              label="None"
              active={classId === null}
              onPress={() => setClassId(null)}
            />
            {classes.map((c) => (
              <ClassPill
                key={c.id}
                label={c.name}
                color={c.colorHex}
                active={classId === c.id}
                onPress={() => setClassId(c.id)}
              />
            ))}
          </View>
          {classes.length === 0 ? (
            <Text style={styles.hint}>
              Add classes in the Classes tab to organize assignments.
            </Text>
          ) : null}
        </Section>

        <Section title="Due">
          <DateTimeField label="Date" value={dueDay} mode="date" onChange={setDueDay} />
          <View style={styles.divider} />
          <DateTimeField label="Time" value={dueTime} mode="time" onChange={setDueTime} />
        </Section>

        <Section title="Reminder">
          {REMINDER_OPTIONS.map((option, i) => (
            <View key={option.value}>
              {i > 0 ? <View style={styles.divider} /> : null}
              <Pressable
                style={styles.optionRow}
                onPress={() => setReminderOption(option.value)}
              >
                <Text style={styles.optionLabel}>{option.label}</Text>
                {reminderOption === option.value ? (
                  <Ionicons name="checkmark" size={20} color={Colors.tint} />
                ) : null}
              </Pressable>
            </View>
          ))}
          {reminderOption === 'custom' ? (
            <>
              <View style={styles.divider} />
              <DateTimeField
                label="Date"
                value={customReminder}
                mode="date"
                onChange={setCustomReminder}
              />
              <View style={styles.divider} />
              <DateTimeField
                label="Time"
                value={customReminder}
                mode="time"
                onChange={setCustomReminder}
              />
            </>
          ) : null}
          {reminderPreview ? <Text style={styles.hint}>{reminderPreview}</Text> : null}
        </Section>

        <Section title="Notes">
          <TextInput
            style={[styles.input, styles.notes]}
            placeholder="Optional notes"
            placeholderTextColor={Colors.secondaryText}
            value={notes}
            onChangeText={setNotes}
            multiline
          />
        </Section>

        {isEditing ? (
          <Button
            title="Delete Assignment"
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteButton}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View style={styles.section}>
      <Text style={styles.sectionTitle}>{title.toUpperCase()}</Text>
      <View style={styles.card}>{children}</View>
    </View>
  );
}

function ClassPill({
  label,
  active,
  color = Colors.tint,
  onPress,
}: {
  label: string;
  active: boolean;
  color?: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.pill, { borderColor: color }, active && { backgroundColor: color }]}
    >
      <Text style={[styles.pillText, { color: active ? '#fff' : color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 48,
    gap: 18,
  },
  section: {
    gap: 6,
  },
  sectionTitle: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.secondaryText,
    letterSpacing: 0.5,
    marginLeft: 4,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  input: {
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 12,
  },
  notes: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  divider: {
    height: StyleSheet.hairlineWidth,
    backgroundColor: Colors.border,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  optionLabel: {
    fontSize: 16,
    color: Colors.text,
  },
  pills: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingVertical: 10,
  },
  pill: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  pillText: {
    fontSize: 13,
    fontWeight: '600',
  },
  hint: {
    fontSize: 12,
    color: Colors.secondaryText,
    paddingVertical: 8,
  },
  deleteButton: {
    marginTop: 8,
  },
});
