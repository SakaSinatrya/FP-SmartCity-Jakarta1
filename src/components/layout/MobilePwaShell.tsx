import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { Maximize2, Smartphone, Wifi, WifiOff } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

interface NavTab {
  to: string;
  label: string;
  icon: React.FC<{ className?: string }>;
  badge?: number;
  end?: boolean;
}

interface MobilePwaShellProps {
  portalName: string;
  areaLabel: string;
  headerBgClass: string;
  tabs: NavTab[];
  children: React.ReactNode;
}

export const MobilePwaShell: React.FC<MobilePwaShellProps> = ({
  portalName,
  areaLabel,
  headerBgClass,
  tabs,
  children,
}) => {
  const [framedDevice, setFramedDevice] = useState(true);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);

  return (
    <div className="min-h-[calc(100vh-44px)] bg-slate-100/80 py-0 sm:py-6 px-0 sm:px-4 flex flex-col items-center">
      {!cleanMode && (
        <div className="hidden sm:flex items-center justify-between w-full max-w-[460px] mb-3 px-1 text-xs text-slate-500">
          <span>Tampilan: {framedDevice ? 'Ponsel (460px)' : 'Lebar Penuh'}</span>
          <button
            type="button"
            onClick={() => setFramedDevice((v) => !v)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 cursor-pointer"
          >
            {framedDevice ? (
              <>
                <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" /> Lebar Penuh
              </>
            ) : (
              <>
                <Smartphone className="w-3.5 h-3.5" aria-hidden="true" /> Bingkai Ponsel
              </>
            )}
          </button>
        </div>
      )}

      <div
        className={`w-full bg-[#F8FAFC] flex flex-col justify-between transition-all ${
          framedDevice
            ? 'sm:max-w-[460px] sm:rounded-[28px] sm:border-[6px] sm:border-slate-800 sm:shadow-xl overflow-hidden min-h-[780px]'
            : 'max-w-3xl sm:rounded-2xl sm:border sm:border-slate-200 sm:shadow-sm min-h-[760px]'
        }`}
      >
        <div>
          <header className={`${headerBgClass} text-white px-5 py-4`}>
            <div className="flex items-center justify-between text-xs text-white/80 mb-1">
              <span>{areaLabel}</span>
              <span className="inline-flex items-center gap-1 font-medium">
                {offlineMode ? (
                  <>
                    <WifiOff className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                    <span className="text-amber-200">Offline</span>
                  </>
                ) : (
                  <>
                    <Wifi className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                    <span>Online</span>
                  </>
                )}
              </span>
            </div>
            <h1 className="text-lg font-bold tracking-tight">{portalName}</h1>
          </header>

          <div className="p-4 space-y-4 pb-6">{children}</div>
        </div>

        {/* Clean Bottom Navigation (>= 52px touch targets) */}
        <nav className="sticky bottom-0 bg-white border-t border-slate-200 grid grid-cols-2 px-2 py-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                end={tab.end}
                className={({ isActive }) =>
                  `min-h-[48px] rounded-xl flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold transition-colors ${
                    isActive
                      ? 'bg-teal-50 text-[#0F766E]'
                      : 'text-slate-600 hover:bg-slate-50'
                  }`
                }
              >
                <Icon className="w-4 h-4" aria-hidden="true" />
                <span>{tab.label}</span>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tabular-nums">
                    {tab.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>
    </div>
  );
};
