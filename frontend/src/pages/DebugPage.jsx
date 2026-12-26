import React, { useState } from 'react';
import { Bug, Sparkles, AlertTriangle } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLES } from '../utils/samples';
import { debugCode } from '../services/api';

export default function DebugPage() {
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState(SAMPLES.java.code);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelUsed, setModelUsed] = useState('Not run yet');
  const [isDemo, setIsDemo] = useState(false);

  const handleDebug = async () => {
    if (!code || !code.trim()) {
      setError('Please provide code to debug.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await debugCode(language, code);
      if (res && res.data) {
        setResult(res.data);
        setIsDemo(res.isDemo ?? false);
        setModelUsed(res.modelUsed || 'AI provider');
      }
    } catch (err) {
      setError(err.message || 'Failed to debug code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Bug className="h-6 w-6 text-rose-400" />
            <span>Debug & Fix Vulnerabilities</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Identify memory leaks, race conditions, null pointers, and buffer overflows with severity ratings and corrected code.
          </p>
        </div>

        <button
          type="button"
          onClick={handleDebug}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 to-amber-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-rose-600/30 hover:from-rose-500 hover:to-amber-500 transition-all shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Diagnose Bugs</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <CodeEditor
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          title="Code to Debug"
          minHeight="480px"
        />

        <AnalysisResultCard
          result={result}
          loading={loading}
          error={error}
          type="debug"
          language={language}
          code={code}
          modelUsed={modelUsed}
          isDemo={isDemo}
          onApplyCode={(c) => setCode(c)}
        />
      </div>
    </div>
  );
}
