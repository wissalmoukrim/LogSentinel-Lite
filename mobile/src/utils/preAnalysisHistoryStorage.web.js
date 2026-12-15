const STORAGE_KEY = 'logsentinel.preanalysis.history.v1';

function getLocalStorage() {
  if (typeof globalThis.localStorage === 'undefined') {
    throw new Error('Le stockage local du navigateur est indisponible.');
  }
  return globalThis.localStorage;
}

const storage = {
  async getItem(key) {
    if (key !== STORAGE_KEY) throw new Error('Clé de stockage inconnue.');
    return getLocalStorage().getItem(key);
  },

  async setItem(key, value) {
    if (key !== STORAGE_KEY) throw new Error('Clé de stockage inconnue.');
    getLocalStorage().setItem(key, value);
  },

  async removeItem(key) {
    if (key !== STORAGE_KEY) throw new Error('Clé de stockage inconnue.');
    getLocalStorage().removeItem(key);
  },
};

export default storage;
