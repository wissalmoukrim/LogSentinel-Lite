import React from 'react';
import colors from '../theme/colors';
import { StyleSheet, Text, View } from 'react-native';

const palette = {
  critical: { background: '#FDE8E8', text: '#A32323', label: 'Critique' },
  high: { background: '#FDEDE5', text: '#A64116', label: 'Élevée' },
  medium: { background: '#FFF3D6', text: '#795B0E', label: 'Moyenne' },
  low: { background: '#E8F1FF', text: '#2854A2', label: 'Faible' },
  info: { background: colors.accent, text: colors.accentInk, label: 'Info' },
};

export default function SeverityBadge({ severity }) {
  const colors = palette[severity] || palette.info;
  return (
    <View style={[styles.badge, { backgroundColor: colors.background }]}>
      <Text style={[styles.text, { color: colors.text }]}>{colors.label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: { alignSelf: 'flex-start', borderRadius: 7, paddingHorizontal: 9, paddingVertical: 5 },
  text: { fontSize: 11, fontWeight: '800' },
});
