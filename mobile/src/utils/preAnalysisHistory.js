import storage from './preAnalysisHistoryStorage';
const { createPreAnalysisHistory } = require('./preAnalysisHistoryCore');

const history = createPreAnalysisHistory(storage);

export const listPreAnalysisHistory = () => history.list();
export const saveConfirmedPreAnalysis = (record) => history.addConfirmed(record);
export const deletePreAnalysisHistoryEntry = (id) => history.remove(id);
export const clearPreAnalysisHistory = () => history.clear();
