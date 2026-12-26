import React, { useState } from 'react';
import { Gauge, Sparkles } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLES } from '../utils/samples';
import { analyzeComplexity } from '../services/api';

export default function ComplexityPage() {
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(SAMPLES.python.code);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelUsed, setModelUsed] = useState('Not run yet');
  const [isDemo, setIsDemo] = useState(false);

  const handleComplexity = async () => {
    if (!code || !code.trim()) {
      setError('Please provide code to analyze complexity.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await analyzeComplexity(language, code);
      if (res && res.data) {
        setResult(res.data);
        setIsDemo(res.isDemo ?? false);
        setModelUsed(res.modelUsed || 'AI provider');
      }
    } catch (err) {
      setError(err.message || 'Failed to analyze complexity.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <Gauge className="h-6 w-6 text-cyan-400" />
            <span>Algorithm & Complexity Profiler</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Formally quantify asymptotic time and auxiliary space bounds (Big-O notation) with mathematical derivation.
          </p>
        </div>

        <button
          type="button"
          onClick={handleComplexity}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-600/30 hover:from-cyan-500 hover:to-blue-500 transition-all shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Profile Complexity</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <CodeEditor
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          title="Algorithm Source"
          minHeight="480px"
        />

        <AnalysisResultCard
          result={result}
          loading={loading}
          error={error}
          type="complexity"
          language={language}
          code={code}
          modelUsed={modelUsed}
          isDemo={isDemo}
        />
      </div>
    </div>
  );
}
