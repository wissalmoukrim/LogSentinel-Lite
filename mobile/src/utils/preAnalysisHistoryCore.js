const HISTORY_STATUS = 'Pré-analyse confirmée — analyse de sécurité non exécutée';

function isNonNegativeInteger(value) {
  return Number.isInteger(value) && value >= 0;
}

function createPreAnalysisHistory(storage, options = {}) {
  const idFactory = options.idFactory || (() =>
    `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
  );
  const now = options.now || (() => new Date());
  let operationQueue = Promise.resolve();

  function serialize(operation) {
    const result = operationQueue.then(operation);
    operationQueue = result.catch(() => undefined);
    return result;
  }

  async function readStoredEntries() {
    const serialized = await storage.getItem('logsentinel.preanalysis.history.v1');
    if (serialized === null || serialized === undefined) return [];

    let entries;
    try {
      entries = JSON.parse(serialized);
    } catch {
      throw new Error('L’historique local est illisible. Aucune donnée n’a été remplacée.');
    }

    if (!Array.isArray(entries)) {
      throw new Error('Le format de l’historique local est invalide.');
    }

    return entries;
  }

  function validateConfirmation(record) {
    if (!record || typeof record !== 'object') {
      throw new TypeError('Les informations de pré-analyse sont absentes.');
    }

    if (typeof record.name !== 'string' || !record.name.trim()) {
      throw new TypeError('Le nom du fichier est obligatoire.');
    }

    if (
      !isNonNegativeInteger(record.totalLines) ||
      !isNonNegativeInteger(record.nonEmptyLines) ||
      !isNonNegativeInteger(record.emptyLines) ||
      record.nonEmptyLines + record.emptyLines !== record.totalLines
    ) {
      throw new TypeError('Les statistiques de lignes sont invalides.');
    }
  }

  function buildEntry(record) {
    validateConfirmation(record);

    return {
      id: idFactory(),
      confirmationId: typeof record.confirmationId === 'string'
        ? record.confirmationId
        : idFactory(),
      name: record.name,
      extension: typeof record.extension === 'string' ? record.extension : null,
      mimeType: typeof record.mimeType === 'string' ? record.mimeType : null,
      size: typeof record.size === 'number' && Number.isFinite(record.size) && record.size >= 0
        ? record.size
        : null,
      confirmedAt: now().toISOString(),
      totalLines: record.totalLines,
      nonEmptyLines: record.nonEmptyLines,
      emptyLines: record.emptyLines,
      status: HISTORY_STATUS,
    };
  }

  return {
    list: () => serialize(async () => readStoredEntries()),

    addConfirmed: (record) => serialize(async () => {
      const entries = await readStoredEntries();
      const confirmationId = record?.confirmationId;
      const duplicate = typeof confirmationId === 'string'
        ? entries.find((entry) => entry.confirmationId === confirmationId)
        : null;

      if (duplicate) return { entry: duplicate, created: false };

      const entry = buildEntry(record);
      await storage.setItem(
        'logsentinel.preanalysis.history.v1',
        JSON.stringify([entry, ...entries])
      );
      return { entry, created: true };
    }),

    remove: (id) => serialize(async () => {
      const entries = await readStoredEntries();
      const filtered = entries.filter((entry) => entry.id !== id);
      if (filtered.length === entries.length) return false;

      await storage.setItem(
        'logsentinel.preanalysis.history.v1',
        JSON.stringify(filtered)
      );
      return true;
    }),

    clear: () => serialize(async () => {
      const entries = await readStoredEntries();
      if (entries.length === 0) return false;
      await storage.removeItem('logsentinel.preanalysis.history.v1');
      return true;
    }),
  };
}

module.exports = { createPreAnalysisHistory, HISTORY_STATUS };
