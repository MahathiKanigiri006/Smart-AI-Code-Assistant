import React from 'react';
import { NavLink } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Code2, 
  BookOpen, 
  Bug, 
  Sparkles, 
  CheckCircle2, 
  Gauge, 
  MessageSquareCode, 
  History, 
  Bookmark,
  Settings,
  HelpCircle,
  ExternalLink,
  ChevronRight,
  ShieldCheck
} from 'lucide-react';

const NAV_ITEMS = [
  { name: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { name: 'Code Workspace', path: '/workspace', icon: Code2, highlight: true },
  { name: 'Explain Code', path: '/explain', icon: BookOpen },
  { name: 'Debug Code', path: '/debug', icon: Bug },
  { name: 'Improve Code', path: '/improve', icon: Sparkles },
  { name: 'Generate Tests', path: '/tests', icon: CheckCircle2 },
  { name: 'Complexity', path: '/complexity', icon: Gauge },
  { name: 'Coding Chat', path: '/chat', icon: MessageSquareCode },
  { name: 'History', path: '/history', icon: History },
  { name: 'Saved Code', path: '/saved-code', icon: Bookmark },
  { name: 'Settings', path: '/settings', icon: Settings },
];

function Sidebar({ isOpen, isCollapsed, onClose, onToggleCollapse }) {
  return (
    <>
      {/* Mobile backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar container */}
      <aside 
        className={`fixed top-16 bottom-0 left-0 z-40 w-64 shrink-0 ${isCollapsed ? 'md:w-20' : 'md:w-64'} overflow-hidden border-r border-slate-800 bg-[#090f1d] flex flex-col justify-between transition-[width,transform] duration-200 ease-in-out md:sticky md:top-16 md:bottom-auto md:h-[calc(100vh-4rem)] md:translate-x-0 ${
          isOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Navigation list */}
        <div className="flex-1 overflow-x-hidden overflow-y-auto px-3 py-4 space-y-1">
          <div className={`flex items-center pb-2 ${isCollapsed ? 'justify-center px-0' : 'justify-between px-3'}`}>
            <span className={`text-[11px] font-semibold uppercase tracking-wider text-slate-400 ${isCollapsed ? 'md:hidden' : ''}`}>
            Developer Tools
            </span>
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              aria-expanded={!isCollapsed}
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="hidden h-8 w-8 shrink-0 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-800 hover:text-white md:inline-flex"
            >
              <ChevronRight className={`h-4 w-4 transition-transform duration-200 ${isCollapsed ? '' : 'rotate-180'}`} />
            </button>
          </div>

          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                aria-label={item.name}
                title={isCollapsed ? item.name : undefined}
                className={({ isActive }) => `
                  group flex items-center justify-between rounded-lg px-3 py-2.5 text-xs font-medium transition-all
                  ${isActive 
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30' 
                    : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
                  }
                  ${item.highlight && !isActive ? 'border border-indigo-500/20 bg-indigo-950/20 text-indigo-300' : ''}
                  ${isCollapsed ? 'md:justify-center md:px-0' : ''}
                `}
              >
                <div className={`flex min-w-0 items-center gap-3 ${isCollapsed ? 'md:justify-center md:gap-0' : ''}`}>
                  <Icon className={`h-4 w-4 transition-transform group-hover:scale-110`} />
                  <span className={isCollapsed ? 'md:hidden' : ''}>{item.name}</span>
                </div>
                {item.highlight && !isCollapsed && (
                  <span className="rounded-full bg-indigo-500/20 px-1.5 py-0.5 text-[9px] font-semibold text-indigo-300 border border-indigo-500/30">
                    Core
                  </span>
                )}
              </NavLink>
            );
          })}
        </div>

        {/* Bottom card: College Project & Sandbox Notice */}
        <div className={`p-3 border-t border-slate-800/80 bg-slate-950/40 ${isCollapsed ? 'md:hidden' : ''}`}>
          <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <ShieldCheck className="h-4 w-4 text-emerald-400" />
              <span className="text-[11px] font-semibold text-slate-200">Safe Static Analysis</span>
            </div>
            <p className="text-[10px] text-slate-400 leading-relaxed">
              Arbitrary user code is never executed on server. Analyzed securely via AST heuristics and LLM reasoning.
            </p>
            <div className="mt-2.5 flex items-center justify-between pt-2 border-t border-slate-800/60 text-[10px] text-slate-400">
              <span>Stack: Spring Boot + React</span>
              <span className="text-indigo-400">v1.0.0</span>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}

export default React.memo(Sidebar);
