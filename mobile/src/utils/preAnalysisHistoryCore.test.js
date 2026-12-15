const test = require('node:test');
const assert = require('node:assert/strict');
const {
  createPreAnalysisHistory,
  HISTORY_STATUS,
} = require('./preAnalysisHistoryCore');

function createMemoryStorage(initialValue = null) {
  let value = initialValue;
  return {
    async getItem() { return value; },
    async setItem(_key, nextValue) { value = nextValue; },
    async removeItem() { value = null; },
    readRaw() { return value; },
  };
}

function record(overrides = {}) {
  return {
    confirmationId: 'confirm-1',
    name: 'auth.log',
    extension: 'log',
    mimeType: 'text/plain',
    size: 125,
    totalLines: 4,
    nonEmptyLines: 3,
    emptyLines: 1,
    uri: 'file:///temporary/private-path',
    content: 'sensitive journal text',
    ...overrides,
  };
}

function makeHistory(storage) {
  let sequence = 0;
  return createPreAnalysisHistory(storage, {
    idFactory: () => `entry-${++sequence}`,
    now: () => new Date('2026-12-15T12:00:00.000Z'),
  });
}

test('persists only an allowlist of metadata and line statistics', async () => {
  const storage = createMemoryStorage();
  const history = makeHistory(storage);
  const { entry, created } = await history.addConfirmed(record());

  assert.equal(created, true);
  assert.equal(entry.name, 'auth.log');
  assert.equal(entry.status, HISTORY_STATUS);
  assert.equal(entry.confirmedAt, '2026-12-15T12:00:00.000Z');
  assert.equal(Object.hasOwn(entry, 'uri'), false);
  assert.equal(Object.hasOwn(entry, 'content'), false);
  assert.equal(storage.readRaw().includes('sensitive journal text'), false);
});

test('restores saved entries from the same storage after recreating the repository', async () => {
  const storage = createMemoryStorage();
  const firstRun = makeHistory(storage);
  await firstRun.addConfirmed(record());

  const nextRun = makeHistory(storage);
  assert.equal((await nextRun.list()).length, 1);
});

test('keeps multiple entries in newest-first order', async () => {
  const history = makeHistory(createMemoryStorage());
  await history.addConfirmed(record({ confirmationId: 'one', name: 'one.txt' }));
  await history.addConfirmed(record({ confirmationId: 'two', name: 'two.csv' }));

  assert.deepEqual((await history.list()).map((entry) => entry.name), ['two.csv', 'one.txt']);
});

test('deduplicates a repeated confirmation key, including concurrent taps', async () => {
  const history = makeHistory(createMemoryStorage());
  const results = await Promise.all([
    history.addConfirmed(record()),
    history.addConfirmed(record()),
  ]);

  assert.equal(results.filter((result) => result.created).length, 1);
  assert.equal((await history.list()).length, 1);
});

test('deletes an entry only when requested and reports an empty history', async () => {
  const history = makeHistory(createMemoryStorage());
  const { entry } = await history.addConfirmed(record());
  assert.equal(await history.remove(entry.id), true);
  assert.equal(await history.remove(entry.id), false);
  assert.deepEqual(await history.list(), []);
});

test('returns an empty list for a fresh installation', async () => {
  assert.deepEqual(await makeHistory(createMemoryStorage()).list(), []);
});

test('clears all local pre-analysis entries', async () => {
  const history = makeHistory(createMemoryStorage());
  await history.addConfirmed(record());
  assert.equal(await history.clear(), true);
  assert.deepEqual(await history.list(), []);
  assert.equal(await history.clear(), false);
});

test('surfaces storage read and write failures instead of reporting success', async () => {
  const readFailure = createPreAnalysisHistory({
    async getItem() { throw new Error('read failed'); },
    async setItem() {},
  });
  await assert.rejects(readFailure.list(), /read failed/);

  const writeFailure = createPreAnalysisHistory({
    async getItem() { return null; },
    async setItem() { throw new Error('write failed'); },
  });
  await assert.rejects(writeFailure.addConfirmed(record()), /write failed/);
});
