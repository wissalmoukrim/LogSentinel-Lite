import { File, Paths } from 'expo-file-system';

const HISTORY_FILE_NAME = 'logsentinel-preanalysis-history.json';
const STORAGE_KEY = 'logsentinel.preanalysis.history.v1';

function getHistoryFile() {
  return new File(Paths.document, HISTORY_FILE_NAME);
}

const storage = {
  async getItem(key) {
    if (key !== STORAGE_KEY) throw new Error('Clé de stockage inconnue.');
    const file = getHistoryFile();
    return file.exists ? file.text() : null;
  },

  async setItem(key, value) {
    if (key !== STORAGE_KEY) throw new Error('Clé de stockage inconnue.');
    const file = getHistoryFile();
    if (!file.exists) file.create();
    await file.write(value);
  },

  async removeItem(key) {
    if (key !== STORAGE_KEY) throw new Error('Clé de stockage inconnue.');
    const file = getHistoryFile();
    if (file.exists) file.delete();
  },
};

export default storage;
