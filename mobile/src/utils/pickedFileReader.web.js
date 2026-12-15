const {
  ensureWithinFileSizeLimit,
  getUtf8ByteLength,
} = require('./logFileAnalysis');

async function readPickedFileText({ uri, webFile }) {
  if (webFile && typeof webFile.text === 'function') {
    ensureWithinFileSizeLimit(webFile.size);
    const text = await webFile.text();
    const byteLength = getUtf8ByteLength(text);
    ensureWithinFileSizeLimit(byteLength);
    return { text, byteLength };
  }

  // Expo Document Picker may expose a browser File; data/blob URIs are a safe fallback.
  if (typeof uri !== 'string' || !/^(blob:|data:)/i.test(uri)) {
    throw new Error('Le navigateur n’a pas fourni de fichier lisible. Réimportez le document.');
  }

  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error('Le fichier sélectionné n’est plus accessible.');
  }

  const blob = await response.blob();
  ensureWithinFileSizeLimit(blob.size);
  const text = await blob.text();
  const byteLength = getUtf8ByteLength(text);
  ensureWithinFileSizeLimit(byteLength);
  return { text, byteLength };
}

module.exports = { readPickedFileText };
