import React, { useState } from 'react';
import { Sparkles, ArrowRight } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLES } from '../utils/samples';
import { improveCode } from '../services/api';

export default function ImprovePage() {
  const [language, setLanguage] = useState('javascript');
  const [code, setCode] = useState(SAMPLES.javascript.code);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelUsed, setModelUsed] = useState('Not run yet');
  const [isDemo, setIsDemo] = useState(false);

  const handleImprove = async () => {
    if (!code || !code.trim()) {
      setError('Please provide code to refactor.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await improveCode(language, code);
      if (res && res.data) {
        setResult(res.data);
        setIsDemo(res.isDemo ?? false);
        setModelUsed(res.modelUsed || 'AI provider');
      }
    } catch (err) {
      setError(err.message || 'Failed to improve code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-purple-400" />
            <span>Refactor & Improve Code</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Elevate code maintainability, clean architecture patterns, typing precision, and performance.
          </p>
        </div>

        <button
          type="button"
          onClick={handleImprove}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-purple-600/30 hover:from-purple-500 hover:to-indigo-500 transition-all shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Refactor Code</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <CodeEditor
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          title="Original Code"
          minHeight="480px"
        />

        <AnalysisResultCard
          result={result}
          loading={loading}
          error={error}
          type="improve"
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
