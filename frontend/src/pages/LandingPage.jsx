import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { 
  Code2, 
  Sparkles, 
  Bug, 
  CheckCircle2, 
  BookOpen, 
  Gauge, 
  MessageSquareCode, 
  ArrowRight, 
  ShieldCheck, 
  Cpu, 
  Zap, 
  Database, 
  Layers, 
  Terminal, 
  Github, 
  Check, 
  ExternalLink 
} from 'lucide-react';
import { SAMPLES } from '../utils/samples';

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState('java');
  const sample = SAMPLES[activeTab] || SAMPLES.java;

  return (
    <div className="relative min-h-screen bg-[#070b14] text-slate-100 overflow-hidden">
      
      {/* Decorative gradient glow background */}
      <div className="pointer-events-none absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[1000px] bg-gradient-to-b from-indigo-600/20 via-purple-600/10 to-transparent blur-[120px]" />
      <div className="pointer-events-none absolute top-[600px] -left-40 h-[400px] w-[600px] bg-blue-600/10 blur-[100px]" />
      <div className="pointer-events-none absolute top-[900px] -right-40 h-[400px] w-[600px] bg-violet-600/10 blur-[100px]" />

      {/* Hero Section */}
      <section className="relative pt-12 pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto text-center">
        
        {/* Badge */}
        <div className="inline-flex items-center gap-2 rounded-full border border-indigo-500/30 bg-indigo-950/40 px-3.5 py-1.5 text-xs font-medium text-indigo-300 shadow-inner mb-8">
          <Sparkles className="h-3.5 w-3.5 text-indigo-400" />
          <span>Software Engineering College Final Project • 2026 Edition</span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight text-white max-w-4xl mx-auto leading-tight sm:leading-tight">
          Next-Generation AI Developer &{' '}
          <span className="bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
            Code Intelligence
          </span>{' '}
          Platform
        </h1>

        {/* Subtitle */}
        <p className="mt-6 text-base sm:text-lg text-slate-300 max-w-2xl mx-auto leading-relaxed">
          Demystify complex code, identify subtle concurrency & memory bugs, generate robust unit test suites, and review algorithmic complexity in real-time.
        </p>

        {/* CTAs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
          <Link
            to="/workspace"
            className="flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-indigo-500/25 hover:shadow-indigo-500/40 hover:scale-[1.02] transition-all"
          >
            <span>Launch Code Workspace</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/dashboard"
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/80 px-6 py-3.5 text-sm font-semibold text-slate-200 hover:bg-slate-800 hover:text-white transition-all"
          >
            <span>Explore Dashboard</span>
          </Link>
        </div>

        {/* Interactive Snippet Preview Card */}
        <div className="mt-16 text-left max-w-5xl mx-auto rounded-2xl border border-slate-800 bg-[#0c1220]/90 shadow-2xl overflow-hidden backdrop-blur-xl">
          {/* Header */}
          <div className="flex flex-wrap items-center justify-between border-b border-slate-800/80 bg-slate-900/80 px-5 py-3 gap-2">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="h-3 w-3 rounded-full bg-rose-500/80"></span>
                <span className="h-3 w-3 rounded-full bg-amber-500/80"></span>
                <span className="h-3 w-3 rounded-full bg-emerald-500/80"></span>
              </div>
              <span className="font-mono text-xs text-slate-300">
                Interactive Assistant Preview ({sample.title})
              </span>
            </div>

            {/* Language switches */}
            <div className="flex items-center gap-1">
              {['java', 'python', 'javascript', 'c'].map((lang) => (
                <button
                  key={lang}
                  onClick={() => setActiveTab(lang)}
                  className={`rounded-md px-2.5 py-1 text-xs font-mono uppercase transition-colors ${
                    activeTab === lang 
                      ? 'bg-indigo-600 text-white font-semibold' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800'
                  }`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          {/* Dual Panel Preview: Code + AI Insight */}
          <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-800">
            {/* Code pane */}
            <div className="p-4 bg-[#090e18]">
              <div className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                <span>Input Source Code</span>
                <span className="text-indigo-400">Read-only sample</span>
              </div>
              <pre className="font-mono text-xs leading-5 text-slate-300 overflow-x-auto p-2 bg-black/40 rounded border border-slate-800/60 max-h-72 font-code">
                {sample.code}
              </pre>
            </div>

            {/* Instant AI Findings pane */}
            <div className="p-4 bg-[#0d1324] space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-indigo-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5" />
                  Illustrative Sample Analysis
                </span>
                <span className="rounded bg-emerald-500/10 px-2 py-0.5 text-[10px] font-mono text-emerald-400 border border-emerald-500/20">
                  Ready to run
                </span>
              </div>

              <div className="rounded-lg bg-slate-900/80 p-3 border border-slate-800 text-xs">
                <div className="text-slate-200 font-semibold mb-1">
                  Sample finding:
                </div>
                <p className="text-slate-400 text-xs leading-relaxed">
                  {sample.analyses.debug.issues[0]?.title || sample.analyses.explain.summary}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Time Complexity</span>
                  <span className="font-mono text-cyan-300 font-semibold text-xs">
                    {sample.analyses.complexity.timeComplexity.split(' ')[0]}
                  </span>
                </div>
                <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800">
                  <span className="text-[10px] text-slate-400 block">Unit Test Engine</span>
                  <span className="font-mono text-purple-300 font-semibold text-xs">
                    {sample.analyses.tests.framework}
                  </span>
                </div>
              </div>

              <Link
                to="/workspace"
                className="block text-center rounded-lg bg-indigo-600/30 border border-indigo-500/40 py-2 text-xs font-semibold text-indigo-200 hover:bg-indigo-600/50 transition-colors"
              >
                Open Full Analysis in Workspace →
              </Link>
            </div>
          </div>
        </div>

      </section>

      {/* Value Proposition Grid */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Comprehensive Developer Productivity Suite
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Engineered with a real decoupled architecture: React frontend communicating through a Java Spring Boot REST API with modular AI providers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Feature 1 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <BookOpen className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Explain Code</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Step-by-step logic unraveling, functional explanations, variable lifecycle tracing, and anticipated boundary edge cases.
            </p>
          </div>

          {/* Feature 2 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Bug className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Debug & Fix</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Find subtle concurrency traps, memory leaks, buffer overflows, and null pointers with categorized severity and corrected drop-in code.
            </p>
          </div>

          {/* Feature 3 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Sparkles className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Code Improvement</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Refactor for idiomatic cleanliness, maintainability, type safety, and algorithmic efficiency while preserving intended semantics.
            </p>
          </div>

          {/* Feature 4 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <CheckCircle2 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Unit Test Generation</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Generate test cases for JUnit 5, pytest, and Jest covering happy path assertions, negative test fixtures, and unexpected exceptions.
            </p>
          </div>

          {/* Feature 5 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <Gauge className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Complexity Profiler</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Formal asymptotic Big-O time and space complexity evaluations with mathematical justification and performance notes.
            </p>
          </div>

          {/* Feature 6 */}
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6 hover:border-indigo-500/40 transition-all group">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
              <MessageSquareCode className="h-5 w-5" />
            </div>
            <h3 className="text-base font-semibold text-white">Conversational Assistant</h3>
            <p className="mt-2 text-xs text-slate-400 leading-relaxed">
              Interactive chat assistant that provides contextual software engineering guidance, syntax explanations, and architectural advice.
            </p>
          </div>
        </div>
      </section>

      {/* How it Works / Architecture */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-800/80">
        <div className="text-center max-w-2xl mx-auto mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Architected for Reliability & Safety
          </h2>
          <p className="mt-3 text-sm text-slate-400">
            Three distinct architectural tiers ensure secrets never touch the browser and server execution remains secure.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-left">
          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6">
            <div className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">Step 01</div>
            <h4 className="text-base font-semibold text-white mb-2">React Client</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Client workspace captures source code, programming language, and analysis task.               Includes a private server-backed workspace and account-specific saved history.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6">
            <div className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">Step 02</div>
            <h4 className="text-base font-semibold text-white mb-2">Spring Boot REST API</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Java backend validates payload size, applies CORS restrictions, and delegates requests to the configured AI service adapter.
            </p>
          </div>

          <div className="rounded-2xl border border-slate-800 bg-[#0d1322] p-6">
            <div className="text-indigo-400 text-xs font-bold uppercase tracking-wider mb-2">Step 03</div>
            <h4 className="text-base font-semibold text-white mb-2">Configurable AI Adapter</h4>
            <p className="text-xs text-slate-400 leading-relaxed">
              Securely invokes the selected AI provider using server-side credentials. When credentials are unconfigured, requests return an explicit availability error.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-800 bg-[#050810] py-8 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Code2 className="h-4 w-4 text-indigo-400" />
            <span className="font-semibold text-slate-300">Smart AI Code Assistant</span>
            <span>• College Project 2026</span>
          </div>
          <div>
            Built with React, Vite, Tailwind CSS, Java Spring Boot, PostgreSQL & Groq/Gemini APIs.
          </div>
        </div>
      </footer>

    </div>
  );
}
