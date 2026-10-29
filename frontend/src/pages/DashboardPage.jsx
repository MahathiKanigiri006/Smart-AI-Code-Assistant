import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Code2, 
  BookOpen, 
  Bug, 
  Sparkles, 
  CheckCircle2, 
  Gauge, 
  MessageSquareCode, 
  History, 
  ArrowRight, 
  Activity, 
  ShieldCheck, 
  Clock, 
  Check, 
  AlertCircle,
  ExternalLink,
  Zap,
  Terminal
} from 'lucide-react';
import { getHistory } from '../services/historyStorage';
import { checkBackendHealth } from '../services/api';

export default function DashboardPage() {
  const [history, setHistory] = useState([]);
  const [health, setHealth] = useState({ online: false, mode: 'Checking...', aiConfigured: false });

  useEffect(() => {
    setHistory(getHistory());

    const fetchHealth = async () => {
      const res = await checkBackendHealth();
      setHealth(res);
    };
    fetchHealth();

    const handleHistoryUpdate = () => {
      setHistory(getHistory());
    };

    window.addEventListener('history-updated', handleHistoryUpdate);
    return () => window.removeEventListener('history-updated', handleHistoryUpdate);
  }, []);

  // Compute metrics from real persistent history
  const totalAnalyses = history.length;
  const bugsReviewed = history.filter(h => h.type === 'debug').length;
  const testsGenerated = history.filter(h => h.type === 'tests').length;
  const explanationsRun = history.filter(h => h.type === 'explain').length;

  return (
    <div className="space-y-8">
      
      {/* Welcome Banner */}
      <div className="rounded-2xl border border-indigo-500/20 bg-gradient-to-r from-indigo-950/40 via-purple-950/30 to-slate-900/60 p-6 sm:p-8 backdrop-blur-md">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
              <Zap className="h-3.5 w-3.5" />
              <span>Developer Command Center</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              Welcome to Smart AI Code Assistant
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              Your intelligent companion for static code understanding, bug elimination, test generation, and algorithmic refinement.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/workspace"
              className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 px-5 py-3 text-xs sm:text-sm font-semibold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition-all"
            >
              <Code2 className="h-4 w-4" />
              <span>Open Workspace</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium">Total Analyses Run</span>
            <Activity className="h-4 w-4 text-indigo-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {totalAnalyses}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Actual local session data</span>
            <span className="text-indigo-400">Live</span>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium">Bugs Diagnosed</span>
            <Bug className="h-4 w-4 text-rose-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {bugsReviewed}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Vulnerabilities inspected</span>
            <span className="text-rose-400">{bugsReviewed > 0 ? 'Logged' : 'None yet'}</span>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium">Test Suites Built</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-white font-mono">
            {testsGenerated}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>JUnit, Pytest & Jest</span>
            <span className="text-emerald-400">Ready</span>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5">
          <div className="flex items-center justify-between text-slate-400 mb-3">
            <span className="text-xs font-medium">AI Engine Status</span>
            <ShieldCheck className="h-4 w-4 text-amber-400" />
          </div>
          <div className="text-sm font-bold text-white">
            {health.online 
              ? (health.aiConfigured ? health.aiModel : 'Demo Mode Active') 
              : 'Client Demo Engine'}
          </div>
          <div className="mt-2 text-[11px] text-slate-400 flex items-center justify-between">
            <span>{health.online ? 'Backend: Connected' : 'Offline Mode'}</span>
            <span className={health.online ? (health.aiConfigured ? 'text-emerald-400' : 'text-amber-400') : 'text-slate-400'}>
              {health.online ? 'Spring Boot' : 'Fallback'}
            </span>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Cards */}
      <div>
        <h2 className="text-base font-bold text-white mb-4 flex items-center gap-2">
          <Terminal className="h-4 w-4 text-indigo-400" />
          Available Analysis Capabilities
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          
          <Link
            to="/workspace"
            className="group rounded-xl border border-slate-800 bg-[#0d1322] p-5 hover:border-indigo-500/40 hover:bg-slate-900/40 transition-all text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                <Code2 className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-semibold text-white">Universal Workspace</h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Main multi-tool environment with live code editing, sample loaders, and multi-action triggers.
            </p>
          </Link>

          <Link
            to="/explain"
            className="group rounded-xl border border-slate-800 bg-[#0d1322] p-5 hover:border-blue-500/40 hover:bg-slate-900/40 transition-all text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-500/10 text-blue-400 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                <BookOpen className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-blue-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-semibold text-white">Explain Code</h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Step-by-step logic breakdown, functional semantics, and edge-case anticipation.
            </p>
          </Link>

          <Link
            to="/debug"
            className="group rounded-xl border border-slate-800 bg-[#0d1322] p-5 hover:border-rose-500/40 hover:bg-slate-900/40 transition-all text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400 group-hover:bg-rose-600 group-hover:text-white transition-colors">
                <Bug className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-rose-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-semibold text-white">Debug & Fix</h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Identifies memory leaks, race conditions, type mismatches, and outputs corrected code.
            </p>
          </Link>

          <Link
            to="/improve"
            className="group rounded-xl border border-slate-800 bg-[#0d1322] p-5 hover:border-purple-500/40 hover:bg-slate-900/40 transition-all text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-purple-500/10 text-purple-400 group-hover:bg-purple-600 group-hover:text-white transition-colors">
                <Sparkles className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-purple-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-semibold text-white">Refactor & Improve</h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Modernize syntax, eliminate anti-patterns, and optimize code readability.
            </p>
          </Link>

          <Link
            to="/tests"
            className="group rounded-xl border border-slate-800 bg-[#0d1322] p-5 hover:border-emerald-500/40 hover:bg-slate-900/40 transition-all text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-semibold text-white">Unit Test Generator</h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Generates production-grade unit tests for JUnit 5, pytest, and Jest.
            </p>
          </Link>

          <Link
            to="/chat"
            className="group rounded-xl border border-slate-800 bg-[#0d1322] p-5 hover:border-cyan-500/40 hover:bg-slate-900/40 transition-all text-left"
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400 group-hover:bg-cyan-600 group-hover:text-white transition-colors">
                <MessageSquareCode className="h-5 w-5" />
              </div>
              <ArrowRight className="h-4 w-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
            </div>
            <h3 className="text-sm font-semibold text-white">Coding Assistant Chat</h3>
            <p className="mt-1 text-xs text-slate-400 leading-relaxed">
              Interactive conversational assistant for algorithmic and architectural questions.
            </p>
          </Link>

        </div>
      </div>

      {/* Recent Activity Table */}
      <div className="rounded-xl border border-slate-800 bg-[#0d1322] p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-indigo-400" />
            <h3 className="text-sm font-semibold text-white">Recent Analyses</h3>
          </div>
          <Link
            to="/history"
            className="text-xs text-indigo-400 hover:text-indigo-300 font-medium"
          >
            View Full History →
          </Link>
        </div>

        {history.length === 0 ? (
          <div className="text-center py-8 border border-dashed border-slate-800 rounded-lg">
            <Clock className="h-8 w-8 text-slate-600 mx-auto mb-2" />
            <p className="text-xs text-slate-400">No analyses performed yet in this browser session.</p>
            <Link
              to="/workspace"
              className="mt-3 inline-block rounded-lg bg-indigo-600/30 border border-indigo-500/30 px-3 py-1.5 text-xs text-indigo-300 hover:bg-indigo-600/40"
            >
              Run First Analysis
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 text-[11px] text-slate-400 uppercase">
                <tr>
                  <th className="pb-2.5 font-semibold">Type</th>
                  <th className="pb-2.5 font-semibold">Language</th>
                  <th className="pb-2.5 font-semibold">Summary</th>
                  <th className="pb-2.5 font-semibold">Timestamp</th>
                  <th className="pb-2.5 font-semibold">Engine</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 text-slate-300">
                {history.slice(0, 5).map((item) => (
                  <tr key={item.id} className="hover:bg-slate-850/40">
                    <td className="py-2.5 font-medium uppercase text-indigo-300">
                      {item.type}
                    </td>
                    <td className="py-2.5 font-mono uppercase text-slate-400">
                      {item.language}
                    </td>
                    <td className="py-2.5 text-slate-300 truncate max-w-xs">
                      {item.summary || 'Code analysis'}
                    </td>
                    <td className="py-2.5 text-slate-400">
                      {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="py-2.5">
                      {item.isDemo ? (
                        <span className="rounded bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400 border border-amber-500/20">
                          Demo
                        </span>
                      ) : (
                        <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] text-emerald-400 border border-emerald-500/20">
                          Live AI
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

    </div>
  );
}
