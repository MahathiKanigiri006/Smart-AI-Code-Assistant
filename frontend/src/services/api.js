const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/+$/, '');

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
  }
}

let csrfToken;

async function getCsrfToken() {
  if (csrfToken) return csrfToken;
  const response = await fetch(`${API_BASE}/auth/csrf`, {
    credentials: 'include',
    headers: { Accept: 'application/json' }
  });
  if (!response.ok) {
    throw new ApiError('Could not initialize secure request validation.', response.status);
  }
  const data = await response.json();
  if (!data.token) {
    throw new ApiError('The backend did not provide a CSRF token.', response.status);
  }
  csrfToken = data.token;
  return csrfToken;
}

export async function apiRequest(path, options = {}) {
  const method = (options.method || 'GET').toUpperCase();
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');

  if (options.body !== undefined && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (!['GET', 'HEAD', 'OPTIONS'].includes(method)) {
    headers.set('X-XSRF-TOKEN', await getCsrfToken());
  }

  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    method,
    headers,
    credentials: 'include'
  });

  if (response.status === 204) return null;
  const text = await response.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = { message: text };
    }
  }
  if (!response.ok) {
    throw new ApiError(data?.message || data?.error || `Request failed (${response.status}).`, response.status);
  }
  return data;
}

export function getCurrentUser() {
  return apiRequest('/me');
}

export function registerAccount({ email, displayName, password }) {
  return apiRequest('/auth/register', {
    method: 'POST',
    body: JSON.stringify({ email, displayName, password })
  });
}

export function loginAccount({ email, password }) {
  return apiRequest('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password })
  });
}

export function logoutAccount() {
  return apiRequest('/auth/logout', { method: 'POST' });
}

export async function checkBackendHealth() {
  try {
    const data = await apiRequest('/health');
    return {
      online: true,
      aiConfigured: Boolean(data.aiConfigured),
      aiProvider: data.aiProvider || 'Not configured',
      aiModel: data.aiModel || 'None',
      mode: data.mode || (data.aiConfigured ? 'Live AI' : 'AI Unavailable'),
      timestamp: data.timestamp
    };
  } catch (error) {
    return {
      online: false,
      aiConfigured: false,
      aiProvider: 'Unavailable',
      aiModel: 'None',
      mode: 'Backend unavailable',
      error: error.message
    };
  }
}

async function runAnalysis(endpoint, payload) {
  const data = await apiRequest(`/analysis/${endpoint}`, {
    method: 'POST',
    body: JSON.stringify(payload)
  });
  return {
    success: data.success,
    data: data.result,
    isDemo: data.demoMode,
    modelUsed: data.modelUsed,
    timestamp: data.timestamp
  };
}

export function explainCode(language, code) {
  return runAnalysis('explain', { language, code });
}

export function debugCode(language, code) {
  return runAnalysis('debug', { language, code });
}

export function improveCode(language, code) {
  return runAnalysis('improve', { language, code });
}

export function generateTests(language, code) {
  return runAnalysis('tests', { language, code });
}

export function analyzeComplexity(language, code) {
  return runAnalysis('complexity', { language, code });
}

export function getDashboard() {
  return apiRequest('/dashboard');
}

export function getHistory() {
  return apiRequest('/history');
}

export function deleteAnalysis(id) {
  return apiRequest(`/history/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function clearAnalysisHistory() {
  return apiRequest('/history', { method: 'DELETE' });
}

export function getWorkspace() {
  return apiRequest('/workspace');
}

export function updateWorkspace(workspace) {
  return apiRequest('/workspace', { method: 'PUT', body: JSON.stringify(workspace) });
}

export function getConversations() {
  return apiRequest('/conversations');
}

export function getConversation(id) {
  return apiRequest(`/conversations/${encodeURIComponent(id)}`);
}

export function createConversation(title = '') {
  return apiRequest('/conversations', { method: 'POST', body: JSON.stringify({ title }) });
}

export function deleteConversation(id) {
  return apiRequest(`/conversations/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function sendChatMessage(message, conversationId, language = 'java', contextCode = '') {
  return apiRequest('/chat', {
    method: 'POST',
    body: JSON.stringify({ message, conversationId, language, contextCode })
  });
}

export function getSavedCode() {
  return apiRequest('/saved-code');
}

export function createSavedCode(savedCode) {
  return apiRequest('/saved-code', { method: 'POST', body: JSON.stringify(savedCode) });
}

export function updateSavedCode(id, savedCode) {
  return apiRequest(`/saved-code/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(savedCode)
  });
}

export function deleteSavedCode(id) {
  return apiRequest(`/saved-code/${encodeURIComponent(id)}`, { method: 'DELETE' });
}

export function getPreferences() {
  return apiRequest('/preferences');
}

export function updatePreferences(preferences) {
  return apiRequest('/preferences', { method: 'PUT', body: JSON.stringify(preferences) });
}

export function updateProfile(profile) {
  return apiRequest('/me', { method: 'PUT', body: JSON.stringify(profile) });
}

export function changePassword(currentPassword, newPassword) {
  return apiRequest('/me/password', {
    method: 'PUT',
    body: JSON.stringify({ currentPassword, newPassword })
  });
}
