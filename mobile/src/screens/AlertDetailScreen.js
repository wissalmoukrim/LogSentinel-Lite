import React, { useState } from 'react';
import colors from '../theme/colors';
import BrandHeader from '../components/BrandHeader';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import DemoBanner from '../components/DemoBanner';
import SeverityBadge from '../components/SeverityBadge';
const {
  DEMO_STATUSES,
  getDemoAlert,
  updateDemoAlertStatus,
} = require('../utils/demoSecurityData');

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : date.toLocaleString();
}

export default function AlertDetailScreen({ navigation, route }) {
  const demo = route.params?.mode === 'demo';
  const [alert, setAlert] = useState(() => (
    demo ? getDemoAlert(route.params?.alertId) : null
  ));

  const handleStatusChange = (status) => {
    const updated = updateDemoAlertStatus(alert?.id, status);
    if (updated) setAlert(updated);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Retour</Text>
      </Pressable>
      <BrandHeader />
      <Text style={styles.title}>Détail de l’alerte</Text>

      {!demo || !alert ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Alerte indisponible</Text>
          <Text style={styles.bodyText}>
            Aucune alerte réelle n’est chargée. Les alertes sont accessibles uniquement dans le jeu de démonstration fictif.
          </Text>
        </View>
      ) : (
        <>
          <DemoBanner />
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <SeverityBadge severity={alert.severity} />
              <Text style={styles.status}>{alert.status}</Text>
            </View>
            <Text style={styles.alertTitle}>{alert.title}</Text>
            <Text style={styles.meta}>Date : {formatDate(alert.occurredAt)}</Text>
            <Text style={styles.meta}>Source : {alert.source}</Text>
            <Text style={styles.meta}>Règle : {alert.rule}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Motif</Text>
            <Text style={styles.bodyText}>{alert.reason}</Text>
            <Text style={styles.cardTitle}>Explication</Text>
            <Text style={styles.bodyText}>{alert.explanation}</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Contexte disponible</Text>
            {alert.context.map((item) => (
              <Text key={item} style={styles.contextItem}>• {item}</Text>
            ))}
            <Text style={styles.mitreNote}>
              Aucune technique MITRE ATT&CK n’est attribuée à cet exemple.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Statut local de démonstration</Text>
            <Text style={styles.bodyText}>
              Le changement est conservé dans la source fictive pendant cette session. Aucun backend n’est connecté.
            </Text>
            <View style={styles.statusOptions}>
              {DEMO_STATUSES.map((status) => (
                <Pressable
                  key={status}
                  accessibilityRole="button"
                  accessibilityState={{ selected: alert.status === status }}
                  onPress={() => handleStatusChange(status)}
                  style={[styles.statusOption, alert.status === status && styles.statusOptionSelected]}
                >
                  <Text style={[styles.statusOptionText, alert.status === status && styles.statusOptionTextSelected]}>
                    {status}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 22, paddingTop: 48, paddingBottom: 40 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 18 },
  backText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  card: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 18, borderWidth: 1, borderColor: colors.border, marginBottom: 13 },
  headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  status: { color: colors.muted, fontSize: 12, fontWeight: '800' },
  alertTitle: { color: colors.ink, fontSize: 18, lineHeight: 24, fontWeight: '800', marginTop: 13 },
  meta: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 7 },
  cardTitle: { color: colors.ink, fontSize: 15, fontWeight: '800', marginTop: 3 },
  bodyText: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 7, marginBottom: 12 },
  contextItem: { color: colors.accentInk, fontSize: 13, lineHeight: 19, marginTop: 7 },
  mitreNote: { color: '#7B8496', fontSize: 12, lineHeight: 17, marginTop: 13 },
  statusOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 4 },
  statusOption: { borderRadius: 9, borderWidth: 1, borderColor: colors.border, paddingHorizontal: 12, paddingVertical: 10 },
  statusOptionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  statusOptionText: { color: colors.ink, fontSize: 12, fontWeight: '700' },
  statusOptionTextSelected: { color: '#FFFFFF' },
});
