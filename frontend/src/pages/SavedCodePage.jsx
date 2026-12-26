import React, { useEffect, useState } from 'react';
import { Check, Code2, Copy, ExternalLink, Pencil, Save, Trash2, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { deleteSavedCode, getSavedCode, updateSavedCode } from '../services/api';

export default function SavedCodePage() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState('');
  const [editingTitle, setEditingTitle] = useState('');
  const [savedId, setSavedId] = useState('');

  const loadItems = async () => {
    setError('');
    try {
      setItems(await getSavedCode());
    } catch (requestError) {
      setError(requestError.message || 'Unable to load saved code.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteSavedCode(id);
      setItems((current) => current.filter((item) => item.id !== id));
    } catch (requestError) {
      setError(requestError.message || 'Unable to delete this code item.');
    }
  };

  const handleRename = async (item) => {
    const title = editingTitle.trim();
    if (!title) return;
    setError('');
    try {
      const updated = await updateSavedCode(item.id, {
        title,
        language: item.language,
        sourceCode: item.sourceCode
      });
      setItems((current) => current.map((saved) => saved.id === item.id ? updated : saved));
      setEditingId('');
      setSavedId(item.id);
      setTimeout(() => setSavedId(''), 2000);
    } catch (requestError) {
      setError(requestError.message || 'Unable to rename this code item.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <div className="border-b border-slate-800 pb-3">
        <h1 className="flex items-center gap-2 text-xl font-extrabold text-white sm:text-2xl">
          <Code2 className="h-6 w-6 text-indigo-400" />
          Saved Code
        </h1>
        <p className="mt-1 text-xs text-slate-400">Code snippets saved to your private account.</p>
      </div>

      {error && <p role="alert" className="rounded-lg border border-rose-500/30 bg-rose-950/20 p-3 text-xs text-rose-200">{error}</p>}
      {loading ? (
        <p className="py-12 text-center text-sm text-slate-400">Loading saved code…</p>
      ) : items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-800 bg-[#0d1322]/50 py-14 text-center">
          <p className="text-sm font-semibold text-slate-300">No saved code yet</p>
          <p className="mt-2 text-xs text-slate-400">Save code from an analysis result to keep it in this account.</p>
          <Link to="/workspace" className="mt-4 inline-block rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white">Open workspace</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {items.map((item) => (
            <article key={item.id} className="overflow-hidden rounded-xl border border-slate-800 bg-[#0d1322]">
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 p-4">
                <div className="min-w-0">
                  {editingId === item.id ? (
                    <form
                      className="flex gap-2"
                      onSubmit={(event) => {
                        event.preventDefault();
                        handleRename(item);
                      }}
                    >
                      <input
                        autoFocus
                        required
                        maxLength={200}
                        value={editingTitle}
                        onChange={(event) => setEditingTitle(event.target.value)}
                        aria-label="Saved code title"
                        className="min-w-0 rounded border border-slate-700 bg-slate-900 px-2 py-1 text-sm text-white"
                      />
                      <button type="submit" aria-label="Save renamed snippet" className="text-emerald-300">
                        <Save className="h-4 w-4" />
                      </button>
                      <button type="button" aria-label="Cancel rename" onClick={() => setEditingId('')} className="text-slate-400">
                        <X className="h-4 w-4" />
                      </button>
                    </form>
                  ) : (
                    <h2 className="truncate text-sm font-semibold text-white">{item.title}</h2>
                  )}
                  <p className="mt-1 text-[11px] uppercase text-indigo-300">{item.language}</p>
                </div>
                <div className="flex shrink-0 items-center gap-1">
                  {editingId !== item.id && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(item.id);
                        setEditingTitle(item.title);
                      }}
                      aria-label={`Rename ${item.title}`}
                      className="rounded p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                    >
                      {savedId === item.id ? <Check className="h-4 w-4 text-emerald-400" /> : <Pencil className="h-4 w-4" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => navigator.clipboard.writeText(item.sourceCode)}
                    aria-label={`Copy ${item.title}`}
                    className="rounded p-2 text-slate-400 hover:bg-slate-800 hover:text-white"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Delete ${item.title}`}
                    className="rounded p-2 text-slate-400 hover:bg-rose-950/40 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <pre className="max-h-48 overflow-auto whitespace-pre-wrap p-4 font-mono text-xs text-slate-300">{item.sourceCode}</pre>
              <div className="flex justify-end border-t border-slate-800 p-3">
                <Link
                  to="/workspace"
                  state={{ sourceCode: item.sourceCode, language: item.language, title: item.title }}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-300 hover:border-indigo-500/50 hover:text-white"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  Open in workspace
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
