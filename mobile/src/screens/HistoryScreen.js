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
import {
  clearPreAnalysisHistory,
  deletePreAnalysisHistoryEntry,
  listPreAnalysisHistory,
} from '../utils/preAnalysisHistory';

function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) {
    return 'Taille inconnue';
  }
  if (bytes < 1024) return `${bytes} octets`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? 'Date inconnue' : date.toLocaleString();
}

export default function HistoryScreen({ navigation }) {
  const [entries, setEntries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pendingClear, setPendingClear] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [reloadToken, setReloadToken] = useState(0);

  useFocusEffect(useCallback(() => {
    let isCurrent = true;
    setIsLoading(true);
    listPreAnalysisHistory()
      .then((history) => {
        if (isCurrent) {
          setEntries(history);
          setLoadError(false);
        }
      })
      .catch(() => {
        if (isCurrent) setLoadError(true);
      })
      .finally(() => {
        if (isCurrent) setIsLoading(false);
      });

    return () => {
      isCurrent = false;
    };
  }, [reloadToken]));

  const handleDelete = async () => {
    if (!pendingDelete || isDeleting) return;
    setIsDeleting(true);
    setDeleteError('');

    try {
      await deletePreAnalysisHistoryEntry(pendingDelete.id);
      const updatedEntries = await listPreAnalysisHistory();
      setEntries(updatedEntries);
      setPendingDelete(null);
    } catch {
      setDeleteError('La suppression a échoué. L’entrée est conservée dans l’historique.');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleClear = async () => {
    if (isDeleting) return;
    setIsDeleting(true);
    setDeleteError('');
    try {
      await clearPreAnalysisHistory();
      setEntries(await listPreAnalysisHistory());
      setPendingClear(false);
    } catch {
      setDeleteError('Le nettoyage a échoué. L’historique local a été conservé.');
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Retour</Text>
      </Pressable>

      <BrandHeader />
      <Text style={styles.title}>Historique local</Text>
      <Text style={styles.subtitle}>
        Ces éléments sont des pré-analyses confirmées. Ils ne représentent pas des détections de sécurité.
      </Text>

      <Text style={styles.sectionTitle}>Pré-analyses confirmées</Text>

      {isLoading ? (
        <View style={styles.emptyCard}>
          <ActivityIndicator color={colors.primary} />
          <Text style={styles.emptyText}>Chargement de l’historique…</Text>
        </View>
      ) : loadError ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Impossible de lire l’historique</Text>
          <Text style={styles.emptyText}>Vérifiez l’accès au stockage local puis réessayez.</Text>
          <Pressable onPress={() => setReloadToken((value) => value + 1)} style={styles.inlineButton}>
            <Text style={styles.inlineButtonText}>Réessayer</Text>
          </Pressable>
        </View>
      ) : entries.length === 0 ? (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyTitle}>Aucune pré-analyse enregistrée</Text>
          <Text style={styles.emptyText}>Confirmez une pré-analyse pour créer la première entrée.</Text>
        </View>
      ) : entries.map((entry) => (
        <View key={entry.id} style={styles.entryCard}>
          <Text style={styles.entryName}>{entry.name}</Text>
          <Text style={styles.detail}>Date : {formatDate(entry.confirmedAt)}</Text>
          <Text style={styles.detail}>Format : {entry.extension ? entry.extension.toUpperCase() : 'Inconnu'}</Text>
          <Text style={styles.detail}>Taille : {formatFileSize(entry.size)}</Text>
          {entry.mimeType ? <Text style={styles.detail}>Type MIME : {entry.mimeType}</Text> : null}
          <View style={styles.statsRow}>
            <Text style={styles.stat}>Total : {entry.totalLines}</Text>
            <Text style={styles.stat}>Non vides : {entry.nonEmptyLines}</Text>
            <Text style={styles.stat}>Vides : {entry.emptyLines}</Text>
          </View>
          <Text style={styles.status}>{entry.status}</Text>
          <Pressable
            onPress={() => {
              setDeleteError('');
              setPendingDelete(entry);
            }}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteButtonText}>Supprimer cette entrée</Text>
          </Pressable>
        </View>
      ))}

      <View style={styles.analysisEmptyCard}>
        <Text style={styles.settingsTitle}>Analyses de sécurité exécutées</Text>
        <Text style={styles.emptyText}>
          Aucune analyse réelle n’est enregistrée : le moteur de détection et le backend ne sont pas intégrés.
        </Text>
      </View>

      <View style={styles.settingsCard}>
        <Text style={styles.settingsTitle}>Paramètres locaux</Text>
        <Text style={styles.emptyText}>
          Le nettoyage supprime uniquement les métadonnées et statistiques des pré-analyses enregistrées sur cet appareil ou ce navigateur.
        </Text>
        <Pressable
          disabled={entries.length === 0 || isDeleting}
          onPress={() => {
            setDeleteError('');
            setPendingDelete(null);
            setPendingClear(true);
          }}
          style={[styles.deleteButton, entries.length === 0 && styles.disabledButton]}
        >
          <Text style={styles.deleteButtonText}>Vider l’historique local</Text>
        </Pressable>
      </View>

      <Text style={styles.localNote}>
        L’historique reste sur ce navigateur ou cette installation. Il n’est pas synchronisé entre Chrome et l’iPhone.
      </Text>

      {pendingDelete ? (
        <View style={styles.confirmCard}>
          <Text style={styles.confirmTitle}>Confirmer la suppression</Text>
          <Text style={styles.confirmText}>Supprimer « {pendingDelete.name} » de l’historique local ?</Text>
          {deleteError ? <Text style={styles.errorText}>{deleteError}</Text> : null}
          <View style={styles.confirmActions}>
            <Pressable disabled={isDeleting} onPress={() => setPendingDelete(null)} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </Pressable>
            <Pressable disabled={isDeleting} onPress={handleDelete} style={styles.confirmDeleteButton}>
              <Text style={styles.confirmDeleteText}>{isDeleting ? 'Suppression…' : 'Supprimer'}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {pendingClear ? (
        <View style={styles.confirmCard}>
          <Text style={styles.confirmTitle}>Confirmer le nettoyage</Text>
          <Text style={styles.confirmText}>Supprimer toutes les pré-analyses de cet historique local ?</Text>
          {deleteError ? <Text style={styles.errorText}>{deleteError}</Text> : null}
          <View style={styles.confirmActions}>
            <Pressable disabled={isDeleting} onPress={() => setPendingClear(false)} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Annuler</Text>
            </Pressable>
            <Pressable disabled={isDeleting} onPress={handleClear} style={styles.confirmDeleteButton}>
              <Text style={styles.confirmDeleteText}>{isDeleting ? 'Nettoyage…' : 'Tout supprimer'}</Text>
            </Pressable>
          </View>
        </View>
      ) : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { paddingHorizontal: 22, paddingTop: 50, paddingBottom: 40 },
  backButton: { alignSelf: 'flex-start', paddingVertical: 8, marginBottom: 18 },
  backText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  eyebrow: { color: colors.primary, fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  title: { color: colors.ink, fontSize: 27, fontWeight: '800', marginTop: 9 },
  subtitle: { color: colors.muted, fontSize: 14, lineHeight: 21, marginTop: 9, marginBottom: 20 },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 20, borderWidth: 1, borderColor: colors.border },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: '800', marginBottom: 12 },
  emptyTitle: { color: colors.ink, fontWeight: '800', fontSize: 15 },
  emptyText: { color: colors.muted, fontSize: 13, lineHeight: 20, marginTop: 8 },
  entryCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, marginBottom: 12, borderWidth: 1, borderColor: colors.border },
  entryName: { color: colors.ink, fontSize: 16, fontWeight: '800' },
  detail: { color: colors.muted, fontSize: 13, marginTop: 7 },
  statsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 7, marginTop: 12 },
  stat: { color: colors.accentInk, backgroundColor: colors.accent, borderRadius: 7, paddingHorizontal: 8, paddingVertical: 6, fontSize: 11, fontWeight: '700' },
  status: { color: colors.accentInk, fontSize: 12, lineHeight: 18, marginTop: 11 },
  deleteButton: { alignSelf: 'flex-start', paddingVertical: 10, marginTop: 5 },
  deleteButtonText: { color: '#B42323', fontSize: 13, fontWeight: '700' },
  localNote: { color: '#7B8496', fontSize: 12, lineHeight: 18, marginVertical: 10 },
  settingsCard: { backgroundColor: '#FFFFFF', borderRadius: 14, padding: 16, marginTop: 8, borderWidth: 1, borderColor: colors.border },
  analysisEmptyCard: { backgroundColor: colors.accent, borderRadius: 14, padding: 16, marginTop: 8, marginBottom: 12 },
  settingsTitle: { color: colors.ink, fontSize: 15, fontWeight: '800' },
  disabledButton: { opacity: 0.45 },
  inlineButton: { alignSelf: 'flex-start', paddingVertical: 10 },
  inlineButtonText: { color: colors.primary, fontWeight: '700' },
  confirmCard: { backgroundColor: '#FFF8E7', borderWidth: 1, borderColor: '#E8C96A', borderRadius: 14, padding: 16, marginTop: 10 },
  confirmTitle: { color: '#513F13', fontSize: 15, fontWeight: '800' },
  confirmText: { color: '#514B3C', fontSize: 13, lineHeight: 19, marginTop: 8 },
  errorText: { color: '#A33232', fontSize: 13, marginTop: 8 },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10, marginTop: 14 },
  cancelButton: { paddingVertical: 10, paddingHorizontal: 12 },
  cancelButtonText: { color: colors.primary, fontWeight: '700' },
  confirmDeleteButton: { backgroundColor: '#B42323', borderRadius: 8, paddingVertical: 10, paddingHorizontal: 14 },
  confirmDeleteText: { color: '#FFFFFF', fontWeight: '700' },
});
