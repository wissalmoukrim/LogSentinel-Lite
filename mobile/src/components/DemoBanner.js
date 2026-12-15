import React from 'react';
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
  container: { backgroundColor: '#FFF3D6', borderColor: '#E8C96A', borderWidth: 1, borderRadius: 12, padding: 13, marginBottom: 16 },
  title: { color: '#624B10', fontSize: 12, fontWeight: '900', letterSpacing: 0.4 },
  description: { color: '#514B3C', fontSize: 12, lineHeight: 17, marginTop: 5 },
});
