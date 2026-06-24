import { useMemo } from 'react';
import { Alert, FlatList, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { ClassChip } from '@/components/ClassChip';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { formatDateTime } from '@/logic/datetime';
import { useData } from '@/store/DataContext';
import { Colors } from '@/theme';

export default function CompletedScreen() {
  const { assignments, getClass, toggleComplete, deleteAssignment } = useData();

  const completed = useMemo(
    () =>
      assignments
        .filter((a) => a.isCompleted)
        .sort(
          (a, b) =>
            new Date(b.completedAt ?? b.updatedAt).getTime() -
            new Date(a.completedAt ?? a.updatedAt).getTime()
        ),
    [assignments]
  );

  const confirmDelete = (id: string, title: string) => {
    Alert.alert('Delete assignment?', `"${title}" will be removed.`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void deleteAssignment(id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Completed" />
      {completed.length === 0 ? (
        <EmptyState
          icon="checkmark-circle-outline"
          title="No completed work yet"
          message="Finished assignments will show up here."
        />
      ) : (
        <FlatList
          data={completed}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => {
            const schoolClass = getClass(item.classId);
            return (
              <View style={styles.card}>
                <View style={styles.body}>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {schoolClass ? <ClassChip schoolClass={schoolClass} /> : null}
                  <Text style={styles.meta}>
                    Due {formatDateTime(new Date(item.dueDate))}
                  </Text>
                  {item.completedAt ? (
                    <Text style={[styles.meta, styles.done]}>
                      Completed {formatDateTime(new Date(item.completedAt))}
                    </Text>
                  ) : null}
                </View>
                <View style={styles.actions}>
                  <Button
                    title="Undo"
                    variant="bordered"
                    style={styles.undo}
                    onPress={() => void toggleComplete(item.id)}
                  />
                  <Button
                    title="Delete"
                    variant="danger"
                    style={styles.delete}
                    onPress={() => confirmDelete(item.id, item.title)}
                  />
                </View>
              </View>
            );
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  listContent: {
    padding: 16,
  },
  separator: {
    height: 8,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
    gap: 10,
  },
  body: {
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '500',
    color: Colors.secondaryText,
    textDecorationLine: 'line-through',
  },
  meta: {
    fontSize: 12,
    color: Colors.secondaryText,
  },
  done: {
    color: Colors.success,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
  },
  undo: {
    flex: 1,
    height: 40,
  },
  delete: {
    flex: 1,
    height: 40,
  },
});
