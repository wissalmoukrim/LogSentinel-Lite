const ALLOWED_EXTENSIONS = ['log', 'txt', 'csv', 'xml'];

// Only these exact MIME types can identify a format when the name has no extension.
const MIME_EXTENSION_MAP = {
  'text/plain': 'txt',
  'text/csv': 'csv',
  'application/csv': 'csv',
  'text/xml': 'xml',
  'application/xml': 'xml',
};

function getDisplayFileName(fileName) {
  if (typeof fileName !== 'string') {
    return '';
  }

  // Document providers should return a name, but strip any path if one is included.
  return fileName.split(/[\\/]/).pop().trim();
}

function normalizeMimeType(mimeType) {
  if (typeof mimeType !== 'string') {
    return '';
  }

  return mimeType.split(';')[0].trim().toLowerCase();
}

function validateLogFile(fileName, mimeType) {
  const displayName = getDisplayFileName(fileName);
  const normalizedMimeType = normalizeMimeType(mimeType);
  const lastDotIndex = displayName.lastIndexOf('.');
  const hasExtension = lastDotIndex > 0 && lastDotIndex < displayName.length - 1;
  const extractedExtension = hasExtension
    ? displayName.slice(lastDotIndex + 1).trim().toLowerCase()
    : '';

  if (hasExtension) {
    const extension = extractedExtension;

    if (ALLOWED_EXTENSIONS.includes(extension)) {
      return {
        accepted: true,
        extension,
        extractedExtension,
        inferredFromMime: false,
        rule: `L’extension .${extension} est autorisée.`,
      };
    }

    // A named but unsupported extension is never overridden by its MIME type.
    return {
      accepted: false,
      extension,
      extractedExtension,
      inferredFromMime: false,
      rule: `L’extension .${extension} n’est pas autorisée; un type MIME ne peut pas remplacer une extension explicite non prise en charge.`,
    };
  }

  const inferredExtension = MIME_EXTENSION_MAP[normalizedMimeType];
  if (inferredExtension) {
    return {
      accepted: true,
      extension: inferredExtension,
      extractedExtension: '',
      inferredFromMime: true,
      rule: `Aucune extension exploitable; le type MIME exact « ${normalizedMimeType} » correspond au format .${inferredExtension}.`,
    };
  }

  return {
    accepted: false,
    extension: '',
    extractedExtension: '',
    inferredFromMime: false,
    rule: displayName
      ? `Aucune extension exploitable; le type MIME « ${normalizedMimeType || 'absent'} » ne correspond à aucun format autorisé.`
      : `Nom absent; le type MIME « ${normalizedMimeType || 'absent'} » ne correspond à aucun format autorisé.`,
  };
}

function getDocumentPickerOutcome(result) {
  if (result?.canceled === true) {
    return { status: 'cancelled' };
  }

  const file = result?.assets?.[0];
  return file
    ? { status: 'selected', file }
    : { status: 'unavailable' };
}

function validateLogFileSize(size, maxSize) {
  if (typeof size !== 'number' || !Number.isFinite(size) || size < 0) {
    return { accepted: true, known: false };
  }

  return {
    accepted: size <= maxSize,
    known: true,
    reason: size > maxSize ? 'too-large' : undefined,
  };
}

module.exports = {
  validateLogFile,
  validateLogFileSize,
  getDisplayFileName,
  getDocumentPickerOutcome,
};
