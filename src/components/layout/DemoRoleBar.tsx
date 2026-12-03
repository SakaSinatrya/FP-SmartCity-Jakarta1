import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Eye,
  KeyRound,
  LayoutDashboard,
  RotateCcw,
  ShieldCheck,
  Truck,
  Users,
  WifiOff,
} from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { UserRole } from '../../types';

export const DemoRoleBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const switchRole = useSmartWasteStore((s) => s.switchRole);
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);
  const toggleCleanMode = useSmartWasteStore((s) => s.toggleCleanScreenshotMode);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const localBufferCount = useSmartWasteStore((s) => s.localBuffer.length);
  const resetSeedData = useSmartWasteStore((s) => s.resetSeedData);

  const hasCleanParam = new URLSearchParams(location.search).get('clean') === '1';
  const isCleanActive = cleanMode || hasCleanParam;

  const exitCleanMode = () => {
    if (hasCleanParam) {
      const params = new URLSearchParams(location.search);
      params.delete('clean');
      const nextSearch = params.toString();
      navigate(`${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`, { replace: true });
    }
    if (cleanMode) {
      toggleCleanMode();
    }
  };

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        if (isCleanActive) {
          exitCleanMode();
        } else {
          toggleCleanMode();
        }
        return;
      }

      // Esc exits Clean Mode when no modal/drawer dialog is currently open
      if (e.key === 'Escape' && isCleanActive && !document.querySelector('[role="dialog"]')) {
        e.preventDefault();
        exitCleanMode();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  });

  if (isCleanActive) {
    return (
      <button
        type="button"
        onClick={exitCleanMode}
        title="Keluar dari Mode Bersih (Esc atau Alt+S)"
        aria-label="Keluar dari Mode Bersih"
        className="fixed top-2 right-2 z-50 opacity-0 hover:opacity-95 focus-visible:opacity-100 transition-opacity bg-slate-900/90 text-white text-[11px] font-medium px-2.5 py-1.5 rounded-full flex items-center gap-1.5 shadow-md cursor-pointer"
      >
        <Eye className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Keluar Mode Bersih (Esc)</span>
      </button>
    );
  }

  const portals: {
    role: UserRole;
    label: string;
    path: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      role: 'pimpinan',
      label: 'Dashboard Pimpinan',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      role: 'petugas',
      label: 'Aplikasi Petugas',
      path: '/petugas',
      icon: Truck,
    },
    {
      role: 'warga',
      label: 'Aplikasi Warga',
      path: '/warga/poin-rw',
      icon: Users,
    },
    {
      role: 'admin',
      label: 'Panel Admin',
      path: '/admin',
      icon: ShieldCheck,
    },
  ];

  const handlePortalJump = (role: UserRole, path: string) => {
    switchRole(role);
    navigate(path);
  };

  return (
    <div className="bg-slate-900 text-slate-200 border-b border-slate-800 px-3 lg:px-6 py-2 text-xs z-40 shrink-0">
      <div className="max-w-[1520px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-semibold text-slate-400 mr-1.5 hidden sm:inline">
            Mode Pratinjau:
          </span>

          {portals.map((p) => {
            const Icon = p.icon;
            const rootSegment = '/' + p.path.split('/')[1];
            const isActive =
              location.pathname.startsWith(rootSegment) ||
              (location.pathname === '/' && rootSegment === '/dashboard');
            return (
              <button
                key={p.role}
                type="button"
                onClick={() => handlePortalJump(p.role, p.path)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
                  isActive
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{p.label}</span>
              </button>
            );
          })}

          <button
            type="button"
            onClick={() => navigate('/login')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 ${
              location.pathname === '/login'
                ? 'bg-slate-700 text-white'
                : 'text-slate-300 hover:bg-slate-800 hover:text-white'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Masuk</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {offlineMode && (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-300 font-semibold cursor-pointer"
            >
              <WifiOff className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Offline • {localBufferCount} antrean</span>
            </button>
          )}

          <button
            type="button"
            onClick={resetSeedData}
            title="Kembalikan data simulasi awal"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-slate-300 hover:bg-slate-800 hover:text-white transition-colors cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Reset</span>
          </button>

          <button
            type="button"
            onClick={toggleCleanMode}
            title="Tampilan penuh tanpa bingkai untuk emulator / screenshot (Alt+S)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-100 font-medium transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">Mode Bersih</span>
          </button>
        </div>
      </div>
    </div>
  );
};
