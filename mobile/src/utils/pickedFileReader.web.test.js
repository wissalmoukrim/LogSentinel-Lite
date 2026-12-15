const test = require('node:test');
const assert = require('node:assert/strict');
const { readPickedFileText } = require('./pickedFileReader.web');
const { MAX_FILE_SIZE } = require('./logFileAnalysis');

test('reads selected browser File text without exposing or storing it in navigation', async () => {
  const webFile = new Blob(['first line\r\nsecond line'], { type: 'text/plain' });
  const result = await readPickedFileText({ uri: 'blob:local-document', webFile });
  assert.equal(result.text, 'first line\r\nsecond line');
  assert.equal(result.byteLength, webFile.size);
});

test('rejects a browser File above 10 MiB before reading its text', async () => {
  let wasRead = false;
  const webFile = {
    size: MAX_FILE_SIZE + 1,
    text: async () => {
      wasRead = true;
      return '';
    },
  };

  await assert.rejects(
    readPickedFileText({ uri: 'blob:local-document', webFile }),
    { code: 'FILE_TOO_LARGE' }
  );
  assert.equal(wasRead, false);
});

test('returns a readable error for an inaccessible browser URI', async () => {
  await assert.rejects(
    readPickedFileText({ uri: 'file:///private/missing.txt' }),
    /n’a pas fourni de fichier lisible/
  );
});
