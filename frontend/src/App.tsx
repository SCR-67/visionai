import React, { useState, useEffect } from 'react';
import { Sidebar } from './components/Sidebar';
import { Navbar } from './components/Navbar';
import { ToastContainer } from './components/Toast';
import { NotificationProvider } from './context/NotificationContext';
import { Home } from './pages/Home';
import { Analyze } from './pages/Analyze';
import { Recognition } from './pages/Recognition';
import { RegisterFace } from './pages/RegisterFace';
import { Dashboard } from './pages/Dashboard';
import { History } from './pages/History';
import { ModelInfo } from './pages/ModelInfo';
import { Settings } from './pages/Settings';
import { api } from './services/api';

const AppContent: React.FC = () => {
  const [currentRoute, setCurrentRoute] = useState<string>('home');
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [isDemoMode, setIsDemoMode] = useState<boolean>(true);
  const [backendOnline, setBackendOnline] = useState<boolean>(true);

  // Sync route with URL hash on load & hashchange
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#/', '').replace('#', '');
      if (['home', 'dashboard', 'analyze', 'recognition', 'register', 'history', 'model', 'settings'].includes(hash)) {
        setCurrentRoute(hash);
      } else {
        setCurrentRoute('home');
      }
    };

    handleHashChange();
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  const navigate = (route: string) => {
    window.location.hash = `#/${route}`;
    setCurrentRoute(route);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Poll model info and health
  useEffect(() => {
    const checkSystem = async () => {
      try {
        const info = await api.getModelInfo();
        setIsDemoMode(info.is_demo_mode);
        setBackendOnline(true);
      } catch {
        setBackendOnline(false);
      }
    };

    checkSystem();
    const interval = setInterval(checkSystem, 15000);
    return () => clearInterval(interval);
  }, []);

  const renderCurrentPage = () => {
    switch (currentRoute) {
      case 'home':
        return <Home navigate={navigate} isDemoMode={isDemoMode} />;
      case 'analyze':
        return <Analyze />;
      case 'recognition':
        return <Recognition navigate={navigate} />;
      case 'register':
        return <RegisterFace />;
      case 'dashboard':
        return <Dashboard />;
      case 'history':
        return <History />;
      case 'model':
        return <ModelInfo />;
      case 'settings':
        return <Settings />;
      default:
        return <Home navigate={navigate} isDemoMode={isDemoMode} />;
    }
  };

  return (
    <div className="min-h-screen bg-[#070B14] text-slate-100 flex flex-col lg:flex-row">
      {/* Sidebar */}
      <Sidebar
        currentRoute={currentRoute}
        navigate={navigate}
        mobileOpen={mobileOpen}
        setMobileOpen={setMobileOpen}
        isDemoMode={isDemoMode}
      />

      {/* Main Content Area */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        <Navbar
          currentRoute={currentRoute}
          setMobileOpen={setMobileOpen}
          navigate={navigate}
          isDemoMode={isDemoMode}
          backendOnline={backendOnline}
        />

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {renderCurrentPage()}
        </main>
      </div>

      {/* Global Toast Container */}
      <ToastContainer />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <NotificationProvider>
      <AppContent />
    </NotificationProvider>
  );
};

export default App;
