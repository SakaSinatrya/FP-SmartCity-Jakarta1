import React, { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Camera,
  Eye,
  KeyRound,
  LayoutDashboard,
  Radio,
  RotateCcw,
  ShieldAlert,
  Truck,
  Users,
  WifiOff,
} from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { UserRole } from '../../types/smartWaste';

export const DemoRoleBar: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const currentRole = useSmartWasteStore((s) => s.currentRole);
  const switchRole = useSmartWasteStore((s) => s.switchRole);
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);
  const toggleCleanMode = useSmartWasteStore((s) => s.toggleCleanScreenshotMode);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const localBufferCount = useSmartWasteStore((s) => s.localBuffer.length);
  const resetSeedData = useSmartWasteStore((s) => s.resetSeedData);

  // Keyboard shortcut Alt+S to toggle Clean Screenshot Mode
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.altKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        toggleCleanMode();
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [toggleCleanMode]);

  if (cleanMode) {
    return (
      <button
        onClick={toggleCleanMode}
        title="Keluar dari Clean Screenshot Mode (Alt+S)"
        className="fixed bottom-2 left-2 z-50 opacity-15 hover:opacity-100 transition-opacity bg-slate-900 text-white text-[11px] font-medium px-2.5 py-1 rounded-full flex items-center gap-1.5 shadow"
      >
        <Eye className="w-3.5 h-3.5" /> Tampilkan Demo Bar (Alt+S)
      </button>
    );
  }

  const portals: {
    role: UserRole;
    label: string;
    babRef: string;
    path: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    {
      role: 'pimpinan',
      label: 'Dashboard Pimpinan (E4)',
      babRef: '6.1–6.2',
      path: '/dashboard',
      icon: LayoutDashboard,
    },
    {
      role: 'petugas',
      label: 'PWA Petugas (E2)',
      babRef: '6.3–6.4',
      path: '/petugas',
      icon: Truck,
    },
    {
      role: 'warga',
      label: 'PWA Warga/RW (E3)',
      babRef: '6.5–6.6',
      path: '/warga',
      icon: Users,
    },
    {
      role: 'admin',
      label: 'Admin & IoT Sim (E6)',
      babRef: '6.7',
      path: '/admin',
      icon: ShieldAlert,
    },
  ];

  const handlePortalJump = (role: UserRole, path: string) => {
    switchRole(role);
    navigate(path);
  };

  return (
    <div className="bg-slate-900 text-slate-100 border-b border-slate-800 px-3 lg:px-5 py-2 text-xs z-40 sticky top-0">
      <div className="max-w-[1600px] mx-auto flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1.5 font-bold text-teal-400 tracking-wide uppercase text-[11px] mr-1">
            <Radio className="w-3.5 h-3.5" /> Demo Multi-Portal:
          </span>

          {portals.map((p) => {
            const Icon = p.icon;
            const isActive =
              location.pathname.startsWith(p.path) ||
              (location.pathname === '/' && p.path === '/dashboard');
            return (
              <button
                key={p.role}
                onClick={() => handlePortalJump(p.role, p.path)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md font-medium transition-colors ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-sm'
                    : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{p.label}</span>
                <span className="text-[10px] opacity-75 font-normal hidden xl:inline">
                  [{p.babRef}]
                </span>
              </button>
            );
          })}

          <button
            onClick={() => navigate('/login')}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md font-medium transition-colors ${
              location.pathname === '/login'
                ? 'bg-blue-700 text-white'
                : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
            }`}
          >
            <KeyRound className="w-3.5 h-3.5" />
            <span>Login & MFA</span>
          </button>
        </div>

        <div className="flex items-center gap-2">
          {offlineMode ? (
            <button
              onClick={() => navigate('/admin')}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/20 border border-amber-500/40 text-amber-300 font-semibold animate-pulse"
            >
              <WifiOff className="w-3.5 h-3.5" />
              <span>LoRaWAN Offline • Buffer: {localBufferCount} pkt</span>
            </button>
          ) : (
            <span className="hidden md:inline-flex items-center gap-1.5 px-2 py-1 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 font-medium">
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
              LoRaWAN AS923 Online • Peran: <strong className="uppercase">{currentRole}</strong>
            </span>
          )}

          <button
            onClick={resetSeedData}
            title="Kembalikan Seed Data Awal Jakarta Pusat"
            className="inline-flex items-center gap-1 px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Reset Data</span>
          </button>

          <button
            onClick={toggleCleanMode}
            title="Sembunyikan bilah demo untuk tangkapan layar Bab 6 Proposal (Alt+S)"
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-indigo-600 hover:bg-indigo-500 text-white font-semibold transition-colors"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Clean Screenshot</span>
          </button>
        </div>
      </div>
    </div>
  );
};
