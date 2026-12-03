import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { ToastOverlay } from '../components/common/ToastOverlay';
import { DemoRoleBar } from '../components/layout/DemoRoleBar';
import { AppRoutes } from './router';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <DemoRoleBar />
        <div className="flex-1">
          <AppRoutes />
        </div>
        <ToastOverlay />
      </div>
    </BrowserRouter>
  );
};

export default App;
