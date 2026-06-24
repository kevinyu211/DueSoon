import { StyleSheet, Text, View } from 'react-native';

import { SchoolClass } from '@/types';
import { withAlpha } from '@/theme';

export function ClassChip({ schoolClass }: { schoolClass: SchoolClass }) {
  return (
    <View style={[styles.chip, { backgroundColor: withAlpha(schoolClass.colorHex, 0.18) }]}>
      <Text style={[styles.label, { color: schoolClass.colorHex }]} numberOfLines={1}>
        {schoolClass.name}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
    alignSelf: 'flex-start',
  },
  label: {
    fontSize: 11,
    fontWeight: '600',
  },
});
