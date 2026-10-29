import React, { useRef, useState, useEffect } from 'react';
import { 
  Copy, 
  Check, 
  Trash2, 
  Sparkles, 
  Code, 
  FileCode, 
  ChevronDown 
} from 'lucide-react';
import { SAMPLES } from '../utils/samples';

const LANGUAGES = [
  { id: 'java', name: 'Java', ext: '.java' },
  { id: 'python', name: 'Python', ext: '.py' },
  { id: 'javascript', name: 'JavaScript', ext: '.js' },
  { id: 'typescript', name: 'TypeScript', ext: '.ts' },
  { id: 'c', name: 'C', ext: '.c' },
  { id: 'cpp', name: 'C++', ext: '.cpp' },
];

export default function CodeEditor({ 
  code, 
  setCode, 
  language, 
  setLanguage, 
  title = "Source Code Editor",
  readOnly = false,
  minHeight = "400px"
}) {
  const [copied, setCopied] = useState(false);
  const [sampleMenuOpen, setSampleMenuOpen] = useState(false);
  const textareaRef = useRef(null);

  // Calculate line numbers
  const lines = (code || '').split('\n');
  const lineCount = Math.max(lines.length, 1);

  const handleCopy = () => {
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleClear = () => {
    setCode('');
    if (textareaRef.current) {
      textareaRef.current.focus();
    }
  };

  const handleLoadSample = (langKey) => {
    const sample = SAMPLES[langKey] || SAMPLES.java;
    setLanguage(langKey);
    setCode(sample.code);
    setSampleMenuOpen(false);
  };

  // Intercept Tab key to insert 2 spaces for standard code editing behavior
  const handleKeyDown = (e) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;

      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const value = textarea.value;

      const newValue = value.substring(0, start) + '  ' + value.substring(end);
      setCode(newValue);

      // Restore cursor position after state update
      setTimeout(() => {
        textarea.selectionStart = textarea.selectionEnd = start + 2;
      }, 0);
    }
  };

  return (
    <div className="flex flex-col rounded-xl border border-slate-800 bg-[#0d1322] shadow-xl overflow-hidden">
      {/* Editor Header Bar */}
      <div className="flex flex-wrap items-center justify-between border-b border-slate-800/80 bg-slate-900/70 px-4 py-2.5 gap-2">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <span className="h-3 w-3 rounded-full bg-rose-500/80 inline-block"></span>
            <span className="h-3 w-3 rounded-full bg-amber-500/80 inline-block"></span>
            <span className="h-3 w-3 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-300">
            <FileCode className="h-4 w-4 text-indigo-400" />
            <span>{title}</span>
          </div>
        </div>

        {/* Toolbar Controls */}
        <div className="flex items-center gap-2">
          {/* Language Selector */}
          <div className="relative">
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="appearance-none rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 pr-8 text-xs font-semibold text-slate-200 hover:border-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.id} value={lang.id}>
                  {lang.name}
                </option>
              ))}
            </select>
            <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
          </div>

          {/* Load Sample Dropdown */}
          {!readOnly && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setSampleMenuOpen(!sampleMenuOpen)}
                className="flex items-center gap-1.5 rounded-lg border border-indigo-500/30 bg-indigo-950/40 px-2.5 py-1.5 text-xs font-medium text-indigo-300 hover:bg-indigo-900/50 transition-colors"
                title="Load built-in demonstration code snippets"
              >
                <Sparkles className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Load Sample</span>
                <ChevronDown className="h-3 w-3" />
              </button>

              {sampleMenuOpen && (
                <>
                  <div 
                    className="fixed inset-0 z-30" 
                    onClick={() => setSampleMenuOpen(false)} 
                  />
                  <div className="absolute right-0 top-full mt-1.5 z-40 w-56 rounded-lg border border-slate-700 bg-slate-900 p-1 shadow-2xl">
                    <div className="px-2 py-1 text-[10px] font-semibold uppercase text-slate-400">
                      Select Demo Snippet
                    </div>
                    {LANGUAGES.map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => handleLoadSample(l.id)}
                        className="w-full text-left flex items-center justify-between rounded px-2.5 py-1.5 text-xs text-slate-300 hover:bg-indigo-600 hover:text-white transition-colors"
                      >
                        <span>{SAMPLES[l.id]?.title || l.name}</span>
                        <span className="text-[10px] opacity-70">{l.ext}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Copy Button */}
          <button
            type="button"
            onClick={handleCopy}
            disabled={!code}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-300 hover:bg-slate-700 disabled:opacity-40 transition-colors"
            title="Copy code to clipboard"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5 text-slate-400" />
                <span className="hidden sm:inline">Copy</span>
              </>
            )}
          </button>

          {/* Clear Button */}
          {!readOnly && (
            <button
              type="button"
              onClick={handleClear}
              disabled={!code}
              className="flex items-center gap-1 rounded-lg border border-slate-750 bg-slate-800/80 px-2.5 py-1.5 text-xs text-slate-400 hover:text-rose-400 hover:bg-rose-950/30 disabled:opacity-40 transition-colors"
              title="Clear editor"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Editor Body with Line Numbers */}
      <div className="relative flex flex-1 overflow-hidden" style={{ minHeight }}>
        {/* Line Numbers Gutter */}
        <div 
          className="select-none border-r border-slate-800 bg-[#090e18] px-3 py-3 text-right font-mono text-xs text-slate-400"
          style={{ width: `${Math.max(3.2, String(lineCount).length * 0.8 + 1.6)}rem` }}
        >
          {Array.from({ length: lineCount }).map((_, i) => (
            <div key={i} className="leading-6">
              {i + 1}
            </div>
          ))}
        </div>

        {/* Text Area Code Input */}
        <textarea
          ref={textareaRef}
          value={code}
          onChange={(e) => setCode(e.target.value)}
          onKeyDown={handleKeyDown}
          readOnly={readOnly}
          spellCheck="false"
          placeholder={`// Paste or write your ${language.toUpperCase()} code here...\n// Or click "Load Sample" above to inspect demonstration code.`}
          className="flex-1 resize-none bg-transparent p-3 font-mono text-xs sm:text-sm leading-6 text-slate-100 placeholder:text-slate-400 focus:outline-none font-code overflow-y-auto"
        />
      </div>

      {/* Editor Footer Status Bar */}
      <div className="flex items-center justify-between border-t border-slate-800/80 bg-slate-900/60 px-4 py-1.5 text-[11px] text-slate-400 font-mono">
        <div className="flex items-center gap-4">
          <span>Lines: <strong className="text-slate-300">{lineCount}</strong></span>
          <span>Chars: <strong className="text-slate-300">{code ? code.length : 0}</strong></span>
        </div>
        <div className="flex items-center gap-3">
          <span className="capitalize">{language} Mode</span>
          <span>UTF-8</span>
          <span>Tab: 2 spaces</span>
        </div>
      </div>
    </div>
  );
}
