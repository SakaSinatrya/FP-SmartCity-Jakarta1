import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  BarChart3,
  FileSpreadsheet,
  Lock,
  Radio,
  Server,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

interface DashboardLayoutProps {
  portalType: 'dashboard' | 'admin';
  children: React.ReactNode;
}

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({ portalType, children }) => {
  const navigate = useNavigate();
  const gateway = useSmartWasteStore((s) => s.d3.gateway);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const unackAlerts = useSmartWasteStore(
    (s) => s.d1.alerts.filter((a) => !a.acknowledged).length
  );
  const accounts = useSmartWasteStore((s) => s.d3.rbac_accounts);

  const activeAccount =
    portalType === 'admin'
      ? accounts.find((a) => a.role === 'admin')
      : accounts.find((a) => a.role === 'pimpinan');

  return (
    <div className="min-h-screen flex bg-[#F8FAFC] text-slate-900">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-[#E2E8F0] shrink-0 hidden lg:flex flex-col justify-between">
        <div>
          {/* Brand Header */}
          <div className="p-5 border-b border-slate-200">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#0F766E] to-[#1E3A8A] flex items-center justify-center text-white shadow-sm">
                <Radio className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-slate-900">
                    SIPILAH
                  </span>
                  <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-teal-50 text-teal-800 border border-teal-200">
                    JAKPUS
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 font-medium">
                  Smart Waste LoRaWAN TPS
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="p-3.5 space-y-6">
            {portalType === 'dashboard' ? (
              <div>
                <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Portal Pimpinan (E4)
                </p>
                <nav className="space-y-1">
                  <NavLink
                    to="/dashboard"
                    end
                    className={({ isActive }) =>
                      `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-teal-50 text-[#0F766E] border border-teal-200/80'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    <span className="flex items-center gap-2.5">
                      <BarChart3 className="w-4 h-4" />
                      <span>Pemantauan Utama</span>
                    </span>
                    {unackAlerts > 0 && (
                      <span className="px-1.5 py-0.5 text-[11px] font-bold rounded-full bg-red-100 text-red-700 tabular-nums">
                        {unackAlerts}
                      </span>
                    )}
                  </NavLink>

                  <NavLink
                    to="/dashboard/rekap-format6"
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-teal-50 text-[#0F766E] border border-teal-200/80'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>Rekap Wilayah & Format 6</span>
                  </NavLink>
                </nav>
              </div>
            ) : (
              <div>
                <p className="px-3 mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Administrasi Sistem (E6)
                </p>
                <nav className="space-y-1">
                  <NavLink
                    to="/admin"
                    className={({ isActive }) =>
                      `flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
                        isActive
                          ? 'bg-blue-50 text-[#1E3A8A] border border-blue-200/80'
                          : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                      }`
                    }
                  >
                    <Sliders className="w-4 h-4" />
                    <span>IoT Simulator & Master D3</span>
                  </NavLink>
                </nav>
              </div>
            )}

            {/* System Architecture & Security Compliance Box */}
            <div className="mx-1 p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-700 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-teal-700" /> Kesehatan Jaringan
                </span>
                <span
                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${
                    offlineMode
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {offlineMode ? 'BUFFERING' : 'ONLINE'}
                </span>
              </div>

              <div className="text-[11px] text-slate-600 space-y-1">
                <p className="flex items-center justify-between">
                  <span>Gateway:</span>
                  <strong className="font-semibold text-slate-800">RAK7289V2</strong>
                </p>
                <p className="flex items-center justify-between">
                  <span>Frekuensi:</span>
                  <strong className="font-semibold text-slate-800">AS923 (920MHz)</strong>
                </p>
                <p className="flex items-center justify-between">
                  <span>Uptime 30 Hari:</span>
                  <strong className="font-semibold text-emerald-700 tabular-nums">
                    {gateway.uptime_30d_pct}%
                  </strong>
                </p>
              </div>

              <div className="pt-2 border-t border-slate-200 space-y-1 text-[10px] text-slate-500">
                <p className="flex items-center gap-1 font-medium text-slate-700">
                  <Server className="w-3 h-3 text-teal-700 shrink-0" />
                  <span>Server: Jakarta (ID-JKT-DC1)</span>
                </p>
                <p className="flex items-center gap-1">
                  <Lock className="w-3 h-3 text-teal-700 shrink-0" />
                  <span>UU PDP: D1 Anonim ≠ D2 Pribadi</span>
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Profile Footer */}
        <div className="p-4 border-t border-slate-200 bg-slate-50/70">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-full bg-[#0F766E] text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              {activeAccount?.name.slice(0, 2).toUpperCase() || 'JP'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-slate-900 truncate">{activeAccount?.name}</p>
              <p className="text-[11px] text-slate-500 truncate">{activeAccount?.title}</p>
              <div className="mt-1.5 flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" /> MFA Aktif
                </span>
                <button
                  onClick={() => navigate('/login')}
                  className="text-[10px] font-semibold text-teal-700 hover:underline"
                >
                  Ganti Akun
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile sub-navigation when viewed on small screens */}
        {portalType === 'dashboard' && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                  isActive ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                }`
              }
            >
              6.1 Pemantauan Utama
            </NavLink>
            <NavLink
              to="/dashboard/rekap-format6"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                  isActive ? 'bg-teal-700 text-white' : 'bg-slate-100 text-slate-700'
                }`
              }
            >
              6.2 Rekap & Ekspor Format 6
            </NavLink>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 xl:p-7 max-w-[1520px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
