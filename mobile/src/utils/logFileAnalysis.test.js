const test = require('node:test');
const assert = require('node:assert/strict');
const {
  MAX_FILE_SIZE,
  analyzeLogText,
  getUtf8ByteLength,
  ensureWithinFileSizeLimit,
} = require('./logFileAnalysis');

test('treats an empty file as zero lines', () => {
  assert.deepEqual(analyzeLogText('', 'txt'), {
    totalLines: 0,
    nonEmptyLines: 0,
    emptyLines: 0,
    byteLength: 0,
    warnings: [],
  });
});

test('counts LF, CRLF, CR, blank, and whitespace-only lines', () => {
  const result = analyzeLogText('alpha\r\n\r\n beta \nlast\r', 'log');
  assert.equal(result.totalLines, 4);
  assert.equal(result.nonEmptyLines, 3);
  assert.equal(result.emptyLines, 1);
});

test('does not count a terminal newline as an extra line', () => {
  assert.deepEqual(analyzeLogText('one\n', 'txt'), {
    totalLines: 1,
    nonEmptyLines: 1,
    emptyLines: 0,
    byteLength: 4,
    warnings: [],
  });
});

test('CSV and XML receive a warning without claiming structural validation', () => {
  assert.equal(analyzeLogText('a,b\n1,2', 'csv').warnings.length, 1);
  assert.equal(analyzeLogText('<root>', 'xml').warnings.length, 1);
});

test('computes UTF-8 length and enforces the ten MiB limit', () => {
  assert.equal(getUtf8ByteLength('aé😀'), 7);
  assert.doesNotThrow(() => ensureWithinFileSizeLimit(MAX_FILE_SIZE));
  assert.throws(() => ensureWithinFileSizeLimit(MAX_FILE_SIZE + 1), {
    code: 'FILE_TOO_LARGE',
  });
});

test('rejects non-text content with a clear type error', () => {
  assert.throws(() => analyzeLogText(null, 'txt'), TypeError);
});
