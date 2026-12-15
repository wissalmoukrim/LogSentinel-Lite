import React from 'react';
import colors from '../theme/colors';
import { StyleSheet, Text, View } from 'react-native';

export default function DemoBanner() {
  return (
    <View style={styles.container} accessibilityRole="summary">
      <Text style={styles.title}>DÉMONSTRATION — DONNÉES FICTIVES</Text>
      <Text style={styles.description}>
        Ces exemples ne proviennent pas d’un fichier importé et ne représentent pas une détection réelle.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { backgroundColor: colors.accent, borderColor: '#D8D0FF', borderWidth: 1, borderRadius: 14, padding: 14, marginBottom: 16 },
  title: { color: colors.accentInk, fontSize: 12, fontWeight: '900', letterSpacing: 0.4 },
  description: { color: colors.ink, fontSize: 12, lineHeight: 17, marginTop: 5 },
});
