import React, { useState } from 'react';
import { BookOpen, Sparkles } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLES } from '../utils/samples';
import { explainCode } from '../services/api';

export default function ExplainPage() {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(SAMPLES.python.code);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelUsed, setModelUsed] = useState('Not run yet');
  const [isDemo, setIsDemo] = useState(false);

  const handleExplain = async () => {
    if (!code || !code.trim()) {
      setError('Please provide code to explain.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await explainCode(language, code);
      if (res && res.data) {
        setResult(res.data);
        setIsDemo(res.isDemo ?? false);
        setModelUsed(res.modelUsed || 'AI provider');
      }
    } catch (err) {
      setError(err.message || 'Failed to explain code.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="h-6 w-6 text-blue-400" />
            <span>Explain Code</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Deconstruct source code logic, variable lifecycles, and edge case assumptions with step-by-step clarity.
          </p>
        </div>

        <button
          type="button"
          onClick={handleExplain}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/30 hover:from-blue-500 hover:to-indigo-500 transition-all shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Explain Logic</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <CodeEditor
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          title="Source to Explain"
          minHeight="480px"
        />

        <AnalysisResultCard
          result={result}
          loading={loading}
          error={error}
          type="explain"
          language={language}
          code={code}
          modelUsed={modelUsed}
          isDemo={isDemo}
        />
      </div>
    </div>
  );
}
