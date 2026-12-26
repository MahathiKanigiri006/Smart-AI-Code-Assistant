import React, { useState } from 'react';
import { CheckCircle2, Sparkles, ShieldAlert } from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLES } from '../utils/samples';
import { generateTests } from '../services/api';

export default function TestsPage() {
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState(SAMPLES.java.code);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelUsed, setModelUsed] = useState('Not run yet');
  const [isDemo, setIsDemo] = useState(false);

  const handleGenerateTests = async () => {
    if (!code || !code.trim()) {
      setError('Please provide code to generate unit tests for.');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await generateTests(language, code);
      if (res && res.data) {
        setResult(res.data);
        setIsDemo(res.isDemo ?? false);
        setModelUsed(res.modelUsed || 'AI provider');
      }
    } catch (err) {
      setError(err.message || 'Failed to generate tests.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            <span>Generate Unit Tests</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Synthesize comprehensive unit test suites covering happy paths, null guards, boundary fixtures, and exception handling.
          </p>
        </div>

        <button
          type="button"
          onClick={handleGenerateTests}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 px-5 py-2.5 text-xs font-semibold text-white shadow-lg shadow-emerald-600/30 hover:from-emerald-500 hover:to-teal-500 transition-all shrink-0"
        >
          <Sparkles className="h-4 w-4" />
          <span>Generate Test Suite</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <CodeEditor
          code={code}
          setCode={setCode}
          language={language}
          setLanguage={setLanguage}
          title="Target Code Under Test"
          minHeight="480px"
        />

        <AnalysisResultCard
          result={result}
          loading={loading}
          error={error}
          type="tests"
          language={language}
          code={code}
          modelUsed={modelUsed}
          isDemo={isDemo}
        />
      </div>
    </div>
  );
}
