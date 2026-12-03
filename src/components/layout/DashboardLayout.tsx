import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  FileSpreadsheet,
  Radio,
  ShieldCheck,
  Sliders,
} from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { InfoTooltip } from '../common/InfoTooltip';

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
      <aside className="w-64 bg-white border-r border-slate-200/80 shrink-0 hidden lg:flex flex-col justify-between">
        <div>
          {/* Brand Header */}
          <div className="px-5 py-5 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#0F766E] flex items-center justify-center text-white">
                <Radio className="w-4 h-4" aria-hidden="true" />
              </div>
              <div>
                <p className="font-bold text-sm tracking-tight text-slate-900">SIPILAH Jakpus</p>
                <p className="text-[11px] text-slate-500">Pemantauan Sampah TPS</p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="p-4 space-y-6">
            {portalType === 'dashboard' ? (
              <nav className="space-y-1" aria-label="Navigasi Dashboard">
                <NavLink
                  to="/dashboard"
                  end
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-[#0F766E] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <span className="flex items-center gap-2.5">
                    <BarChart3 className="w-4 h-4" aria-hidden="true" />
                    <span>Ringkasan TPS</span>
                  </span>
                  {unackAlerts > 0 && (
                    <span className="px-2 py-0.5 text-[11px] font-semibold rounded-full bg-red-50 text-red-700 tabular-nums">
                      {unackAlerts}
                    </span>
                  )}
                </NavLink>

                <NavLink
                  to="/dashboard/rekap-format6"
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-teal-50 text-[#0F766E] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <FileSpreadsheet className="w-4 h-4" aria-hidden="true" />
                  <span>Rekap & Ekspor</span>
                </NavLink>
              </nav>
            ) : (
              <nav className="space-y-1" aria-label="Navigasi Admin">
                <NavLink
                  to="/admin"
                  className={({ isActive }) =>
                    `flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-[#1E3A8A] font-semibold'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <Sliders className="w-4 h-4" aria-hidden="true" />
                  <span>Sistem & Perangkat</span>
                </NavLink>
              </nav>
            )}

            {/* Compact System Status */}
            <div className="px-3 py-3 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700">
                  <span
                    className={`w-2 h-2 rounded-full ${
                      offlineMode ? 'bg-amber-500' : 'bg-emerald-500'
                    }`}
                  />
                  {offlineMode ? 'Mode Buffer Lokal' : 'Jaringan Sensor Aktif'}
                </span>
                <InfoTooltip
                  label="Informasi infrastruktur server dan kepatuhan privasi"
                  title="Infrastruktur & Kepatuhan Data"
                  align="left"
                  content={
                    <>
                      <p>Gateway: {gateway.model} ({gateway.frequency_plan})</p>
                      <p>Ketersediaan 30 hari: {gateway.uptime_30d_pct}% (Target ≥99%)</p>
                      <p>Lokasi Server: {gateway.hosting_region} ({gateway.tls_version})</p>
                      <p>
                        Privasi UU PDP: Data operasional TPS (D1) dipisahkan dari data pribadi
                        warga (D2).
                      </p>
                    </>
                  }
                />
              </div>
              <p className="text-[11px] text-slate-500 tabular-nums">
                Uptime {gateway.uptime_30d_pct}% • Jakarta Pusat
              </p>
            </div>
          </div>
        </div>

        {/* Active Profile Footer */}
        <div className="p-4 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-slate-900 text-white font-semibold text-xs flex items-center justify-center shrink-0">
              {activeAccount?.name.slice(0, 2).toUpperCase() || 'JP'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-slate-900 truncate">{activeAccount?.name}</p>
              <div className="flex items-center justify-between mt-0.5">
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700">
                  <ShieldCheck className="w-3 h-3" aria-hidden="true" /> Terverifikasi
                </span>
                <button
                  type="button"
                  onClick={() => navigate('/login')}
                  className="text-[11px] font-medium text-slate-500 hover:text-teal-700 cursor-pointer"
                >
                  Ganti akun
                </button>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        {portalType === 'dashboard' && (
          <div className="lg:hidden bg-white border-b border-slate-200 px-4 py-2.5 flex items-center gap-2 overflow-x-auto">
            <NavLink
              to="/dashboard"
              end
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'bg-[#0F766E] text-white' : 'bg-slate-100 text-slate-700'
                }`
              }
            >
              Ringkasan TPS
            </NavLink>
            <NavLink
              to="/dashboard/rekap-format6"
              className={({ isActive }) =>
                `px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap ${
                  isActive ? 'bg-[#0F766E] text-white' : 'bg-slate-100 text-slate-700'
                }`
              }
            >
              Rekap & Ekspor
            </NavLink>
          </div>
        )}

        <main className="flex-1 p-5 sm:p-7 xl:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
};
