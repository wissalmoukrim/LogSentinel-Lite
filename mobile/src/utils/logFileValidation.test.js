const test = require('node:test');
const assert = require('node:assert/strict');
const {
  validateLogFile,
  validateLogFileSize,
  getDocumentPickerOutcome,
} = require('./logFileValidation');

test('accepts the four permitted filename extensions regardless of case', () => {
  for (const fileName of [
    'test.txt',
    'TEST.TXT',
    'test.log',
    'events.csv',
    'events.xml',
  ]) {
    assert.equal(validateLogFile(fileName).accepted, true, fileName);
  }
});

test('trims surrounding spaces and extracts the suffix after multiple dots', () => {
  assert.equal(validateLogFile('  test . TXT  ').extension, 'txt');
  assert.equal(validateLogFile('events.export.csv').extension, 'csv');
  assert.equal(validateLogFile('events.archive.pdf').accepted, false);
});

test('rejects PDF, image, absent, empty, and extensionless names without a known MIME', () => {
  for (const fileName of ['document.pdf', 'photo.jpg', undefined, '', 'security-log']) {
    assert.equal(validateLogFile(fileName).accepted, false, String(fileName));
  }
});

test('uses only exact supported MIME mappings when the name has no extension', () => {
  assert.equal(validateLogFile('security-log', 'text/plain').extension, 'txt');
  assert.equal(validateLogFile('security-log', 'text/plain; charset=utf-8').extension, 'txt');
  assert.equal(validateLogFile('security-log', 'application/octet-stream').accepted, false);
  assert.equal(validateLogFile('security-log', undefined).accepted, false);
  assert.equal(validateLogFile('document.pdf', 'text/plain').accepted, false);
});

test('distinguishes picker cancellation from selection and missing asset', () => {
  assert.deepEqual(getDocumentPickerOutcome({ canceled: true, assets: null }), {
    status: 'cancelled',
  });
  assert.deepEqual(getDocumentPickerOutcome({ canceled: false, assets: [] }), {
    status: 'unavailable',
  });
  assert.equal(
    getDocumentPickerOutcome({ canceled: false, assets: [{ name: 'test.txt' }] }).status,
    'selected'
  );
});

test('allows unknown sizes and rejects known sizes above 10 MiB', () => {
  const maxSize = 10 * 1024 * 1024;
  assert.deepEqual(validateLogFileSize(undefined, maxSize), {
    accepted: true,
    known: false,
  });
  assert.equal(validateLogFileSize(maxSize, maxSize).accepted, true);
  assert.equal(validateLogFileSize(maxSize + 1, maxSize).accepted, false);
});
