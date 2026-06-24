import DateTimePicker, {
  DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatDate, formatTime } from '@/logic/datetime';
import { Colors } from '@/theme';

interface DateTimeFieldProps {
  label: string;
  value: Date;
  mode: 'date' | 'time';
  onChange: (date: Date) => void;
}

/**
 * A labeled date or time field. iOS shows the compact inline picker; Android
 * shows the value and opens the system dialog on tap.
 */
export function DateTimeField({ label, value, mode, onChange }: DateTimeFieldProps) {
  const [show, setShow] = useState(false);

  const handleChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS !== 'ios') setShow(false);
    if (event.type === 'set' && selected) onChange(selected);
  };

  if (Platform.OS === 'ios') {
    return (
      <View style={styles.row}>
        <Text style={styles.label}>{label}</Text>
        <DateTimePicker value={value} mode={mode} display="default" onChange={handleChange} />
      </View>
    );
  }

  return (
    <View>
      <Pressable style={styles.row} onPress={() => setShow(true)}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {mode === 'date' ? formatDate(value) : formatTime(value)}
        </Text>
      </Pressable>
      {show ? (
        <DateTimePicker value={value} mode={mode} display="default" onChange={handleChange} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 44,
  },
  label: {
    fontSize: 16,
    color: Colors.text,
  },
  value: {
    fontSize: 16,
    color: Colors.tint,
  },
});
