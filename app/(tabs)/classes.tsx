import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { ScreenHeader } from '@/components/ScreenHeader';
import { useData } from '@/store/DataContext';
import { Colors } from '@/theme';

export default function ClassesScreen() {
  const router = useRouter();
  const { classes, assignments } = useData();

  const countFor = (classId: string) =>
    assignments.filter((a) => a.classId === classId).length;

  const addButton = {
    icon: 'add' as const,
    onPress: () => router.push('/class/new'),
    accessibilityLabel: 'Add class',
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Classes" right={addButton} />
      {classes.length === 0 ? (
        <EmptyState
          icon="library-outline"
          title="No classes yet"
          message="Add your subjects to color-code and organize assignments."
        >
          <Button title="Add Class" onPress={addButton.onPress} />
        </EmptyState>
      ) : (
        <FlatList
          data={classes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          renderItem={({ item }) => (
            <Pressable style={styles.row} onPress={() => router.push(`/class/${item.id}`)}>
              <View style={[styles.dot, { backgroundColor: item.colorHex }]} />
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.count}>{countFor(item.id)}</Text>
              <Ionicons name="chevron-forward" size={18} color={Colors.border} />
            </Pressable>
          )}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: Colors.card,
    borderRadius: 14,
    padding: 14,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: Colors.text,
  },
  count: {
    fontSize: 14,
    color: Colors.secondaryText,
  },
});
