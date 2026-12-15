import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';

export default function FilterChip({ label, selected, onPress, disabled = false }) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.chip, selected && styles.selected, disabled && styles.disabled]}
    >
      <Text style={[styles.label, selected && styles.selectedLabel]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1, borderColor: '#DDE2EE', borderRadius: 20, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#FFFFFF' },
  selected: { backgroundColor: '#6254D8', borderColor: '#6254D8' },
  disabled: { opacity: 0.45 },
  label: { color: '#30394D', fontSize: 12, fontWeight: '700' },
  selectedLabel: { color: '#FFFFFF' },
});
