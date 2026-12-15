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
import { listPreAnalysisHistory } from '../utils/preAnalysisHistory';

const stats = [
  { label: 'Événements analysés', value: '0', color: colors.primary },
  { label: 'Alertes élevées', value: '0', color: '#DC5B5B' },
  { label: 'Alertes moyennes', value: '0', color: '#D99A32' },
];

export default function DashboardScreen({ navigation, route }) {
  const userLabel = route.params?.userLabel ?? 'Analyste';
  const [history, setHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(true);
  const [historyError, setHistoryError] = useState(false);

  useFocusEffect(useCallback(() => {
    let isActive = true;
    setHistoryLoading(true);
    listPreAnalysisHistory()
      .then((entries) => {
        if (isActive) {
          setHistory(entries);
          setHistoryError(false);
        }
      })
      .catch(() => {
        if (isActive) setHistoryError(true);
      })
      .finally(() => {
        if (isActive) setHistoryLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, []));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <View style={styles.header}>
        <View>
          <BrandHeader />
          <Text style={styles.title}>Tableau de bord</Text>
          <Text style={styles.welcome}>Bienvenue, {userLabel}</Text>
        </View>

        <View style={styles.avatar}>
          <Text style={styles.avatarText}>LS</Text>
        </View>
      </View>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Centre de surveillance</Text>
        <Text style={styles.bannerText}>
          Importez un journal pour le préparer. Le moteur de sécurité n’est pas encore connecté.
        </Text>

        <Pressable
          style={styles.primaryButton}
          onPress={() => navigation.navigate('ImportLogs')}
        >
          <Text style={styles.primaryButtonText}>+ Nouvelle analyse</Text>
        </Pressable>
      </View>

      <Text style={styles.sectionTitle}>Vue d'ensemble</Text>

      {stats.map((stat) => (
        <View key={stat.label} style={styles.statCard}>
          <View style={[styles.indicator, { backgroundColor: stat.color }]} />
          <View style={styles.statTextContainer}>
            <Text style={styles.statLabel}>{stat.label}</Text>
            <Text style={styles.statValue}>{stat.value}</Text>
          </View>
        </View>
      ))}

      <Text style={styles.sectionTitle}>Activité récente</Text>

      {historyLoading ? (
        <View style={styles.emptyCard}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.emptyText}>Chargement des pré-analyses locales…</Text>
        </View>
      ) : historyError ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Historique indisponible</Text>
          <Text style={styles.emptyText}>Le stockage local n’a pas pu être lu.</Text>
        </View>
      ) : history.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucune pré-analyse confirmée</Text>
          <Text style={styles.emptyText}>
            Les fichiers apparaîtront ici après confirmation. Aucune analyse de sécurité n’est comptabilisée.
          </Text>
        </View>
      ) : (
        <View>
          {history.slice(0, 3).map((entry) => (
            <View key={entry.id} style={styles.historyCard}>
              <Text style={styles.historyName}>{entry.name}</Text>
              <Text style={styles.historyMeta}>
                {entry.extension ? entry.extension.toUpperCase() : 'Format inconnu'}
                {' · '}{formatHistoryDate(entry.confirmedAt)}
              </Text>
              <Text style={styles.historyStatus}>{entry.status}</Text>
            </View>
          ))}
        </View>
      )}

      <Pressable
        style={styles.historyButton}
        onPress={() => navigation.navigate('History')}
      >
        <Text style={styles.historyButtonText}>Historique et paramètres locaux ›</Text>
      </Pressable>
      <Text style={styles.localHistoryNote}>
        Historique local à cette installation ou à ce navigateur ; il n’est pas synchronisé entre appareils.
      </Text>

      <View style={styles.quickActions}>
        <Pressable
          style={styles.quickAction}
          onPress={() => navigation.navigate('Chronology')}
        >
          <Text style={styles.quickActionText}>Chronologie réelle</Text>
        </Pressable>
        <Pressable
          style={styles.quickAction}
          onPress={() => navigation.navigate('Results', { mode: 'demo' })}
        >
          <Text style={styles.quickActionText}>Aperçu fictif de détection</Text>
        </Pressable>
      </View>

      <Pressable
        style={styles.logoutButton}
        onPress={() => navigation.replace('Login')}
      >
        <Text style={styles.logoutText}>Retour à la connexion</Text>
      </Pressable>
    </ScrollView>
  );
}

function formatHistoryDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : date.toLocaleString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 35,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.ink,
    fontSize: 25,
    fontWeight: '800',
    marginTop: 7,
  },
  welcome: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 5,
  },
  avatar: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  banner: {
    backgroundColor: '#252343',
    borderRadius: 18,
    padding: 20,
    marginBottom: 28,
  },
  bannerTitle: {
    color: '#FFFFFF',
    fontSize: 19,
    fontWeight: '700',
  },
  bannerText: {
    color: '#D2D1E5',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 10,
  },
  primaryButton: {
    alignSelf: 'flex-start',
    backgroundColor: '#7869F0',
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginTop: 18,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 14,
  },
  statCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  indicator: {
    width: 5,
    height: 42,
    borderRadius: 5,
    marginRight: 14,
  },
  statTextContainer: {
    flex: 1,
  },
  statLabel: {
    color: colors.muted,
    fontSize: 13,
  },
  statValue: {
    color: colors.ink,
    fontSize: 23,
    fontWeight: '800',
    marginTop: 5,
  },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emptyTitle: {
    color: colors.ink,
    fontWeight: '700',
    fontSize: 15,
  },
  emptyText: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 8,
  },
  historyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  historyName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  historyMeta: {
    color: colors.muted,
    fontSize: 12,
    marginTop: 6,
  },
  historyStatus: {
    color: colors.accentInk,
    fontSize: 12,
    lineHeight: 17,
    marginTop: 7,
  },
  historyButton: {
    alignSelf: 'flex-start',
    paddingVertical: 11,
    paddingHorizontal: 4,
  },
  historyButtonText: {
    color: colors.primary,
    fontWeight: '800',
  },
  localHistoryNote: {
    color: '#7B8496',
    fontSize: 11,
    lineHeight: 16,
    marginBottom: 10,
  },
  quickActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 9,
    marginBottom: 8,
  },
  quickAction: {
    flexGrow: 1,
    flexBasis: '45%',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 11,
    paddingHorizontal: 12,
    paddingVertical: 13,
  },
  quickActionText: {
    color: colors.primary,
    fontSize: 12,
    lineHeight: 17,
    fontWeight: '800',
    textAlign: 'center',
  },
  logoutButton: {
    alignItems: 'center',
    padding: 15,
    marginTop: 15,
  },
  logoutText: {
    color: colors.primary,
    fontWeight: '700',
  },
});
