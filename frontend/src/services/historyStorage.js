// LocalStorage service for saving and retrieving analysis history

const STORAGE_KEY = 'smart_ai_code_assistant_history';
const SETTINGS_KEY = 'smart_ai_code_assistant_settings';

export const getHistory = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Failed to read history from localStorage', err);
    return [];
  }
};

export const saveAnalysis = (entry) => {
  try {
    const current = getHistory();
    const newEntry = {
      id: entry.id || 'analysis_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
      timestamp: entry.timestamp || new Date().toISOString(),
      type: entry.type || 'explain', // explain, debug, improve, tests, complexity
      language: entry.language || 'java',
      code: entry.code || '',
      summary: entry.summary || '',
      result: entry.result || null,
      isDemo: entry.isDemo !== undefined ? entry.isDemo : true,
      modelUsed: entry.modelUsed || 'Demo Mode'
    };

    const updated = [newEntry, ...current].slice(0, 100); // keep up to 100 items
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('history-updated'));
    return newEntry;
  } catch (err) {
    console.error('Failed to save to localStorage', err);
    return null;
  }
};

export const deleteAnalysis = (id) => {
  try {
    const current = getHistory();
    const updated = current.filter(item => item.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new Event('history-updated'));
    return true;
  } catch (err) {
    console.error('Failed to delete item', err);
    return false;
  }
};

export const clearHistory = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new Event('history-updated'));
    return true;
  } catch (err) {
    console.error('Failed to clear history', err);
    return false;
  }
};

export const getSettings = () => {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) {
      return {
        defaultLanguage: 'java',
        theme: 'dark',
        autoSaveHistory: true,
        apiBaseUrl: 'http://localhost:8080/api'
      };
    }
    return JSON.parse(raw);
  } catch (err) {
    return {
      defaultLanguage: 'java',
      theme: 'dark',
      autoSaveHistory: true,
      apiBaseUrl: 'http://localhost:8080/api'
    };
  }
};

export const saveSettings = (settings) => {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
    window.dispatchEvent(new Event('settings-updated'));
  } catch (err) {
    console.error('Failed to save settings', err);
  }
};
