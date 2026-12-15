import React, { useCallback, useState } from 'react';
import colors from '../theme/colors';
import BrandHeader from '../components/BrandHeader';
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

const FILTERS = {
  date: [
    { value: 'all', label: 'Toutes dates' },
    { value: '24h', label: '24 h' },
    { value: '7d', label: '7 jours' },
  ],
  source: [
    { value: 'all', label: 'Toutes sources' },
    { value: 'auth-demo.log', label: 'Auth' },
    { value: 'firewall-demo.csv', label: 'Firewall' },
    { value: 'system-demo.log', label: 'Système' },
  ],
  severity: [
    { value: 'all', label: 'Toutes sévérités' },
    { value: 'critical', label: 'Critique' },
    { value: 'high', label: 'Élevée' },
    { value: 'medium', label: 'Moyenne' },
    { value: 'low', label: 'Faible' },
    { value: 'info', label: 'Info' },
  ],
  status: [
    { value: 'all', label: 'Tous statuts' },
    { value: 'Ouverte', label: 'Ouverte' },
    { value: 'En cours', label: 'En cours' },
    { value: 'Résolue', label: 'Résolue' },
    { value: 'Sans alerte', label: 'Sans alerte' },
  ],
};

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : date.toLocaleString();
}

function FilterGroup({ title, items, value, onChange }) {
  return (
    <View style={styles.filterGroup}>
      <Text style={styles.filterTitle}>{title}</Text>
      <View style={styles.filterRow}>
        {items.map((item) => (
          <FilterChip
            key={item.value}
            label={item.label}
            selected={value === item.value}
            onPress={() => onChange(item.value)}
          />
        ))}
      </View>
    </View>
  );
}

export default function ChronologyScreen({ navigation, route }) {
  const [demoMode, setDemoMode] = useState(route.params?.mode === 'demo');
  const [events, setEvents] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [dateFilter, setDateFilter] = useState('all');
  const [sourceFilter, setSourceFilter] = useState('all');
  const [severityFilter, setSeverityFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedEvent, setSelectedEvent] = useState(null);

  useFocusEffect(useCallback(() => {
    if (!demoMode) {
      setEvents([]);
      setAlerts([]);
      return undefined;
    }

    let isCurrent = true;
    setIsLoading(true);
    Promise.resolve().then(() => {
      if (isCurrent) {
        setEvents(getDemoEvents().sort((a, b) => new Date(b.occurredAt) - new Date(a.occurredAt)));
        setAlerts(getDemoAlerts());
        setIsLoading(false);
      }
    });
    return () => { isCurrent = false; };
  }, [demoMode]));

  const alertById = new Map(alerts.map((alert) => [alert.id, alert]));
  const filteredEvents = events.filter((event) => {
    const eventTime = new Date(event.occurredAt).getTime();
    const now = Date.now();
    const dateMatches = dateFilter === 'all'
      || (dateFilter === '24h' && now - eventTime <= 24 * 60 * 60 * 1000)
      || (dateFilter === '7d' && now - eventTime <= 7 * 24 * 60 * 60 * 1000);
    const relatedAlert = event.alertId ? alertById.get(event.alertId) : null;
    const eventStatus = relatedAlert?.status || 'Sans alerte';

    return dateMatches
      && (sourceFilter === 'all' || event.source === sourceFilter)
      && (severityFilter === 'all' || event.severity === severityFilter)
      && (statusFilter === 'all' || eventStatus === statusFilter);
  });

  const handleEventPress = (event) => {
    if (event.alertId) {
      navigation.navigate('AlertDetail', { alertId: event.alertId, mode: 'demo' });
    } else {
      setSelectedEvent(event);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Retour</Text>
      </Pressable>
      <BrandHeader />
      <Text style={styles.title}>Chronologie</Text>

      {demoMode ? (
        <DemoBanner />
      ) : (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucune chronologie réelle disponible</Text>
          <Text style={styles.bodyText}>
            Les événements apparaîtront ici quand le parsing et le backend seront intégrés.
          </Text>
          <Pressable onPress={() => setDemoMode(true)} style={styles.demoButton}>
            <Text style={styles.demoButtonText}>Explorer les exemples fictifs</Text>
          </Pressable>
        </View>
      )}

      {demoMode ? (
        <>
          <FilterGroup title="Date" items={FILTERS.date} value={dateFilter} onChange={setDateFilter} />
          <FilterGroup title="Source" items={FILTERS.source} value={sourceFilter} onChange={setSourceFilter} />
          <FilterGroup title="Sévérité" items={FILTERS.severity} value={severityFilter} onChange={setSeverityFilter} />
          <FilterGroup title="Statut" items={FILTERS.status} value={statusFilter} onChange={setStatusFilter} />

          {isLoading ? <ActivityIndicator color={colors.primary} /> : null}
          {!isLoading && filteredEvents.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Aucun événement pour ces filtres</Text>
              <Text style={styles.bodyText}>Modifiez un filtre pour voir les exemples correspondants.</Text>
            </View>
          ) : null}

          {filteredEvents.map((event) => {
            const alert = event.alertId ? alertById.get(event.alertId) : null;
            return (
              <Pressable key={event.id} onPress={() => handleEventPress(event)} style={styles.eventCard}>
                <View style={styles.eventHeader}>
                  <SeverityBadge severity={event.severity} />
                  <Text style={styles.eventTime}>{formatDate(event.occurredAt)}</Text>
                </View>
                <Text style={styles.eventSummary}>{event.summary}</Text>
                <Text style={styles.eventMeta}>{event.source} · {alert?.status || 'Sans alerte'}</Text>
                <Text style={styles.openLink}>{alert ? 'Ouvrir l’alerte ›' : 'Afficher le détail ›'}</Text>
              </Pressable>
            );
          })}
        </>
      ) : null}

      {selectedEvent ? (
        <View style={styles.eventDetail}>
          <Text style={styles.detailTitle}>Détail de l’événement fictif</Text>
          <Text style={styles.bodyText}>{selectedEvent.summary}</Text>
          <Text style={styles.eventMeta}>{selectedEvent.source} · {formatDate(selectedEvent.occurredAt)}</Text>
          <Pressable onPress={() => setSelectedEvent(null)} style={styles.closeButton}>
            <Text style={styles.openLink}>Fermer</Text>
          </Pressable>
        </View>
      ) : null}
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
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 15, padding: 18, marginBottom: 15, borderWidth: 1, borderColor: colors.border },
  emptyTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  bodyText: { color: colors.muted, fontSize: 13, lineHeight: 19, marginTop: 8 },
  demoButton: { alignSelf: 'flex-start', backgroundColor: colors.primary, borderRadius: 9, paddingHorizontal: 13, paddingVertical: 11, marginTop: 13 },
  demoButtonText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
  filterGroup: { marginBottom: 12 },
  filterTitle: { color: colors.ink, fontSize: 12, fontWeight: '800', marginBottom: 7 },
  filterRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  eventCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, marginTop: 10, borderWidth: 1, borderColor: colors.border },
  eventHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  eventTime: { color: colors.muted, fontSize: 11, flexShrink: 1, textAlign: 'right' },
  eventSummary: { color: colors.ink, fontSize: 14, fontWeight: '700', lineHeight: 20, marginTop: 11 },
  eventMeta: { color: colors.muted, fontSize: 11, marginTop: 7 },
  openLink: { color: colors.primary, fontSize: 12, fontWeight: '800', marginTop: 11 },
  eventDetail: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, marginTop: 15, borderColor: colors.primary, borderWidth: 1 },
  detailTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  closeButton: { alignSelf: 'flex-start' },
});
