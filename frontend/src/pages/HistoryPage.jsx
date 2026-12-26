import React, { useState, useEffect } from 'react';
import { 
  History, 
  Trash2, 
  Search, 
  Filter, 
  Copy, 
  Check, 
  ExternalLink, 
  AlertTriangle, 
  FileCode, 
  Clock, 
  BookmarkCheck,
  X
} from 'lucide-react';
import { clearAnalysisHistory, deleteAnalysis, getHistory } from '../services/api';
import AnalysisResultCard from '../components/AnalysisResultCard';

export default function HistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);
  const [filterType, setFilterType] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmClearOpen, setConfirmClearOpen] = useState(false);
  const [copiedId, setCopiedId] = useState(null);

  const loadData = async () => {
    setError('');
    try {
      setHistory(await getHistory());
    } catch (requestError) {
      setError(requestError.message || 'Unable to load your analysis history.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleDelete = async (id, e) => {
    e.stopPropagation();
    try {
      await deleteAnalysis(id);
      setHistory((current) => current.filter((item) => item.id !== id));
      if (selectedItem?.id === id) setSelectedItem(null);
    } catch (requestError) {
      setError(requestError.message || 'Unable to delete this history item.');
    }
  };

  const handleClearAll = async () => {
    try {
      await clearAnalysisHistory();
      setHistory([]);
      setConfirmClearOpen(false);
      setSelectedItem(null);
    } catch (requestError) {
      setError(requestError.message || 'Unable to clear your history.');
    }
  };

  const handleCopyCode = (code, id, e) => {
    e.stopPropagation();
    navigator.clipboard.writeText(code);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  // Filtered entries
  const filtered = history.filter((item) => {
    const matchesType = filterType === 'all' || item.type === filterType;
    const matchesSearch = 
      item.language.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (item.summary && item.summary.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (item.code && item.code.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesType && matchesSearch;
  });

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <History className="h-6 w-6 text-indigo-400" />
            <span>Analysis History & Saved Sessions</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">Your account's private record of analyses, explanations, bug diagnostics, and generated tests.</p>
        </div>

        {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-200">{error}</p>}

        {history.length > 0 && (
          <button
            type="button"
            onClick={() => setConfirmClearOpen(true)}
            className="flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-950/20 px-3.5 py-2 text-xs font-semibold text-rose-300 hover:bg-rose-900/40 transition-colors shrink-0"
          >
            <Trash2 className="h-4 w-4" />
            <span>Clear All History</span>
          </button>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row gap-3">
        {/* Search */}
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search saved analyses by keyword or snippet..."
            className="w-full rounded-xl border border-slate-800 bg-[#0d1322] pl-9 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          />
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {['all', 'explain', 'debug', 'improve', 'tests', 'complexity'].map((type) => (
            <button
              key={type}
              type="button"
              onClick={() => setFilterType(type)}
              className={`rounded-lg px-3 py-2 text-xs font-medium uppercase tracking-wide transition-all ${
                filterType === type
                  ? 'bg-indigo-600 text-white shadow-sm'
                  : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {type}
            </button>
          ))}
        </div>
      </div>

      {/* History Items Grid */}
      {loading ? (
        <p className="py-12 text-center text-sm text-slate-400">Loading your history…</p>
      ) : filtered.length === 0 ? (
        <div className="text-center py-16 border border-dashed border-slate-800 rounded-2xl bg-[#0d1322]/50">
          <Clock className="h-10 w-10 text-slate-600 mx-auto mb-3" />
          <h3 className="text-sm font-semibold text-slate-300">No History Found</h3>
          <p className="mt-1 text-xs text-slate-400 max-w-sm mx-auto">
            {history.length === 0
              ? 'Analyses you run while signed in will appear here automatically.'
              : "No items match your active filters or search query."}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedItem(item)}
              className="group cursor-pointer rounded-xl border border-slate-800 bg-[#0d1322] p-4 hover:border-indigo-500/50 hover:bg-slate-900/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="rounded-md bg-indigo-500/20 px-2 py-0.5 text-[10px] font-semibold text-indigo-300 uppercase">
                    {item.type}
                  </span>
                  <span className="rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-400 uppercase">
                    {item.language}
                  </span>
                </div>

                <h4 className="text-xs font-semibold text-slate-200 line-clamp-2 mb-2 leading-relaxed">
                  {item.summary || 'Code analysis result'}
                </h4>

                {item.code && (
                  <pre className="font-mono text-[10px] text-slate-400 bg-black/40 p-2 rounded border border-slate-800/80 line-clamp-3 mb-3 overflow-hidden font-code">
                    {item.code}
                  </pre>
                )}
              </div>

              <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[11px] text-slate-400">
                <span>{new Date(item.timestamp).toLocaleDateString()} {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={(e) => handleCopyCode(item.code, item.id, e)}
                    className="p-1 hover:text-white"
                    title="Copy original code"
                  >
                    {copiedId === item.id ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleDelete(item.id, e)}
                    className="p-1 hover:text-rose-400"
                    title="Delete item"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Selected Item Detail Modal */}
      {selectedItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 overflow-y-auto">
          <div className="relative w-full max-w-4xl max-h-[90vh] rounded-2xl border border-slate-800 bg-[#0c1220] p-6 shadow-2xl overflow-y-auto">
            <button
              type="button"
              onClick={() => setSelectedItem(null)}
              className="absolute right-4 top-4 rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="mb-4">
              <span className="text-xs uppercase tracking-wider text-indigo-400 font-semibold">
                Saved Analysis Detail
              </span>
              <h2 className="text-lg font-bold text-white mt-1">
                {selectedItem.summary || 'Code Analysis Snapshot'}
              </h2>
            </div>

            <div className="space-y-4">
              {selectedItem.code && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-400">Original Code</span>
                  <pre className="font-mono text-xs text-slate-300 bg-black/50 p-3 rounded-lg border border-slate-800 overflow-x-auto max-h-48 font-code">
                    {selectedItem.code}
                  </pre>
                </div>
              )}

              <AnalysisResultCard
                result={selectedItem.result}
                loading={false}
                error={null}
                type={selectedItem.type}
                language={selectedItem.language}
                code={selectedItem.code}
                modelUsed={selectedItem.modelUsed}
                isDemo={selectedItem.isDemo}
              />
            </div>
          </div>
        </div>
      )}

      {/* Confirm Clear All Modal */}
      {confirmClearOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-[#0d1322] p-6 text-center shadow-2xl">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h3 className="text-base font-bold text-white">Clear Analysis History?</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              This permanently deletes all analysis history for your account. This action cannot be undone.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmClearOpen(false)}
                className="rounded-lg border border-slate-700 bg-slate-850 px-4 py-2 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleClearAll}
                className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-500"
              >
                Yes, Clear All
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
