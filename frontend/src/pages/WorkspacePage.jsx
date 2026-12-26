import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { 
  BookOpen, 
  Bug, 
  Sparkles, 
  CheckCircle2, 
  Gauge, 
  Play, 
  AlertCircle,
  FileCode,
  ShieldCheck
} from 'lucide-react';
import CodeEditor from '../components/CodeEditor';
import AnalysisResultCard from '../components/AnalysisResultCard';
import { SAMPLES } from '../utils/samples';
import { 
  explainCode, 
  debugCode, 
  improveCode, 
  generateTests, 
  analyzeComplexity,
  getPreferences,
  getWorkspace,
  updateWorkspace
} from '../services/api';

export default function WorkspacePage() {
  const location = useLocation();
  const [language, setLanguage] = useState('java');
  const [code, setCode] = useState(SAMPLES.java.code);
  const [currentAction, setCurrentAction] = useState('explain');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [modelUsed, setModelUsed] = useState('Not run yet');
  const [isDemo, setIsDemo] = useState(false);
  const [workspaceReady, setWorkspaceReady] = useState(false);
  const [workspaceDirty, setWorkspaceDirty] = useState(false);
  const [workspaceStatus, setWorkspaceStatus] = useState('');
  const [workspaceError, setWorkspaceError] = useState('');

  useEffect(() => {
    const openedCode = location.state;
    if (openedCode?.sourceCode !== undefined) {
      setCode(openedCode.sourceCode);
      setLanguage(openedCode.language || 'java');
      setWorkspaceReady(true);
      return;
    }
    Promise.all([getWorkspace(), getPreferences()])
      .then(([workspace, preferences]) => {
        setCode(workspace.sourceCode || '');
        setLanguage(workspace.sourceCode
          ? workspace.language || 'java'
          : preferences.defaultLanguage || workspace.language || 'java');
      })
      .catch((requestError) => setWorkspaceError(requestError.message || 'Unable to load your workspace.'))
      .finally(() => setWorkspaceReady(true));
  }, [location.state]);

  useEffect(() => {
    if (!workspaceReady || !workspaceDirty) return undefined;
    setWorkspaceStatus('Saving…');
    const timer = setTimeout(() => {
      updateWorkspace({ title: 'My Workspace', language, sourceCode: code })
        .then(() => {
          setWorkspaceStatus('Saved');
          setWorkspaceError('');
          setWorkspaceDirty(false);
        })
        .catch((requestError) => {
          setWorkspaceStatus('Not saved');
          setWorkspaceError(requestError.message || 'Unable to save your workspace.');
        });
    }, 700);
    return () => clearTimeout(timer);
  }, [code, language, workspaceDirty, workspaceReady]);

  const handleCodeChange = (value) => {
    setCode(value);
    setWorkspaceDirty(true);
  };

  const handleLanguageChange = (value) => {
    setLanguage(value);
    setWorkspaceDirty(true);
  };

  // Trigger analysis for any action
  const handleRunAnalysis = async (actionType) => {
    if (!code || !code.trim()) {
      setError('Please paste or write source code in the editor before running analysis.');
      return;
    }

    setCurrentAction(actionType);
    setLoading(true);
    setError(null);

    try {
      let res;
      switch (actionType) {
        case 'explain':
          res = await explainCode(language, code);
          break;
        case 'debug':
          res = await debugCode(language, code);
          break;
        case 'improve':
          res = await improveCode(language, code);
          break;
        case 'tests':
          res = await generateTests(language, code);
          break;
        case 'complexity':
          res = await analyzeComplexity(language, code);
          break;
        default:
          res = await explainCode(language, code);
      }

      if (res && res.data) {
        setResult(res.data);
        setIsDemo(res.isDemo ?? false);
        setModelUsed(res.modelUsed || 'AI provider');
      } else {
        setError('Analysis returned an empty response. Please retry.');
      }
    } catch (err) {
      setError(err.message || 'An unexpected error occurred during analysis.');
    } finally {
      setLoading(false);
    }
  };

  const handleApplyCode = (newCode) => {
    if (newCode) {
      setCode(newCode);
      setWorkspaceDirty(true);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Workspace Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight flex items-center gap-2.5">
            <span>Code Assistant Workspace</span>
            <span className="rounded-md bg-indigo-500/10 px-2 py-0.5 text-xs font-semibold text-indigo-400 border border-indigo-500/20">
              Multi-Language IDE
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Select a language, paste your code or load a sample, and choose an AI analysis tool.
          </p>
          {workspaceStatus && <p className="mt-2 text-[11px] text-slate-400">Workspace: {workspaceStatus}</p>}
          {workspaceError && <p role="alert" className="mt-2 text-xs text-rose-300">{workspaceError}</p>}
        </div>

        {/* Safety Badge */}
        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          <ShieldCheck className="h-4 w-4 text-emerald-400" />
          <span>Static analysis only • No arbitrary remote execution</span>
        </div>
      </div>

      {/* Main Analysis Actions Toolbar */}
      <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl border border-slate-800 bg-[#0d1322]">
        
        <button
          type="button"
          onClick={() => handleRunAnalysis('explain')}
          disabled={loading}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            currentAction === 'explain' && result
              ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
              : 'border border-blue-500/30 bg-blue-950/20 text-blue-300 hover:bg-blue-900/40'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Explain Code</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunAnalysis('debug')}
          disabled={loading}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            currentAction === 'debug' && result
              ? 'bg-rose-600 text-white shadow-md shadow-rose-600/30'
              : 'border border-rose-500/30 bg-rose-950/20 text-rose-300 hover:bg-rose-900/40'
          }`}
        >
          <Bug className="h-4 w-4" />
          <span>Debug Code</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunAnalysis('improve')}
          disabled={loading}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            currentAction === 'improve' && result
              ? 'bg-purple-600 text-white shadow-md shadow-purple-600/30'
              : 'border border-purple-500/30 bg-purple-950/20 text-purple-300 hover:bg-purple-900/40'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Improve Code</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunAnalysis('tests')}
          disabled={loading}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            currentAction === 'tests' && result
              ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/30'
              : 'border border-emerald-500/30 bg-emerald-950/20 text-emerald-300 hover:bg-emerald-900/40'
          }`}
        >
          <CheckCircle2 className="h-4 w-4" />
          <span>Generate Tests</span>
        </button>

        <button
          type="button"
          onClick={() => handleRunAnalysis('complexity')}
          disabled={loading}
          className={`flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all ${
            currentAction === 'complexity' && result
              ? 'bg-cyan-600 text-white shadow-md shadow-cyan-600/30'
              : 'border border-cyan-500/30 bg-cyan-950/20 text-cyan-300 hover:bg-cyan-900/40'
          }`}
        >
          <Gauge className="h-4 w-4" />
          <span>Analyze Complexity</span>
        </button>

      </div>

      {/* Dual Pane Grid: Editor (Left) & Results (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        
        {/* Left Column: Code Editor */}
        <div className="space-y-3">
          <CodeEditor
            code={code}
            setCode={handleCodeChange}
            language={language}
            setLanguage={handleLanguageChange}
            title="Interactive Editor"
            minHeight="480px"
          />
        </div>

        {/* Right Column: Analysis Result Card */}
        <div className="space-y-3">
          <AnalysisResultCard
            result={result}
            loading={loading}
            error={error}
            type={currentAction}
            language={language}
            code={code}
            modelUsed={modelUsed}
            isDemo={isDemo}
            onApplyCode={handleApplyCode}
          />
        </div>

      </div>

    </div>
  );
}
