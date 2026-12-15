const MAX_FILE_SIZE = 10 * 1024 * 1024;

function getUtf8ByteLength(text) {
  let byteLength = 0;

  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);

    if (code <= 0x7f) {
      byteLength += 1;
    } else if (code <= 0x7ff) {
      byteLength += 2;
    } else if (code >= 0xd800 && code <= 0xdbff && index + 1 < text.length) {
      const nextCode = text.charCodeAt(index + 1);
      if (nextCode >= 0xdc00 && nextCode <= 0xdfff) {
        byteLength += 4;
        index += 1;
      } else {
        byteLength += 3;
      }
    } else {
      byteLength += 3;
    }
  }

  return byteLength;
}

function ensureWithinFileSizeLimit(size) {
  if (typeof size === 'number' && Number.isFinite(size) && size > MAX_FILE_SIZE) {
    const error = new Error('Le fichier dépasse la limite de 10 Mo.');
    error.code = 'FILE_TOO_LARGE';
    throw error;
  }
}

function analyzeLogText(text, extension) {
  if (typeof text !== 'string') {
    throw new TypeError('Le contenu du fichier n’est pas du texte lisible.');
  }

  if (text.length === 0) {
    return {
      totalLines: 0,
      nonEmptyLines: 0,
      emptyLines: 0,
      byteLength: 0,
      warnings: extension === 'csv' || extension === 'xml'
        ? ['Les statistiques de lignes ne valident pas la structure du fichier.']
        : [],
    };
  }

  const lines = text.split(/\r\n|\n|\r/);
  if (/(\r\n|\n|\r)$/.test(text)) {
    lines.pop();
  }

  const nonEmptyLines = lines.filter((line) => line.trim().length > 0).length;
  const warnings = [];
  if (extension === 'csv' || extension === 'xml') {
    warnings.push('Les statistiques de lignes ne valident pas la structure du fichier.');
  }

  return {
    totalLines: lines.length,
    nonEmptyLines,
    emptyLines: lines.length - nonEmptyLines,
    byteLength: getUtf8ByteLength(text),
    warnings,
  };
}

module.exports = {
  MAX_FILE_SIZE,
  getUtf8ByteLength,
  ensureWithinFileSizeLimit,
  analyzeLogText,
};
