import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Cpu, 
  Trash2, 
  Save, 
  Check, 
  RefreshCw, 
  FileCode,
  Info,
  UserRound,
  KeyRound
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import {
  checkBackendHealth,
  clearAnalysisHistory,
  getPreferences,
  updatePreferences,
  updateProfile,
  changePassword
} from '../services/api';

export default function SettingsPage() {
  const { user, refreshUser } = useAuth();
  const [settings, setSettingsState] = useState({ defaultLanguage: 'java', theme: 'dark', autoSaveHistory: true });
  const [profile, setProfile] = useState({ email: '', displayName: '' });
  const [health, setHealth] = useState({ online: false, mode: 'Checking...', aiConfigured: false });
  const [saved, setSaved] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);
  const [password, setPassword] = useState({ currentPassword: '', newPassword: '' });
  const [passwordSaved, setPasswordSaved] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');

  const fetchHealth = async () => {
    setChecking(true);
    const res = await checkBackendHealth();
    setHealth(res);
    setChecking(false);
  };

  useEffect(() => {
    fetchHealth();
    setProfile({ email: user.email, displayName: user.displayName });
    getPreferences()
      .then(setSettingsState)
      .catch((requestError) => setError(requestError.message || 'Unable to load preferences.'));
  }, [user.email, user.displayName]);

  const handleSave = async (e) => {
    e.preventDefault();
    setError('');
    try {
      setSettingsState(await updatePreferences(settings));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (requestError) {
      setError(requestError.message || 'Unable to save preferences.');
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const updated = await updateProfile(profile);
      await refreshUser();
      setProfile({ email: updated.email, displayName: updated.displayName });
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2000);
    } catch (requestError) {
      setError(requestError.message || 'Unable to update your profile.');
    }
  };

  const handleChangePassword = async (event) => {
    event.preventDefault();
    setError('');
    try {
      await changePassword(password.currentPassword, password.newPassword);
      setPassword({ currentPassword: '', newPassword: '' });
      setPasswordSaved(true);
      setTimeout(() => setPasswordSaved(false), 2500);
    } catch (requestError) {
      setError(requestError.message || 'Unable to change your password.');
    }
  };

  const handleClearHistory = async () => {
    setError('');
    try {
      await clearAnalysisHistory();
      setCleared(true);
      setTimeout(() => setCleared(false), 2000);
    } catch (requestError) {
      setError(requestError.message || 'Unable to clear your account history.');
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      
      {/* Header */}
      <div className="pb-2 border-b border-slate-800">
        <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
          <Settings className="h-6 w-6 text-indigo-400" />
          <span>Platform Settings & System Diagnostics</span>
        </h1>
        <p className="mt-1 text-xs text-slate-400">
          Configure application preferences, inspect backend status, and view AI provider setup guidance.
        </p>
      </div>

      {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-200">{error}</p>}

      {/* Backend & AI Connection Status Card */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Cpu className="h-5 w-5 text-indigo-400" />
            <h3 className="text-sm font-bold text-white">Backend & AI Service Diagnostics</h3>
          </div>
          <button
            type="button"
            onClick={fetchHealth}
            disabled={checking}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:text-white transition-colors"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${checking ? 'animate-spin' : ''}`} />
            <span>Recheck Connection</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Backend REST API
            </span>
            <div className="flex items-center gap-2">
              <span className={`h-2 w-2 rounded-full ${health.online ? 'bg-emerald-400' : 'bg-rose-400'}`} />
              <span className="font-semibold text-xs text-white">
                {health.online ? 'Online (Spring Boot)' : 'Backend unavailable'}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Active Provider Adapter
            </span>
            <span className="font-semibold text-xs text-white">
              {health.aiConfigured ? health.aiProvider : health.mode}
            </span>
          </div>

          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Model Engine
            </span>
            <span className="font-mono text-xs text-indigo-300">
              {health.aiConfigured ? health.aiModel : 'Not configured'}
            </span>
          </div>
        </div>

        {/* AI Setup Guidance */}
        <div className="rounded-lg border border-indigo-500/20 bg-indigo-950/20 p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold">
            <Info className="h-4 w-4" />
            <span>Configure a Live AI Provider</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            The assistant does not substitute generated answers when a provider is unavailable. Configure credentials only on the backend to enable live requests.
          </p>
          <div className="space-y-2 rounded border border-slate-800 bg-black/40 p-3 font-mono text-[11px] text-slate-300">
            <p>In <code className="text-indigo-300">backend/.env</code> or the server environment:</p>
            <p className="text-emerald-400">AI_ENABLED=true</p>
            <p className="text-emerald-400">AI_PROVIDER=groq</p>
            <p className="text-emerald-400">GROQ_API_KEY=your_server_side_key</p>
            <p className="text-emerald-400">GROQ_MODEL=your_enabled_model_id</p>
            <p>Gemini remains selectable with <code>AI_PROVIDER=gemini</code> and a backend-only <code>AI_API_KEY</code>. Restart the backend after changing provider settings.</p>
          </div>
        </div>
      </div>

      <form onSubmit={handleSaveProfile} className="rounded-xl border border-slate-800 bg-[#0d1322] p-5 space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
          <UserRound className="h-4 w-4 text-indigo-400" />
          Profile
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-slate-300">
            Display name
            <input
              required
              minLength={2}
              maxLength={120}
              value={profile.displayName}
              onChange={(event) => setProfile({ ...profile, displayName: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
          </label>
          <label className="text-xs font-medium text-slate-300">
            Email
            <input
              required
              type="email"
              maxLength={320}
              value={profile.email}
              onChange={(event) => setProfile({ ...profile, email: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
          </label>
        </div>
        <button type="submit" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500">
          {profileSaved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
          {profileSaved ? 'Profile saved' : 'Save profile'}
        </button>
      </form>

      <form onSubmit={handleChangePassword} className="rounded-xl border border-slate-800 bg-[#0d1322] p-5 space-y-4">
        <h3 className="flex items-center gap-2 text-sm font-bold text-white">
          <KeyRound className="h-4 w-4 text-indigo-400" />
          Change password
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="text-xs font-medium text-slate-300">
            Current password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={password.currentPassword}
              onChange={(event) => setPassword({ ...password, currentPassword: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
          </label>
          <label className="text-xs font-medium text-slate-300">
            New password (at least 12 characters)
            <input
              required
              type="password"
              minLength={12}
              maxLength={100}
              autoComplete="new-password"
              value={password.newPassword}
              onChange={(event) => setPassword({ ...password, newPassword: event.target.value })}
              className="mt-1 w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white outline-none focus:border-indigo-500"
            />
          </label>
        </div>
        <button type="submit" className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500">
          {passwordSaved ? <Check className="h-4 w-4" /> : <KeyRound className="h-4 w-4" />}
          {passwordSaved ? 'Password updated' : 'Update password'}
        </button>
      </form>

      {/* Preferences Form */}
      <form onSubmit={handleSave} className="rounded-xl border border-slate-800 bg-[#0d1322] p-5 space-y-5">
        <h3 className="text-sm font-bold text-white flex items-center gap-2">
          <FileCode className="h-4 w-4 text-indigo-400" />
          <span>Editor & Application Preferences</span>
        </h3>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Default Programming Language
            </label>
            <select
              value={settings.defaultLanguage}
              onChange={(e) => setSettingsState({ ...settings, defaultLanguage: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="java">Java</option>
              <option value="python">Python</option>
              <option value="javascript">JavaScript</option>
              <option value="typescript">TypeScript</option>
              <option value="c">C</option>
              <option value="cpp">C++</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1.5">
              Interface Theme
            </label>
            <select
              value={settings.theme}
              onChange={(e) => setSettingsState({ ...settings, theme: e.target.value })}
              className="w-full rounded-lg border border-slate-700 bg-slate-900 px-3 py-2 text-xs text-white focus:outline-none focus:border-indigo-500"
            >
              <option value="dark">Dark Navy / Charcoal (Recommended)</option>
              <option value="midnight">Midnight Black</option>
            </select>
          </div>
        </div>

        <label className="flex items-center gap-2 text-xs text-slate-300">
          <input
            type="checkbox"
            checked={settings.autoSaveHistory}
            onChange={(event) => setSettingsState({ ...settings, autoSaveHistory: event.target.checked })}
            className="accent-indigo-500"
          />
          Automatically save analysis results to my account history
        </label>

        <div className="flex items-center justify-between pt-2">
          <button
            type="submit"
            className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-500 transition-colors"
          >
            {saved ? (
              <>
                <Check className="h-4 w-4 text-emerald-300" />
                <span>Preferences Saved!</span>
              </>
            ) : (
              <>
                <Save className="h-4 w-4" />
                <span>Save Preferences</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClearHistory}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/20 px-3 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/30 transition-colors"
          >
            {cleared ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span>History Cleared!</span>
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span>Clear Account History</span>
              </>
            )}
          </button>
        </div>
      </form>

      {/* About Section */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5 space-y-3 text-xs">
        <h3 className="text-sm font-bold text-white">About Smart AI Code Assistant</h3>
        <p className="text-slate-300 leading-relaxed">
          Developed as a comprehensive Software Engineering College Final Project demonstrating full-stack engineering, clean layered separation of concerns, robust static analysis, secure REST API architecture, and enterprise AI orchestration.
        </p>
        <div className="pt-2 border-t border-slate-800 flex flex-wrap gap-4 text-slate-400 text-[11px]">
          <span>Frontend: React 18 + Vite + Tailwind CSS</span>
          <span>Backend: Java 25 + Spring Boot 4.2.1</span>
          <span>AI Adapter: Groq / Google Gemini</span>
        </div>
      </div>

    </div>
  );
}
