import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import colors from '../theme/colors';

export default function BrandHeader() {
  return (
    <View style={styles.row} accessibilityLabel="LogSentinel Lite">
      <View style={styles.mark}>
        <Text style={styles.markText}>S</Text>
      </View>
      <Text style={styles.brand}>LogSentinel</Text>
      <View style={styles.pill}>
        <Text style={styles.pillText}>LITE</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 9, marginBottom: 15 },
  mark: { width: 36, height: 36, borderRadius: 11, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  markText: { color: colors.white, fontSize: 18, fontWeight: '900' },
  brand: { color: colors.ink, fontSize: 17, fontWeight: '900', letterSpacing: -0.6 },
  pill: { backgroundColor: colors.accent, paddingHorizontal: 7, paddingVertical: 4, borderRadius: 6 },
  pillText: { color: colors.accentInk, fontSize: 10, fontWeight: '900', letterSpacing: 0.5 },
});
