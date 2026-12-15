import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import DemoBanner from '../components/DemoBanner';
import FilterChip from '../components/FilterChip';
import SeverityBadge from '../components/SeverityBadge';
const { getDemoAlerts, getDemoEvents } = require('../utils/demoSecurityData');

const SEVERITY_FILTERS = [
  { value: 'all', label: 'Toutes' },
  { value: 'critical', label: 'Critique' },
  { value: 'high', label: 'Élevée' },
  { value: 'medium', label: 'Moyenne' },
  { value: 'low', label: 'Faible' },
];

function SummaryCard({ label, value }) {
  return (
    <View style={styles.summaryCard}>
      <Text style={styles.summaryValue}>{value}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : date.toLocaleString();
}

export default function ResultsScreen({ navigation, route }) {
  const demo = route.params?.mode === 'demo';
  const preparedFile = route.params?.file || null;
  const [alerts, setAlerts] = useState([]);
  const [eventCount, setEventCount] = useState(0);
  const [severityFilter, setSeverityFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(demo);

  useFocusEffect(useCallback(() => {
    if (!demo) {
      setAlerts([]);
      setEventCount(0);
      setIsLoading(false);
      return undefined;
    }

    let isActive = true;
    setIsLoading(true);
    Promise.resolve().then(() => {
      if (isActive) {
        setAlerts(getDemoAlerts());
        setEventCount(getDemoEvents().length);
        setIsLoading(false);
      }
    });

    return () => {
      isActive = false;
    };
  }, [demo]));

  const filteredAlerts = alerts.filter((alert) => (
    severityFilter === 'all' || alert.severity === severityFilter
  ));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Retour</Text>
      </Pressable>

      <Text style={styles.eyebrow}>LOGSENTINEL LITE</Text>
      <Text style={styles.title}>{demo ? 'Résultats — démonstration' : 'Résultats'}</Text>
      {demo ? <DemoBanner /> : null}

      {!demo ? (
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Fichier préparé</Text>
          <Text style={styles.fileName}>{preparedFile?.name || 'Fichier confirmé'}</Text>
          <Text style={styles.infoText}>
            Aucun moteur d’analyse n’est connecté. Aucun événement de sécurité n’a été traité et aucune alerte n’a été produite.
          </Text>
          {preparedFile ? (
            <Text style={styles.infoText}>
              Lignes de pré-analyse : {preparedFile.totalLines} au total, {preparedFile.nonEmptyLines} non vides et {preparedFile.emptyLines} vides. Ces nombres ne sont pas des événements analysés.
            </Text>
          ) : null}
        </View>
      ) : null}

      <View style={styles.summaryGrid}>
        <SummaryCard label={demo ? 'Événements fictifs' : 'Événements traités'} value={isLoading ? '…' : eventCount} />
        <SummaryCard label={demo ? 'Alertes fictives' : 'Alertes détectées'} value={isLoading ? '…' : (demo ? alerts.length : 0)} />
        <SummaryCard label="Critiques" value={isLoading ? '…' : (demo ? alerts.filter((item) => item.severity === 'critical').length : 0)} />
      </View>

      {!demo ? (
        <View style={styles.waitCard}>
          <ActivityIndicator color="#6254D8" />
          <Text style={styles.waitTitle}>En attente du moteur de sécurité</Text>
          <Text style={styles.infoText}>
            La pré-analyse a préparé le fichier, mais ne l’a pas analysé. Ces compteurs restent à zéro jusqu’à l’intégration du parsing et des règles.
          </Text>
        </View>
      ) : null}

      <Text style={styles.sectionTitle}>Alertes</Text>
      {demo ? (
        <View style={styles.filterRow}>
          {SEVERITY_FILTERS.map((filter) => (
            <FilterChip
              key={filter.value}
              label={filter.label}
              selected={severityFilter === filter.value}
              onPress={() => setSeverityFilter(filter.value)}
            />
          ))}
        </View>
      ) : null}

      {isLoading ? (
        <View style={styles.emptyCard}><ActivityIndicator color="#6254D8" /></View>
      ) : !demo ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucune alerte réelle disponible</Text>
          <Text style={styles.infoText}>Le moteur de détection n’est pas encore intégré.</Text>
        </View>
      ) : filteredAlerts.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucune alerte pour ce filtre</Text>
          <Text style={styles.infoText}>Essayez une autre sévérité dans le jeu fictif.</Text>
        </View>
      ) : filteredAlerts.map((alert) => (
        <Pressable
          key={alert.id}
          onPress={() => navigation.navigate('AlertDetail', { alertId: alert.id, mode: 'demo' })}
          style={styles.alertCard}
        >
          <View style={styles.alertTopRow}>
            <SeverityBadge severity={alert.severity} />
            <Text style={styles.alertStatus}>{alert.status}</Text>
          </View>
          <Text style={styles.alertTitle}>{alert.title}</Text>
          <Text style={styles.infoText}>{alert.reason}</Text>
          <Text style={styles.alertMeta}>{alert.source} · {formatDate(alert.occurredAt)}</Text>
          <Text style={styles.openLink}>Ouvrir le détail ›</Text>
        </Pressable>
      ))}

      <Pressable
        onPress={() => navigation.navigate('Chronology', { mode: demo ? 'demo' : 'real' })}
        style={styles.secondaryButton}
      >
        <Text style={styles.secondaryButtonText}>Ouvrir la chronologie</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F4F6FC' },
  content: { paddingHorizontal: 22, paddingTop: 48, paddingBottom: 40 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 18 },
  backText: { color: '#6254D8', fontSize: 15, fontWeight: '700' },
  eyebrow: { color: '#6254D8', fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: '#172033', fontSize: 27, fontWeight: '800', marginTop: 8, marginBottom: 16 },
  infoCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: '#E6EAF3', marginBottom: 15 },
  infoTitle: { color: '#172033', fontSize: 15, fontWeight: '800' },
  fileName: { color: '#30394D', fontSize: 14, fontWeight: '700', marginTop: 7 },
  infoText: { color: '#697386', fontSize: 13, lineHeight: 19, marginTop: 8 },
  summaryGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginBottom: 20 },
  summaryCard: { flexGrow: 1, flexBasis: '30%', minWidth: 95, backgroundColor: '#FFFFFF', borderRadius: 13, padding: 13, borderWidth: 1, borderColor: '#E9ECF4' },
  summaryValue: { color: '#6254D8', fontSize: 22, fontWeight: '800' },
  summaryLabel: { color: '#697386', fontSize: 11, lineHeight: 16, marginTop: 4 },
  waitCard: { backgroundColor: '#EEEAFE', borderRadius: 15, padding: 18, alignItems: 'center', marginBottom: 20 },
  waitTitle: { color: '#493AA7', fontWeight: '800', fontSize: 15, marginTop: 10 },
  sectionTitle: { color: '#172033', fontSize: 18, fontWeight: '800', marginBottom: 12 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 20, borderWidth: 1, borderColor: '#E9ECF4', marginBottom: 12 },
  emptyTitle: { color: '#30394D', fontWeight: '800', fontSize: 15 },
  alertCard: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 17, marginBottom: 11, borderWidth: 1, borderColor: '#E6EAF3' },
  alertTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  alertStatus: { color: '#697386', fontSize: 12, fontWeight: '700' },
  alertTitle: { color: '#172033', fontSize: 15, lineHeight: 21, fontWeight: '800', marginTop: 11 },
  alertMeta: { color: '#697386', fontSize: 11, marginTop: 9 },
  openLink: { color: '#6254D8', fontSize: 13, fontWeight: '800', marginTop: 12 },
  secondaryButton: { alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 11, padding: 15, marginTop: 6, borderWidth: 1, borderColor: '#DDE2EE' },
  secondaryButtonText: { color: '#6254D8', fontWeight: '800' },
});
