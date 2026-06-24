import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Assignment, SchoolClass } from '@/types';
import { Colors } from '@/theme';
import { relativeDueLabel } from '@/logic/datetime';
import { ClassChip } from './ClassChip';

interface TaskCardProps {
  assignment: Assignment;
  schoolClass?: SchoolClass;
  onToggle: () => void;
  onPress: () => void;
}

export function TaskCard({ assignment, schoolClass, onToggle, onPress }: TaskCardProps) {
  const overdue = !assignment.isCompleted && new Date(assignment.dueDate).getTime() < Date.now();

  return (
    <Pressable style={styles.card} onPress={onPress}>
      <Pressable
        onPress={onToggle}
        hitSlop={8}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: assignment.isCompleted }}
        accessibilityLabel={assignment.isCompleted ? 'Mark not done' : 'Mark done'}
      >
        <Ionicons
          name={assignment.isCompleted ? 'checkmark-circle' : 'ellipse-outline'}
          size={26}
          color={assignment.isCompleted ? Colors.tint : Colors.secondaryText}
        />
      </Pressable>

      <View style={styles.body}>
        <Text
          style={[styles.title, assignment.isCompleted && styles.completedTitle]}
          numberOfLines={2}
        >
          {assignment.title}
        </Text>
        <View style={styles.meta}>
          {schoolClass ? <ClassChip schoolClass={schoolClass} /> : null}
          <Text style={[styles.due, overdue && styles.overdue]}>
            {relativeDueLabel(assignment.dueDate)}
          </Text>
        </View>
      </View>

      <Ionicons name="chevron-forward" size={18} color={Colors.border} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  body: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  completedTitle: {
    textDecorationLine: 'line-through',
    color: Colors.secondaryText,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  due: {
    fontSize: 12,
    color: Colors.secondaryText,
  },
  overdue: {
    color: Colors.danger,
    fontWeight: '600',
  },
});
