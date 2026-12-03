import React, { useEffect } from 'react';
import { BrowserRouter, useLocation } from 'react-router-dom';
import { ToastOverlay } from '../components/common/ToastOverlay';
import { DemoRoleBar } from '../components/layout/DemoRoleBar';
import { useSmartWasteStore } from '../store/useSmartWasteStore';
import { AppRoutes } from './router';

const AppShell: React.FC = () => {
  const location = useLocation();
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);
  const toggleCleanMode = useSmartWasteStore((s) => s.toggleCleanScreenshotMode);

  const hasCleanParam = new URLSearchParams(location.search).get('clean') === '1';
  const isPwaRoute =
    location.pathname.startsWith('/petugas') || location.pathname.startsWith('/warga');

  // Automatically enable Clean Mode when ?clean=1 is present in URL
  useEffect(() => {
    if (hasCleanParam && !cleanMode) {
      toggleCleanMode();
    }
  }, [hasCleanParam, cleanMode, toggleCleanMode]);

  return (
    <div
      className={
        isPwaRoute
          ? 'h-full max-h-[100dvh] w-full flex flex-col overflow-hidden bg-[#F8FAFC]'
          : 'min-h-screen flex flex-col bg-[#F8FAFC]'
      }
    >
      <DemoRoleBar />
      <div className={isPwaRoute ? 'flex-1 min-h-0 flex flex-col overflow-hidden' : 'flex-1'}>
        <AppRoutes />
      </div>
      <ToastOverlay />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <AppShell />
    </BrowserRouter>
  );
};

export default App;
