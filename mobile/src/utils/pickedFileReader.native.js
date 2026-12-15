import { File } from 'expo-file-system';
const {
  ensureWithinFileSizeLimit,
  getUtf8ByteLength,
} = require('./logFileAnalysis');

export async function readPickedFileText({ uri }) {
  if (typeof uri !== 'string' || !uri) {
    throw new Error('L’adresse du fichier est absente.');
  }

  const file = new File(uri);
  if (!file.exists) {
    throw new Error('Le fichier sélectionné n’est plus accessible.');
  }

  ensureWithinFileSizeLimit(file.size);
  const text = await file.text();
  const byteLength = getUtf8ByteLength(text);
  ensureWithinFileSizeLimit(byteLength);

  return { text, byteLength };
}
