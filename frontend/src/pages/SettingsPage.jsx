import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  Cpu, 
  Terminal, 
  Trash2, 
  Save, 
  Check, 
  RefreshCw, 
  ShieldCheck, 
  ExternalLink,
  Code2,
  FileCode,
  Info
} from 'lucide-react';
import { getSettings, saveSettings, clearHistory } from '../services/historyStorage';
import { checkBackendHealth } from '../services/api';

export default function SettingsPage() {
  const [settings, setSettingsState] = useState(getSettings());
  const [health, setHealth] = useState({ online: false, mode: 'Checking...', aiConfigured: false });
  const [saved, setSaved] = useState(false);
  const [cleared, setCleared] = useState(false);
  const [checking, setChecking] = useState(false);

  const fetchHealth = async () => {
    setChecking(true);
    const res = await checkBackendHealth();
    setHealth(res);
    setChecking(false);
  };

  useEffect(() => {
    fetchHealth();
  }, []);

  const handleSave = (e) => {
    e.preventDefault();
    saveSettings(settings);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const handleClearHistory = () => {
    clearHistory();
    setCleared(true);
    setTimeout(() => setCleared(false), 2000);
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
                {health.online ? 'Online (Spring Boot)' : 'Offline (Fallback Mode)'}
              </span>
            </div>
          </div>

          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Active Provider Adapter
            </span>
            <span className="font-semibold text-xs text-white">
              {health.aiConfigured ? (health.aiProvider || 'Gemini AI') : 'Deterministic Demo Adapter'}
            </span>
          </div>

          <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800">
            <span className="text-[10px] text-slate-400 uppercase tracking-wider block mb-1">
              Model Engine
            </span>
            <span className="font-mono text-xs text-indigo-300">
              {health.aiConfigured ? health.aiModel : 'Template Engine (v1.0)'}
            </span>
          </div>
        </div>

        {/* AI Setup Guidance */}
        <div className="rounded-lg border border-indigo-500/20 bg-indigo-950/20 p-4 space-y-2 text-xs">
          <div className="flex items-center gap-2 text-indigo-300 font-semibold">
            <Info className="h-4 w-4" />
            <span>How to Enable Live Google Gemini AI Responses</span>
          </div>
          <p className="text-slate-300 leading-relaxed">
            By default, the assistant runs in a <strong>deterministic demo mode</strong> so you can demonstrate the complete frontend and backend offline.
            To connect real Gemini AI:
          </p>
          <ol className="list-decimal list-inside space-y-1 text-slate-300 font-mono text-[11px] bg-black/40 p-3 rounded border border-slate-800">
            <li>Obtain a Gemini API key from <a href="https://aistudio.google.com/" target="_blank" rel="noreferrer" className="text-indigo-400 underline">Google AI Studio</a>.</li>
            <li>In the project root, open <code className="text-indigo-300">backend/.env</code> or export environment variables:</li>
            <li className="text-emerald-400 pl-4">export AI_ENABLED=true</li>
            <li className="text-emerald-400 pl-4">export AI_PROVIDER=gemini</li>
            <li className="text-emerald-400 pl-4">export AI_API_KEY=your_actual_gemini_api_key</li>
            <li className="text-emerald-400 pl-4">export AI_MODEL=gemini-1.5-flash</li>
            <li>Restart the Spring Boot backend server. The diagnostic pill above will flip to <strong>Live AI</strong>.</li>
          </ol>
        </div>
      </div>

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
                <span>Clear Local Cache</span>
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
          <span>Backend: Java 21/23 + Spring Boot 3.3.5</span>
          <span>AI Adapter: Google Gemini API / Fallback Engine</span>
        </div>
      </div>

    </div>
  );
}
