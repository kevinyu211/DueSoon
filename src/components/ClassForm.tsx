import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { FormHeader } from '@/components/FormHeader';
import { useData } from '@/store/DataContext';
import { CLASS_PALETTE, Colors, DEFAULT_CLASS_COLOR } from '@/theme';

export function ClassForm({ classId }: { classId?: string }) {
  const router = useRouter();
  const { getClass, addClass, updateClass, deleteClass } = useData();

  const existing = classId ? getClass(classId) : undefined;
  const isEditing = !!existing;

  const [name, setName] = useState(existing?.name ?? '');
  const [colorHex, setColorHex] = useState(existing?.colorHex ?? DEFAULT_CLASS_COLOR);

  useEffect(() => {
    if (classId && !existing) router.back();
  }, [classId, existing, router]);

  const canSave = name.trim().length > 0;

  const handleSave = async () => {
    if (!canSave) return;
    if (existing) {
      await updateClass(existing.id, name.trim(), colorHex);
    } else {
      await addClass(name.trim(), colorHex);
    }
    router.back();
  };

  const handleDelete = () => {
    if (!existing) return;
    Alert.alert(
      'Delete class?',
      'Assignments in this class are kept but lose their class label.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteClass(existing.id);
            router.back();
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FormHeader
        title={isEditing ? 'Edit Class' : 'New Class'}
        onCancel={() => router.back()}
        onSave={handleSave}
        saveDisabled={!canSave}
      />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>NAME</Text>
        <View style={styles.card}>
          <TextInput
            style={styles.input}
            placeholder="Class name"
            placeholderTextColor={Colors.secondaryText}
            value={name}
            onChangeText={setName}
            autoFocus={!isEditing}
          />
        </View>

        <Text style={styles.label}>COLOR</Text>
        <View style={[styles.card, styles.swatchGrid]}>
          {CLASS_PALETTE.map((swatch) => (
            <Pressable
              key={swatch.hex}
              onPress={() => setColorHex(swatch.hex)}
              accessibilityLabel={swatch.name}
              style={[styles.swatch, { backgroundColor: swatch.hex }]}
            >
              {colorHex === swatch.hex ? (
                <Ionicons name="checkmark" size={20} color="#fff" />
              ) : null}
            </Pressable>
          ))}
        </View>

        {isEditing ? (
          <Button
            title="Delete Class"
            variant="danger"
            onPress={handleDelete}
            style={styles.deleteButton}
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    gap: 6,
  },
  label: {
    fontSize: 12,
    fontWeight: '700',
    color: Colors.secondaryText,
    letterSpacing: 0.5,
    marginLeft: 4,
    marginTop: 12,
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: 12,
    paddingHorizontal: 14,
  },
  input: {
    fontSize: 16,
    color: Colors.text,
    paddingVertical: 14,
  },
  swatchGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 14,
    paddingVertical: 16,
  },
  swatch: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButton: {
    marginTop: 24,
  },
});
