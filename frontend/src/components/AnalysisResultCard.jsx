import React, { useState } from 'react';
import { 
  CheckCircle, 
  AlertTriangle, 
  ShieldAlert, 
  Info, 
  Copy, 
  Check, 
  Bookmark, 
  Sparkles, 
  Terminal, 
  Clock, 
  Database, 
  FileText, 
  Download,
  Code2
} from 'lucide-react';
import { createSavedCode } from '../services/api';

export default function AnalysisResultCard({ 
  result, 
  loading, 
  error, 
  type = 'explain', 
  language = 'java', 
  code = '',
  modelUsed = 'Not run yet',
  isDemo = false,
  onApplyCode = null
}) {
  const [copiedSection, setCopiedSection] = useState(null);
  const [saved, setSaved] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleCopy = (text, sectionId) => {
    if (!text) return;
    navigator.clipboard.writeText(typeof text === 'object' ? JSON.stringify(text, null, 2) : text);
    setCopiedSection(sectionId);
    setTimeout(() => setCopiedSection(null), 2000);
  };

  const handleSaveToHistory = async () => {
    if (!result || !code) return;
    const summary = result.summary || result.purpose || 'Code analysis result';
    setSaveError('');
    try {
      await createSavedCode({
        title: summary.slice(0, 200),
        language,
        sourceCode: code
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    } catch (error) {
      setSaveError(error.message || 'Unable to save code.');
    }
  };

  // Helper for Severity Badges
  const renderSeverityBadge = (severity) => {
    const sev = (severity || 'info').toUpperCase();
    switch (sev) {
      case 'CRITICAL':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/20 px-2 py-0.5 text-[11px] font-semibold text-rose-300 border border-rose-500/30">
            <ShieldAlert className="h-3 w-3 text-rose-400" />
            CRITICAL
          </span>
        );
      case 'HIGH':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/20 px-2 py-0.5 text-[11px] font-semibold text-amber-300 border border-amber-500/30">
            <AlertTriangle className="h-3 w-3 text-amber-400" />
            HIGH
          </span>
        );
      case 'MEDIUM':
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-yellow-500/20 px-2 py-0.5 text-[11px] font-semibold text-yellow-300 border border-yellow-500/30">
            <Info className="h-3 w-3 text-yellow-400" />
            MEDIUM
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-md bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300 border border-blue-500/30">
            <Info className="h-3 w-3 text-blue-400" />
            INFO
          </span>
        );
    }
  };

  // Render Loading State
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-800 bg-[#0d1322] p-12 text-center min-h-[420px]">
        <div className="relative mb-6">
          <div className="h-16 w-16 rounded-full border-4 border-indigo-500/20 border-t-indigo-500 animate-spin"></div>
          <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-indigo-400 animate-pulse" />
        </div>
        <h4 className="text-base font-semibold text-slate-100">
          Analyzing Source Code
        </h4>
        <p className="mt-2 text-xs text-slate-400 max-w-sm">
          Inspecting language AST, static control flow, complexity heuristics, and AI reasoning...
        </p>
        <div className="mt-6 flex items-center gap-2 rounded-full border border-slate-700 bg-slate-850 px-3 py-1 text-[11px] text-slate-400">
          <Terminal className="h-3.5 w-3.5 text-indigo-400" />
          <span>Language: <strong className="text-slate-200 uppercase">{language}</strong></span>
          <span>•</span>
          <span>Task: <strong className="text-slate-200 capitalize">{type}</strong></span>
        </div>
      </div>
    );
  }

  // Render Error State
  if (error) {
    return (
      <div className="rounded-xl border border-rose-500/30 bg-rose-950/20 p-6 text-left">
        <div className="flex items-center gap-3 mb-3">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          <h4 className="text-sm font-semibold text-rose-300">Analysis Request Failed</h4>
        </div>
        <p className="text-xs text-rose-200/90 leading-relaxed font-mono bg-rose-950/40 p-3 rounded-lg border border-rose-800/40">
          {error}
        </p>
        <p className="mt-3 text-xs text-slate-400">
          Tip: Check backend connectivity or select "Load Sample" to use verified offline demo cases.
        </p>
      </div>
    );
  }

  // Render Empty State
  if (!result) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-800 bg-[#0d1322]/50 p-12 text-center min-h-[420px]">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-950/50 border border-indigo-500/20 text-indigo-400">
          <Code2 className="h-7 w-7" />
        </div>
        <h4 className="text-base font-semibold text-slate-200">No Analysis Generated Yet</h4>
        <p className="mt-2 text-xs text-slate-400 max-w-sm">
          Paste or write code in the editor, or choose "Load Sample" and click one of the analysis tools above to begin.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col rounded-xl border border-slate-800 bg-[#0d1322] shadow-xl overflow-hidden">
      {/* Result Header Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800/80 bg-slate-900/70 px-4 py-3 gap-2">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-indigo-500/20 px-2.5 py-1 text-xs font-semibold text-indigo-300 border border-indigo-500/30 uppercase tracking-wide">
            {type}
          </span>
          <span className="rounded-lg bg-slate-800 px-2 py-1 text-xs font-mono text-slate-300 uppercase">
            {language}
          </span>
          {isDemo ? (
            <span className="rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] font-semibold text-amber-400 border border-amber-500/20" title="Deterministic verification sample output">
              Demo Output
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20">
              Live AI ({modelUsed})
            </span>
          )}
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleSaveToHistory}
            disabled={!code}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
          >
            {saved ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Saved</span>
              </>
            ) : (
              <>
                <Bookmark className="h-3.5 w-3.5 text-slate-400" />
                <span>Save Code</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleCopy(result, 'full-report')}
            className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
          >
            {copiedSection === 'full-report' ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span>Copy Report</span>
              </>
            )}
          </button>
        </div>
      </div>
      {saveError && <p role="alert" className="border-b border-rose-500/30 bg-rose-950/20 px-4 py-2 text-xs text-rose-200">{saveError}</p>}

      {/* Result Content Body */}
      <div className="p-5 space-y-6 overflow-y-auto max-h-[650px] text-left text-xs sm:text-sm">
        
        {/* Summary / Overview */}
        {(result.summary || result.purpose) && (
          <div className="rounded-lg border border-slate-800/80 bg-slate-900/40 p-4">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-indigo-400 mb-1.5">
              Summary Overview
            </h5>
            <p className="text-slate-200 leading-relaxed font-sans">
              {result.summary || result.purpose}
            </p>
          </div>
        )}

        {/* EXPLAIN SPECIFIC FIELDS */}
        {result.stepByStep && Array.isArray(result.stepByStep) && (
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2.5 flex items-center gap-1.5">
              <FileText className="h-3.5 w-3.5 text-indigo-400" />
              Step-by-Step Logic Breakdown
            </h5>
            <ol className="list-decimal list-inside space-y-2 text-slate-300">
              {result.stepByStep.map((step, idx) => (
                <li key={idx} className="leading-relaxed bg-slate-900/30 p-2.5 rounded border border-slate-800/40">
                  <span className="font-sans text-slate-200">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        )}

        {result.functionsAndVariables && Array.isArray(result.functionsAndVariables) && (
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Key Functions & Variables
            </h5>
            <div className="space-y-1.5">
              {result.functionsAndVariables.map((fn, idx) => (
                <div key={idx} className="font-mono text-xs text-indigo-300 bg-slate-900/60 px-3 py-1.5 rounded border border-slate-800/60">
                  {fn}
                </div>
              ))}
            </div>
          </div>
        )}

        {result.edgeCases && Array.isArray(result.edgeCases) && (
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2 flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-400" />
              Potential Edge Cases & Hazards
            </h5>
            <ul className="space-y-1.5">
              {result.edgeCases.map((ec, idx) => (
                <li key={idx} className="text-xs text-slate-300 bg-amber-950/10 border border-amber-500/20 px-3 py-2 rounded">
                  {ec}
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* DEBUG SPECIFIC FIELDS: ISSUES LIST */}
        {result.issues && Array.isArray(result.issues) && (
          <div className="space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <ShieldAlert className="h-4 w-4 text-rose-400" />
              Identified Issues & Vulnerabilities ({result.issues.length})
            </h5>
            <div className="space-y-3">
              {result.issues.map((issue, idx) => (
                <div key={idx} className="rounded-lg border border-slate-800 bg-slate-900/70 p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-semibold text-slate-100 text-sm">
                      {issue.title}
                    </span>
                    {renderSeverityBadge(issue.severity)}
                  </div>
                  {issue.location && (
                    <div className="font-mono text-xs text-indigo-300 bg-black/40 px-2.5 py-1 rounded inline-block">
                      {issue.location}
                    </div>
                  )}
                  <p className="text-xs text-slate-300 leading-relaxed">
                    {issue.explanation}
                  </p>
                  {issue.suggestedFix && (
                    <div className="rounded bg-indigo-950/30 border border-indigo-500/20 p-2.5 text-xs text-indigo-200">
                      <strong>Fix:</strong> {issue.suggestedFix}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CORRECTED / REFACTORED CODE BLOCK */}
        {(result.correctedCode || result.refactoredCode) && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-emerald-400" />
                {result.correctedCode ? 'Corrected Source Code' : 'Refactored & Improved Code'}
              </h5>
              <div className="flex items-center gap-2">
                {onApplyCode && (
                  <button
                    type="button"
                    onClick={() => onApplyCode(result.correctedCode || result.refactoredCode)}
                    className="rounded bg-indigo-600/80 px-2.5 py-1 text-xs text-white hover:bg-indigo-500 transition-colors"
                  >
                    Apply to Editor
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => handleCopy(result.correctedCode || result.refactoredCode, 'improved-code')}
                  className="flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
                >
                  {copiedSection === 'improved-code' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                  <span>Copy Code</span>
                </button>
              </div>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080d17] p-4 font-mono text-xs leading-5 text-emerald-300 font-code">
              {result.correctedCode || result.refactoredCode}
            </pre>
          </div>
        )}

        {/* IMPROVEMENTS LIST */}
        {result.changes && Array.isArray(result.changes) && (
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-2">
              Key Architectural Changes
            </h5>
            <ul className="space-y-1.5">
              {result.changes.map((change, idx) => (
                <li key={idx} className="flex items-start gap-2 text-xs text-slate-300 bg-slate-900/40 p-2.5 rounded border border-slate-800/40">
                  <span className="text-emerald-400 font-bold">•</span>
                  <span>{change}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* TESTS SPECIFIC FIELDS */}
        {result.testCode && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h5 className="text-xs font-semibold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <CheckCircle className="h-4 w-4 text-indigo-400" />
                Generated Unit Test Suite ({result.framework || 'Framework Recommended'})
              </h5>
              <button
                type="button"
                onClick={() => handleCopy(result.testCode, 'test-code')}
                className="flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs text-slate-300 hover:bg-slate-700 transition-colors"
              >
                {copiedSection === 'test-code' ? <Check className="h-3 w-3 text-emerald-400" /> : <Copy className="h-3 w-3" />}
                <span>Copy Tests</span>
              </button>
            </div>
            <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-[#080d17] p-4 font-mono text-xs leading-5 text-indigo-200 font-code">
              {result.testCode}
            </pre>
          </div>
        )}

        {/* COMPLEXITY SPECIFIC FIELDS */}
        {(result.complexity || result.timeComplexity || result.spaceComplexity) && (
          <div className="rounded-lg border border-slate-800 bg-slate-900/50 p-4 space-y-3">
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-cyan-400" />
              Algorithm & Complexity Profile
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="rounded bg-slate-950/60 p-3 border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1">Time Complexity</span>
                <span className="font-mono text-sm font-semibold text-cyan-300">
                  {result.timeComplexity || result.complexity?.timeComplexity || 'O(N)'}
                </span>
              </div>
              <div className="rounded bg-slate-950/60 p-3 border border-slate-800">
                <span className="text-[11px] text-slate-400 block mb-1">Space Complexity</span>
                <span className="font-mono text-sm font-semibold text-purple-300">
                  {result.spaceComplexity || result.complexity?.spaceComplexity || 'O(1)'}
                </span>
              </div>
            </div>
            {(result.notes || result.complexity?.notes) && (
              <p className="text-xs text-slate-400 pt-1">
                {result.notes || result.complexity?.notes}
              </p>
            )}
          </div>
        )}

        {/* REMAINING UNCERTAINTY */}
        {result.remainingUncertainty && (
          <div className="rounded border border-slate-800/80 bg-slate-900/30 p-3 text-xs text-slate-400 italic">
            <strong>Consideration:</strong> {result.remainingUncertainty}
          </div>
        )}

      </div>
    </div>
  );
}
