import React, { useState } from 'react';
import { X, Lock, Mail, User, ShieldCheck, Info, CheckCircle2 } from 'lucide-react';

export default function AuthModal({ isOpen, onClose }) {
  const [tab, setTab] = useState('login'); // 'login' or 'register'
  const [email, setEmail] = useState('developer@university.edu');
  const [password, setPassword] = useState('DemoDev2026!');
  const [name, setName] = useState('Engineering Student');
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      onClose();
    }, 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md rounded-2xl border border-slate-800 bg-[#0c1220] p-6 shadow-2xl">
        
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white transition-colors"
        >
          <X className="h-5 w-5" />
        </button>

        {/* Header */}
        <div className="text-center mb-6">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <Lock className="h-6 w-6" />
          </div>
          <h3 className="text-lg font-bold text-white">
            {tab === 'login' ? 'Developer Sign In' : 'Create Developer Account'}
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Smart AI Code Assistant Authentication Interface
          </p>
        </div>

        {/* Honest Architecture Disclosure Notice */}
        <div className="mb-5 rounded-lg border border-indigo-500/30 bg-indigo-950/30 p-3 text-left">
          <div className="flex items-start gap-2">
            <Info className="h-4 w-4 text-indigo-400 shrink-0 mt-0.5" />
            <div className="text-[11px] text-indigo-200 space-y-1">
              <p className="font-semibold text-indigo-100">Authentication-Ready Architecture</p>
              <p className="text-slate-300 leading-relaxed">
                Currently running in <strong>Local Developer Session Mode</strong> for the initial MVP evaluation. A Spring Security JWT token architecture is designed in the backend contract.
              </p>
            </div>
          </div>
        </div>

        {/* Tab switch */}
        <div className="grid grid-cols-2 gap-2 mb-5 rounded-lg bg-slate-900/80 p-1 border border-slate-800">
          <button
            type="button"
            onClick={() => setTab('login')}
            className={`rounded-md py-1.5 text-xs font-semibold transition-all ${
              tab === 'login' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setTab('register')}
            className={`rounded-md py-1.5 text-xs font-semibold transition-all ${
              tab === 'register' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-left">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/90 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                  placeholder="Ada Lovelace"
                />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/90 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="developer@example.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-lg border border-slate-700 bg-slate-900/90 pl-9 pr-3 py-2 text-xs text-white placeholder-slate-500 focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                placeholder="••••••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            className="w-full mt-2 flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 py-2.5 text-xs font-semibold text-white shadow-lg shadow-indigo-600/30 hover:from-indigo-500 hover:to-purple-500 transition-all"
          >
            {submitted ? (
              <>
                <CheckCircle2 className="h-4 w-4 text-emerald-300" />
                <span>Session Initialized!</span>
              </>
            ) : (
              <span>{tab === 'login' ? 'Continue with Developer Session' : 'Create Account'}</span>
            )}
          </button>
        </form>

        <div className="mt-5 text-center">
          <p className="text-[11px] text-slate-400">
            For college demonstration, all analysis features remain fully accessible without sign-in barriers.
          </p>
        </div>

      </div>
    </div>
  );
}
