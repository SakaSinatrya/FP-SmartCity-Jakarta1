import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Maximize2, Smartphone, Wifi, WifiOff } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

interface NavTab {
  to: string;
  label: string;
  subLabel?: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  end?: boolean;
}

interface MobilePwaShellProps {
  portalName: string;
  roleBadge: string;
  subtitle: string;
  headerBgClass: string;
  tabs: NavTab[];
  children: React.ReactNode;
}

export const MobilePwaShell: React.FC<MobilePwaShellProps> = ({
  portalName,
  roleBadge,
  subtitle,
  headerBgClass,
  tabs,
  children,
}) => {
  const [framedDevice, setFramedDevice] = useState(true);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);

  return (
    <div className="min-h-[calc(100vh-42px)] bg-slate-100 py-0 sm:py-6 px-0 sm:px-4 flex flex-col items-center">
      {!cleanMode && (
        <div className="hidden sm:flex items-center justify-between w-full max-w-[480px] mb-3 px-1 text-xs text-slate-600">
          <span>
            Mode Pratinjau PWA: <strong>{framedDevice ? 'Bingkai Mobile/Tablet (460px)' : 'Lebar Penuh'}</strong>
          </span>
          <button
            onClick={() => setFramedDevice((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white border border-slate-300 text-slate-700 font-semibold hover:bg-slate-50 shadow-sm"
          >
            {framedDevice ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" /> Lebar Penuh
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" /> Bingkai Mobile
              </>
            )}
          </button>
        </div>
      )}

      <div
        className={`w-full bg-[#F8FAFC] flex flex-col justify-between transition-all ${
          framedDevice
            ? 'sm:max-w-[460px] sm:rounded-[28px] sm:border-[6px] sm:border-slate-800 sm:shadow-2xl overflow-hidden min-h-[780px]'
            : 'max-w-3xl sm:rounded-2xl sm:border sm:border-slate-200 sm:shadow-md min-h-[760px]'
        }`}
      >
        {/* Top PWA Status & App Bar */}
        <div>
          <header className={`${headerBgClass} text-white px-5 pt-4 pb-4 shadow-sm`}>
            <div className="flex items-center justify-between text-[11px] opacity-90 mb-2">
              <span className="font-bold tracking-wide uppercase">{roleBadge}</span>
              <span className="inline-flex items-center gap-1 font-semibold">
                {offlineMode ? (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-300" />
                    <span className="text-amber-200">Offline Buffer</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-300" />
                    <span>Terhubung TLS</span>
                  </>
                )}
              </span>
            </div>
            <h1 className="text-lg font-extrabold tracking-tight leading-snug">{portalName}</h1>
            <p className="text-xs text-white/85 mt-0.5">{subtitle}</p>
          </header>

          {/* Body Content */}
          <div className="p-4 space-y-4 pb-6">{children}</div>
        </div>

        {/* High-Contrast Bottom Navigation (>= 56px touch targets) */}
        <nav className="sticky bottom-0 bg-white border-t border-slate-200 grid grid-cols-2 px-2 py-1.5 shadow-[0_-4px_12px_rgba(15,23,42,0.04)]">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `min-h-[52px] rounded-xl flex flex-col items-center justify-center gap-0.5 px-2 py-1.5 font-bold text-xs transition-colors relative ${
                    isActive
                      ? 'bg-teal-50 text-[#0F766E] border border-teal-200'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                <div className="relative flex items-center gap-1.5">
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                  {tab.badge !== undefined && tab.badge > 0 && (
                    <span className="px-1.5 py-0.2 rounded-full text-[10px] font-extrabold bg-red-600 text-white tabular-nums">
                      {tab.badge}
                    </span>
                  )}
                </div>
                {tab.subLabel && (
                  <span className="text-[10px] font-medium text-slate-400">{tab.subLabel}</span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
