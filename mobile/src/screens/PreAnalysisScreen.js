import React, { useEffect, useRef, useState } from 'react';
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
import { getPickedWebFile } from '../utils/pickedWebFileStore';
import { saveConfirmedPreAnalysis } from '../utils/preAnalysisHistory';
const {
  analyzeLogText,
  ensureWithinFileSizeLimit,
} = require('../utils/logFileAnalysis');
const { readPickedFileText } = require('../utils/pickedFileReader');

function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) {
    return 'Taille inconnue';
  }

  if (bytes < 1024) return `${bytes} octets`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} Ko`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export default function PreAnalysisScreen({ navigation, route }) {
  const { name, uri, extension, size, mimeType, confirmationId } = route.params ?? {};
  const [readState, setReadState] = useState({ status: 'loading', stats: null });
  const [isSaving, setIsSaving] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [saveError, setSaveError] = useState('');
  const saveLock = useRef(false);

  useEffect(() => {
    let isCurrentScreen = true;

    const readFile = async () => {
      setReadState({ status: 'loading', stats: null });
      setIsSaved(false);
      setSaveError('');

      try {
        ensureWithinFileSizeLimit(size);
        const result = await readPickedFileText({
          uri,
          webFile: getPickedWebFile(),
        });
        const stats = analyzeLogText(result.text, extension);

        if (stats.byteLength > 10 * 1024 * 1024) {
          const error = new Error('Le fichier dépasse la limite de 10 Mo.');
          error.code = 'FILE_TOO_LARGE';
          throw error;
        }

        if (isCurrentScreen) {
          setReadState({
            status: result.text.length === 0 ? 'empty' : 'readable',
            stats,
          });
        }
      } catch (error) {
        if (isCurrentScreen) {
          setReadState({
            status: 'error',
            stats: null,
            message: error?.code === 'FILE_TOO_LARGE'
              ? 'Ce fichier dépasse la limite de 10 Mo. Revenez à l’import et choisissez un fichier plus petit.'
              : 'Le fichier est illisible ou n’est plus accessible. Revenez à l’import et sélectionnez-le à nouveau.',
          });
        }
      }
    };

    readFile();
    return () => {
      isCurrentScreen = false;
    };
  }, [uri, extension, size]);

  const metadataPartial = !Number.isFinite(size) || size < 0 || !mimeType || !extension;
  const statusLabel = readState.status === 'loading'
    ? 'Lecture du fichier…'
    : readState.status === 'error'
      ? 'Fichier illisible'
      : readState.status === 'empty'
        ? 'Fichier vide'
        : metadataPartial
          ? 'Fichier lisible — métadonnées partielles'
          : 'Fichier lisible — prêt à confirmer';

  const warnings = [];
  if (metadataPartial) {
    warnings.push('Certaines métadonnées du sélecteur sont absentes ou incomplètes.');
  }
  if (extension === 'csv' || extension === 'xml') {
    warnings.push('Les statistiques de lignes ne valident pas la structure CSV/XML.');
  }
  if (readState.status === 'empty') {
    warnings.push('Le fichier ne contient aucun caractère.');
  }

  const handleConfirm = async () => {
    if (!readState.stats || saveLock.current || isSaved) return;

    saveLock.current = true;
    setIsSaving(true);
    setSaveError('');

    try {
      await saveConfirmedPreAnalysis({
        confirmationId: confirmationId || route.key,
        name: name || 'Document sans nom',
        extension: extension || null,
        mimeType: mimeType || null,
        size,
        totalLines: readState.stats.totalLines,
        nonEmptyLines: readState.stats.nonEmptyLines,
        emptyLines: readState.stats.emptyLines,
      });
      setIsSaved(true);
      navigation.navigate('Results', {
        mode: 'prepared',
        file: {
          name: name || 'Document sans nom',
          extension: extension || null,
          size: typeof size === 'number' ? size : null,
          totalLines: readState.stats.totalLines,
          nonEmptyLines: readState.stats.nonEmptyLines,
          emptyLines: readState.stats.emptyLines,
        },
      });
    } catch {
      setSaveError('L’enregistrement local a échoué. Le fichier n’a pas été ajouté à l’historique. Réessayez.');
    } finally {
      saveLock.current = false;
      setIsSaving(false);
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Pressable onPress={() => navigation.goBack()} style={styles.backButton}>
        <Text style={styles.backText}>‹ Retour à l’import</Text>
      </Pressable>

      <BrandHeader />
      <Text style={styles.title}>Pré-analyse du fichier</Text>
      <Text style={styles.subtitle}>
        Cette étape vérifie que le fichier peut être lu et compte ses lignes. Elle ne lance pas l’analyse de sécurité.
      </Text>

      <View style={styles.fileCard}>
        <Text style={styles.cardLabel}>Fichier sélectionné</Text>
        <Text style={styles.fileName}>{name || 'Document sans nom'}</Text>
        <Text style={styles.detail}>Format détecté : {(extension || 'inconnu').toUpperCase()}</Text>
        <Text style={styles.detail}>Taille : {formatFileSize(size)}</Text>
        {mimeType ? <Text style={styles.detail}>Type MIME : {mimeType}</Text> : null}
      </View>

      <View style={styles.statusCard}>
        <View style={styles.statusHeading}>
          {readState.status === 'loading' ? <ActivityIndicator color={colors.primary} /> : null}
          <Text style={styles.statusTitle}>{statusLabel}</Text>
        </View>

        {readState.status === 'error' ? (
          <Text style={styles.errorText}>{readState.message}</Text>
        ) : null}

        {readState.stats ? (
          <View style={styles.statsGrid}>
            <Stat label="Lignes totales" value={readState.stats.totalLines} />
            <Stat label="Lignes non vides" value={readState.stats.nonEmptyLines} />
            <Stat label="Lignes vides" value={readState.stats.emptyLines} />
          </View>
        ) : null}
      </View>

      {warnings.length > 0 ? (
        <View style={styles.warningCard}>
          <Text style={styles.warningTitle}>Avertissements</Text>
          {warnings.map((warning) => (
            <Text key={warning} style={styles.warningText}>• {warning}</Text>
          ))}
        </View>
      ) : null}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Aucune analyse de sécurité exécutée</Text>
        <Text style={styles.noticeText}>
          Les règles de détection et le modèle IA ne sont pas encore intégrés. Le nombre de lignes affiché n’est pas un nombre d’événements analysés.
        </Text>
      </View>

      <Pressable
        disabled={!readState.stats || isSaving || isSaved}
        onPress={handleConfirm}
        style={({ pressed }) => [
          styles.primaryButton,
          (!readState.stats || isSaving || isSaved) && styles.buttonDisabled,
          pressed && readState.stats && !isSaving && !isSaved && styles.buttonPressed,
        ]}
      >
        {isSaving ? <ActivityIndicator color="#FFFFFF" /> : (
          <Text style={styles.primaryButtonText}>
            {isSaved ? 'Pré-analyse enregistrée' : 'Confirmer la pré-analyse'}
          </Text>
        )}
      </Pressable>

      {isSaved ? (
        <Text style={styles.confirmationText}>
          Pré-analyse enregistrée localement. Aucune règle de sécurité ni aucun modèle IA n’a été exécuté.
        </Text>
      ) : null}
      {saveError ? <Text style={styles.errorText}>{saveError}</Text> : null}

      <Pressable onPress={() => navigation.goBack()} style={styles.secondaryButton}>
        <Text style={styles.secondaryButtonText}>Retour à l’import</Text>
      </Pressable>
    </ScrollView>
  );
}

function Stat({ label, value }) {
  return (
    <View style={styles.statCard}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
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
  fileCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, borderWidth: 1, borderColor: colors.border },
  cardLabel: { color: colors.muted, fontSize: 12, fontWeight: '700' },
  fileName: { color: colors.ink, fontSize: 16, fontWeight: '800', marginTop: 7 },
  detail: { color: colors.muted, fontSize: 13, marginTop: 7 },
  statusCard: { backgroundColor: '#FFFFFF', borderRadius: 16, padding: 18, marginTop: 15, borderWidth: 1, borderColor: colors.border },
  statusHeading: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  statusTitle: { color: colors.ink, fontSize: 16, fontWeight: '800', flexShrink: 1 },
  errorText: { color: '#A33232', fontSize: 13, lineHeight: 20, marginTop: 10 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 9, marginTop: 15 },
  statCard: { flexGrow: 1, flexBasis: '30%', backgroundColor: colors.background, borderRadius: 12, padding: 12, minWidth: 95 },
  statValue: { color: colors.primary, fontSize: 22, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: 11, lineHeight: 16, marginTop: 4 },
  warningCard: { backgroundColor: '#FFF8E7', borderRadius: 14, padding: 16, marginTop: 15, borderWidth: 1, borderColor: '#E8C96A' },
  warningTitle: { color: '#513F13', fontSize: 14, fontWeight: '800', marginBottom: 5 },
  warningText: { color: '#514B3C', fontSize: 13, lineHeight: 19, marginTop: 4 },
  notice: { backgroundColor: colors.accent, borderRadius: 14, padding: 16, marginTop: 15 },
  noticeTitle: { color: colors.accentInk, fontSize: 14, fontWeight: '800' },
  noticeText: { color: colors.accentInk, fontSize: 13, lineHeight: 20, marginTop: 7 },
  primaryButton: { backgroundColor: colors.primary, borderRadius: 12, minHeight: 52, paddingHorizontal: 18, paddingVertical: 14, alignItems: 'center', justifyContent: 'center', marginTop: 18 },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', textAlign: 'center' },
  buttonDisabled: { opacity: 0.5 },
  buttonPressed: { opacity: 0.8 },
  confirmationText: { color: '#18794E', fontSize: 13, lineHeight: 19, textAlign: 'center', marginTop: 10 },
  secondaryButton: { alignItems: 'center', padding: 15, marginTop: 6 },
  secondaryButtonText: { color: colors.primary, fontWeight: '700' },
});
