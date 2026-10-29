import React, { useState } from 'react';
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import AuthModal from './components/AuthModal';

import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import WorkspacePage from './pages/WorkspacePage';
import ExplainPage from './pages/ExplainPage';
import DebugPage from './pages/DebugPage';
import ImprovePage from './pages/ImprovePage';
import TestsPage from './pages/TestsPage';
import ComplexityPage from './pages/ComplexityPage';
import ChatPage from './pages/ChatPage';
import HistoryPage from './pages/HistoryPage';
import SettingsPage from './pages/SettingsPage';

export default function App() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const location = useLocation();

  const isLandingPage = location.pathname === '/';

  return (
    <div className="min-h-screen bg-[#080d1a] text-slate-100 flex flex-col font-sans">
      {/* Top Navbar */}
      <Navbar 
        onOpenAuth={() => setAuthModalOpen(true)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
      />

      {isLandingPage ? (
        /* Standalone Landing Page View */
        <main className="flex-1">
          <Routes>
            <Route path="/" element={<LandingPage />} />
          </Routes>
        </main>
      ) : (
        /* Application Shell with Persistent Sidebar */
        <div className="flex flex-1">
          <Sidebar 
            isOpen={sidebarOpen} 
            onClose={() => setSidebarOpen(false)} 
          />

          <main className="flex-1 md:pl-64 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full transition-all">
            <Routes>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/workspace" element={<WorkspacePage />} />
              <Route path="/explain" element={<ExplainPage />} />
              <Route path="/debug" element={<DebugPage />} />
              <Route path="/improve" element={<ImprovePage />} />
              <Route path="/tests" element={<TestsPage />} />
              <Route path="/complexity" element={<ComplexityPage />} />
              <Route path="/chat" element={<ChatPage />} />
              <Route path="/history" element={<HistoryPage />} />
              <Route path="/settings" element={<SettingsPage />} />
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      )}

      {/* Developer Auth Interface Modal */}
      <AuthModal 
        isOpen={authModalOpen} 
        onClose={() => setAuthModalOpen(false)} 
      />
    </div>
  );
}
