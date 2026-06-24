import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { EmptyState } from '@/components/EmptyState';
import { NotificationBanner } from '@/components/NotificationBanner';
import { ScreenHeader } from '@/components/ScreenHeader';
import { TaskCard } from '@/components/TaskCard';
import { groupByUrgency } from '@/logic/urgency';
import { useData } from '@/store/DataContext';
import { Colors, withAlpha } from '@/theme';

export default function HomeScreen() {
  const router = useRouter();
  const {
    assignments,
    classes,
    getClass,
    toggleComplete,
    permissionDenied,
    refreshPermission,
  } = useData();
  const [filterClassId, setFilterClassId] = useState<string | null>(null);

  // Re-check notification permission whenever the screen regains focus
  // (e.g. after the user returns from Settings).
  useFocusEffect(
    useCallback(() => {
      void refreshPermission();
    }, [refreshPermission])
  );

  const filtered = useMemo(
    () =>
      filterClassId ? assignments.filter((a) => a.classId === filterClassId) : assignments,
    [assignments, filterClassId]
  );

  const sections = useMemo(
    () =>
      groupByUrgency(filtered).map((s) => ({
        key: s.meta.key,
        meta: s.meta,
        data: s.data,
      })),
    [filtered]
  );

  const addButton = {
    icon: 'add' as const,
    onPress: () => router.push('/assignment/new'),
    accessibilityLabel: 'Add assignment',
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <ScreenHeader title="Due Soon" right={addButton} />

      {classes.length > 0 ? (
        <ClassFilterRow
          classes={classes}
          selectedId={filterClassId}
          onSelect={setFilterClassId}
        />
      ) : null}

      {sections.length === 0 ? (
        <View style={styles.empty}>
          {permissionDenied ? (
            <View style={styles.bannerWrap}>
              <NotificationBanner />
            </View>
          ) : null}
          <EmptyState
            icon="checkmark-circle-outline"
            title="Nothing due"
            message={
              filterClassId
                ? 'No assignments for this class.'
                : 'Add your first assignment to start tracking deadlines.'
            }
          >
            <Button title="Add Assignment" onPress={addButton.onPress} />
          </EmptyState>
        </View>
      ) : (
        <SectionList
          sections={sections}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          stickySectionHeadersEnabled={false}
          ListHeaderComponent={permissionDenied ? <NotificationBanner /> : null}
          renderSectionHeader={({ section }) => (
            <View style={styles.sectionHeader}>
              <Ionicons name="ellipse" size={9} color={section.meta.tint} />
              <Text style={[styles.sectionTitle, { color: section.meta.tint }]}>
                {section.meta.title}
              </Text>
              <View style={[styles.count, { backgroundColor: withAlpha(section.meta.tint, 0.15) }]}>
                <Text style={[styles.countText, { color: section.meta.tint }]}>
                  {section.data.length}
                </Text>
              </View>
            </View>
          )}
          renderItem={({ item }) => (
            <TaskCard
              assignment={item}
              schoolClass={getClass(item.classId)}
              onToggle={() => toggleComplete(item.id)}
              onPress={() => router.push(`/assignment/${item.id}`)}
            />
          )}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
        />
      )}
    </SafeAreaView>
  );
}

function ClassFilterRow({
  classes,
  selectedId,
  onSelect,
}: {
  classes: ReturnType<typeof useData>['classes'];
  selectedId: string | null;
  onSelect: (id: string | null) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.filterRow}
    >
      <FilterChip label="All" active={selectedId === null} onPress={() => onSelect(null)} />
      {classes.map((c) => (
        <FilterChip
          key={c.id}
          label={c.name}
          color={c.colorHex}
          active={selectedId === c.id}
          onPress={() => onSelect(c.id)}
        />
      ))}
    </ScrollView>
  );
}

function FilterChip({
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
      style={[
        styles.filterChip,
        { borderColor: color },
        active && { backgroundColor: color },
      ]}
    >
      <Text style={[styles.filterChipText, { color: active ? '#fff' : color }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  filterRow: {
    paddingHorizontal: 16,
    paddingBottom: 8,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1.5,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  separator: {
    height: 8,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 18,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  count: {
    minWidth: 22,
    paddingHorizontal: 6,
    paddingVertical: 1,
    borderRadius: 999,
    alignItems: 'center',
  },
  countText: {
    fontSize: 12,
    fontWeight: '700',
  },
  empty: {
    flex: 1,
  },
  bannerWrap: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
});
