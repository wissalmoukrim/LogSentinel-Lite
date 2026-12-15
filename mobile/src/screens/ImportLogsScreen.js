import React, { useState } from 'react';
import colors from '../theme/colors';
import BrandHeader from '../components/BrandHeader';
import {
  Pressable,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from 'react-native';
import * as DocumentPicker from 'expo-document-picker';
const {
  validateLogFile,
  validateLogFileSize,
  getDisplayFileName,
  getDocumentPickerOutcome,
} = require('../utils/logFileValidation');
const { setPickedWebFile } = require('../utils/pickedWebFileStore');

const ALLOWED_EXTENSIONS = ['log', 'txt', 'csv', 'xml'];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Mo

function formatFileSize(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) {
    return 'Taille inconnue';
  }

  if (bytes < 1024) {
    return `${bytes} octets`;
  }

  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} Ko`;
  }

  return `${(bytes / (1024 * 1024)).toFixed(2)} Mo`;
}

export default function ImportLogsScreen({ navigation }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [isPicking, setIsPicking] = useState(false);
  const [pickerError, setPickerError] = useState('');

  const handlePickDocument = async () => {
    try {
      setIsPicking(true);
      setPickerError('');

      const result = await DocumentPicker.getDocumentAsync({
        type: '*/*',
        copyToCacheDirectory: true,
        multiple: false,
        base64: false,
      });

      const pickerOutcome = getDocumentPickerOutcome(result);

      // L'annulation est un résultat normal du sélecteur, pas un fichier refusé.
      if (pickerOutcome.status === 'cancelled') {
        return;
      }

      const file = pickerOutcome.file;

      if (pickerOutcome.status === 'unavailable' || !file.uri) {
        setPickerError('Le sélecteur n’a pas fourni un document lisible. Réessayez ou choisissez un autre fichier.');
        return;
      }

      const formatValidation = validateLogFile(file.name, file.mimeType);
      const sizeValidation = validateLogFileSize(file.size, MAX_FILE_SIZE);

      if (!formatValidation.accepted) {
        setSelectedFile(null);
        setPickedWebFile(null);
        setPickerError(`${formatValidation.rule} Formats acceptés : .log, .txt, .csv et .xml.`);
        return;
      }

      if (!sizeValidation.accepted) {
        setSelectedFile(null);
        setPickedWebFile(null);
        setPickerError('Le fichier dépasse la limite actuelle de 10 Mo.');
        return;
      }

      setPickedWebFile(Platform.OS === 'web' ? file.file : null);
      setSelectedFile({
        name: getDisplayFileName(file.name) || 'Document sans nom',
        uri: file.uri,
        size: file.size,
        mimeType: file.mimeType,
        extension: formatValidation.extension,
        inferredFromMime: formatValidation.inferredFromMime,
        confirmationId: `selection-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`,
      });
    } catch {
      setPickerError('Le sélecteur de fichiers a rencontré une erreur. Réessayez.');

    } finally {
      setIsPicking(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Pressable
        onPress={() => navigation.goBack()}
        style={styles.backButton}
      >
        <Text style={styles.backText}>‹ Retour</Text>
      </Pressable>

      <BrandHeader />

      <Text style={styles.title}>Importer des journaux</Text>

      <Text style={styles.subtitle}>
        Sélectionnez un fichier de sécurité pour préparer
        son analyse.
      </Text>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>Formats acceptés</Text>

        <View style={styles.formatRow}>
          {ALLOWED_EXTENSIONS.map((extension) => (
            <View key={extension} style={styles.formatBadge}>
              <Text style={styles.formatText}>
                .{extension}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.infoDescription}>
          Vous pouvez choisir un journal Linux/SSH, un
          export d’événements Windows en CSV/XML ou un
          exemple de démonstration.
        </Text>
      </View>

      <View style={styles.uploadCard}>
        <View style={styles.fileIcon}>
          <Text style={styles.fileIconText}>LOG</Text>
        </View>

        <Text style={styles.uploadTitle}>
          Sélectionner un fichier
        </Text>

        <Text style={styles.uploadDescription}>
          Choisissez un fichier depuis les documents de votre
          appareil.
        </Text>

        <Pressable
          onPress={handlePickDocument}
          disabled={isPicking}
          style={({ pressed }) => [
            styles.primaryButton,
            pressed && styles.buttonPressed,
            isPicking && styles.buttonDisabled,
          ]}
        >
          {isPicking ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.primaryButtonText}>
              Choisir un fichier
            </Text>
          )}
        </Pressable>
      </View>

      {pickerError ? (
        <View style={styles.errorCard} accessibilityRole="alert">
          <Text style={styles.errorText}>{pickerError}</Text>
        </View>
      ) : null}

      {selectedFile && (
        <View style={styles.selectedCard}>
          <View style={styles.selectedHeader}>
            <Text style={styles.selectedTitle}>
              Fichier sélectionné
            </Text>

            <Text style={styles.validBadge}>Format accepté</Text>
          </View>

          <Text style={styles.fileName}>
            {selectedFile.name}
          </Text>

          <Text style={styles.fileDetail}>
            Format : {selectedFile.extension.toUpperCase()}
            {selectedFile.inferredFromMime ? ' (déduit du type MIME)' : ''}
          </Text>

          <Text style={styles.fileDetail}>
            Taille : {formatFileSize(selectedFile.size)}
          </Text>

          <Pressable
            onPress={() => {
              setSelectedFile(null);
              setPickedWebFile(null);
            }}
            style={styles.removeButton}
          >
            <Text style={styles.removeText}>
              Retirer le fichier
            </Text>
          </Pressable>
        </View>
      )}

      {selectedFile ? (
        <Pressable
          disabled={isPicking}
          onPress={() => {
            if (!selectedFile) return;

            navigation.navigate('PreAnalysis', {
              name: selectedFile.name,
              uri: selectedFile.uri,
              extension: selectedFile.extension,
              size: typeof selectedFile.size === 'number' ? selectedFile.size : null,
              mimeType: typeof selectedFile.mimeType === 'string'
                ? selectedFile.mimeType
                : null,
              confirmationId: selectedFile.confirmationId,
            });
          }}
          style={({ pressed }) => [
            styles.continueButton,
            pressed && styles.buttonPressed,
            isPicking && styles.buttonDisabled,
          ]}
        >
          <Text style={styles.primaryButtonText}>Continuer vers la pré-analyse</Text>
        </Pressable>
      ) : null}

      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>
          Étape suivante
        </Text>

        <Text style={styles.noticeText}>
          La pré-analyse vérifie la lisibilité et compte les lignes. Elle ne lance pas le moteur de sécurité.
        </Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    paddingHorizontal: 22,
    paddingTop: 58,
    paddingBottom: 40,
  },
  backButton: {
    alignSelf: 'flex-start',
    paddingVertical: 8,
    marginBottom: 22,
  },
  backText: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '700',
  },
  eyebrow: {
    color: colors.primary,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  title: {
    color: colors.ink,
    fontSize: 27,
    fontWeight: '800',
    marginTop: 10,
  },
  subtitle: {
    color: colors.muted,
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 24,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 18,
  },
  infoTitle: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '700',
  },
  formatRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 14,
  },
  formatBadge: {
    backgroundColor: colors.accent,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  formatText: {
    color: colors.primary,
    fontWeight: '700',
  },
  infoDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 14,
  },
  uploadCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  errorCard: {
    backgroundColor: '#FDEEEE',
    borderColor: '#F1C2C2',
    borderWidth: 1,
    borderRadius: 13,
    padding: 14,
    marginTop: 14,
  },
  errorText: {
    color: '#9E2A2A',
    fontSize: 13,
    lineHeight: 19,
  },
  fileIcon: {
    width: 58,
    height: 58,
    backgroundColor: colors.accent,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  fileIconText: {
    color: colors.primary,
    fontSize: 17,
    fontWeight: '800',
  },
  uploadTitle: {
    color: colors.ink,
    fontSize: 18,
    fontWeight: '800',
  },
  uploadDescription: {
    color: colors.muted,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
    marginTop: 10,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 15,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: 190,
    marginTop: 22,
  },
  continueButton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    minHeight: 52,
    paddingHorizontal: 18,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  buttonPressed: {
    opacity: 0.8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  selectedCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 18,
    marginTop: 18,
    borderWidth: 1,
    borderColor: '#C8E8D5',
  },
  selectedHeader: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  selectedTitle: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '800',
  },
  validBadge: {
    color: '#18794E',
    backgroundColor: '#E4F7EC',
    paddingHorizontal: 8,
    paddingVertical: 5,
    borderRadius: 6,
    fontSize: 11,
    fontWeight: '700',
  },
  fileName: {
    color: colors.ink,
    fontSize: 15,
    fontWeight: '700',
    marginTop: 16,
  },
  fileDetail: {
    color: colors.muted,
    fontSize: 13,
    marginTop: 7,
  },
  removeButton: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingVertical: 6,
  },
  removeText: {
    color: '#C24141',
    fontWeight: '700',
  },
  notice: {
    backgroundColor: colors.accent,
    borderRadius: 14,
    padding: 16,
    marginTop: 20,
  },
  noticeTitle: {
    color: colors.accentInk,
    fontWeight: '800',
    fontSize: 14,
  },
  noticeText: {
    color: colors.accentInk,
    fontSize: 13,
    lineHeight: 20,
    marginTop: 7,
  },
});
