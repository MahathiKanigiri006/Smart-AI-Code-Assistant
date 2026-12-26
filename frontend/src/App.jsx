import React, { useCallback, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import LandingPage from './pages/LandingPage';
import AuthPage from './pages/AuthPage';
import DashboardPage from './pages/DashboardPage';
import WorkspacePage from './pages/WorkspacePage';
import ExplainPage from './pages/ExplainPage';
import DebugPage from './pages/DebugPage';
import ImprovePage from './pages/ImprovePage';
import TestsPage from './pages/TestsPage';
import ComplexityPage from './pages/ComplexityPage';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';
import SavedCodePage from './pages/SavedCodePage';
import SettingsPage from './pages/SettingsPage';

function ProtectedRoute({ children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  if (loading) {
    return <div className="mx-auto max-w-xl p-12 text-center text-sm text-slate-400">Checking your session…</div>;
  }
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;
  return children;
}

function PrivatePage({ children }) {
  return <ProtectedRoute>{children}</ProtectedRoute>;
}

const ApplicationRoutes = React.memo(function ApplicationRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<AuthPage mode="login" />} />
      <Route path="/register" element={<AuthPage mode="register" />} />
      <Route path="/dashboard" element={<PrivatePage><DashboardPage /></PrivatePage>} />
      <Route path="/workspace" element={<PrivatePage><WorkspacePage /></PrivatePage>} />
      <Route path="/explain" element={<PrivatePage><ExplainPage /></PrivatePage>} />
      <Route path="/debug" element={<PrivatePage><DebugPage /></PrivatePage>} />
      <Route path="/improve" element={<PrivatePage><ImprovePage /></PrivatePage>} />
      <Route path="/tests" element={<PrivatePage><TestsPage /></PrivatePage>} />
      <Route path="/complexity" element={<PrivatePage><ComplexityPage /></PrivatePage>} />
      <Route path="/chat" element={<PrivatePage><ChatPage /></PrivatePage>} />
      <Route path="/history" element={<PrivatePage><HistoryPage /></PrivatePage>} />
      <Route path="/saved-code" element={<PrivatePage><SavedCodePage /></PrivatePage>} />
      <Route path="/settings" element={<PrivatePage><SettingsPage /></PrivatePage>} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
});

function ApplicationShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const location = useLocation();
  const { error } = useAuth();
  const isPublicPage = ['/', '/login', '/register'].includes(location.pathname);
  const toggleSidebar = useCallback(() => setSidebarOpen((open) => !open), []);
  const closeSidebar = useCallback(() => setSidebarOpen(false), []);
  const toggleSidebarCollapsed = useCallback(
    () => setSidebarCollapsed((collapsed) => !collapsed),
    []
  );

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 flex flex-col font-sans">
      <Navbar onToggleSidebar={toggleSidebar} />
      <div className="flex min-h-0 flex-1">
        {!isPublicPage && (
          <Sidebar
            isOpen={sidebarOpen}
            isCollapsed={sidebarCollapsed}
            onClose={closeSidebar}
            onToggleCollapse={toggleSidebarCollapsed}
          />
        )}

        <main className={isPublicPage
          ? 'min-w-0 flex-1'
          : 'min-w-0 flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full'}>
          {error && !isPublicPage && (
            <div role="alert" className="mb-4 rounded-lg border border-amber-500/30 bg-amber-950/20 p-3 text-xs text-amber-200">
              Session status could not be verified: {error}
            </div>
          )}
          <ApplicationRoutes />
        </main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ApplicationShell />
    </AuthProvider>
  );
}
