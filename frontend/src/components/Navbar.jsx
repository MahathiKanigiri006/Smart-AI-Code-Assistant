import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { 
  Code2, 
  Sparkles, 
  Wifi, 
  WifiOff, 
  ShieldAlert, 
  Terminal, 
  User, 
  Menu, 
  X, 
  Github,
  Zap
} from 'lucide-react';
import { checkBackendHealth } from '../services/api';

export default function Navbar({ onOpenAuth, onToggleSidebar }) {
  const location = useLocation();
  const [health, setHealth] = useState({ online: false, mode: 'Checking...', aiConfigured: false });

  useEffect(() => {
    let mounted = true;
    const fetchHealth = async () => {
      const res = await checkBackendHealth();
      if (mounted) setHealth(res);
    };

    fetchHealth();
    const interval = setInterval(fetchHealth, 15000);
    return () => {
      mounted = false;
      clearInterval(interval);
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800 bg-[#080d1a]/90 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Left: Mobile hamburger & Logo */}
        <div className="flex items-center gap-3">
          <button 
            type="button"
            onClick={onToggleSidebar}
            className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-white md:hidden"
            aria-label="Toggle navigation menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
              <Code2 className="h-5 w-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold tracking-tight text-white text-base sm:text-lg">
                  Smart AI <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">Code Assistant</span>
                </span>
                <span className="hidden sm:inline-flex rounded-full bg-indigo-500/10 px-2 py-0.5 text-[10px] font-medium text-indigo-400 border border-indigo-500/20">
                  v1.0
                </span>
              </div>
            </div>
          </Link>
        </div>

        {/* Center / Right: Status indicator and Action buttons */}
        <div className="flex items-center gap-2 sm:gap-4">
          
          {/* AI / Backend Connection Badge */}
          <div 
            className="flex items-center gap-2 rounded-full px-3 py-1 text-xs border transition-colors bg-slate-900/80"
            title={health.online ? (health.aiConfigured ? `Connected to ${health.aiModel}` : 'Spring Boot active in Demo Mode') : 'Backend server offline (Using client demo mode)'}
          >
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                health.online 
                  ? (health.aiConfigured ? 'bg-emerald-400' : 'bg-amber-400') 
                  : 'bg-rose-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${
                health.online 
                  ? (health.aiConfigured ? 'bg-emerald-500' : 'bg-amber-500') 
                  : 'bg-rose-500'
              }`}></span>
            </span>
            <span className="font-medium text-slate-300 hidden md:inline">
              {health.online ? (health.aiConfigured ? 'AI Live' : 'Demo Mode') : 'Demo Mode'}
            </span>
            <span className="text-[10px] text-slate-400 hidden xl:inline">
              {health.online ? (health.aiConfigured ? health.aiModel : 'Deterministic') : 'Offline Fallback'}
            </span>
          </div>

          {/* Quick Launch Workspace Link */}
          {location.pathname !== '/workspace' && (
            <Link 
              to="/workspace"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-sm hover:from-indigo-500 hover:to-purple-500 transition-all"
            >
              <Zap className="h-3.5 w-3.5" />
              <span>Workspace</span>
            </Link>
          )}

          {/* Auth Button */}
          <button
            type="button"
            onClick={onOpenAuth}
            className="flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-slate-800 hover:text-white transition-colors"
          >
            <User className="h-3.5 w-3.5 text-indigo-400" />
            <span className="hidden sm:inline">Developer</span>
          </button>

        </div>
      </div>
    </header>
  );
}
