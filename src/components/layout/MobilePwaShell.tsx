import React, { createContext, useContext, useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Smartphone, Tablet, Wifi, WifiOff } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

export type PwaDevicePreset = 's25fe' | 'tablet';

const PwaDeviceContext = createContext<PwaDevicePreset>('s25fe');

export function usePwaDevicePreset(): PwaDevicePreset {
  return useContext(PwaDeviceContext);
}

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
  headerRightSlot?: React.ReactNode;
  overlaySlot?: React.ReactNode;
  subPageHeader?: {
    title: string;
    fallbackBackTo: string;
  };
  children: React.ReactNode;
}

export const MobilePwaShell: React.FC<MobilePwaShellProps> = ({
  portalName,
  areaLabel,
  headerBgClass,
  tabs,
  headerRightSlot,
  overlaySlot,
  subPageHeader,
  children,
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [devicePreset, setDevicePreset] = useState<PwaDevicePreset>('s25fe');
  const [viewportIsTabletOrWider, setViewportIsTabletOrWider] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth >= 768 : false
  );

  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);

  const hasCleanParam = new URLSearchParams(location.search).get('clean') === '1';
  const isCleanFullBleed = cleanMode || hasCleanParam;

  useEffect(() => {
    const mq = window.matchMedia('(min-width: 768px)');
    const update = () => setViewportIsTabletOrWider(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // In Clean Mode or on real mobile/emulator (<768px), follow actual viewport width;
  // On desktop preview mode (>=768px, not clean), follow the user's S25 FE / Tablet toggle.
  const effectivePreset: PwaDevicePreset = isCleanFullBleed
    ? viewportIsTabletOrWider
      ? 'tablet'
      : 's25fe'
    : viewportIsTabletOrWider
    ? devicePreset
    : 's25fe';

  const isMultiTab = tabs.length >= 4;
  const isTabletLayout = effectivePreset === 'tablet';
  const showDesktopFrame = !isCleanFullBleed && viewportIsTabletOrWider;

  const navGridClass =
    tabs.length === 5
      ? 'grid-cols-5'
      : tabs.length === 4
      ? 'grid-cols-4'
      : tabs.length === 3
      ? 'grid-cols-3'
      : 'grid-cols-2';

  const handleBack = () => {
    if (window.history.length > 2) {
      navigate(-1);
    } else if (subPageHeader) {
      navigate(subPageHeader.fallbackBackTo);
    }
  };

  // Edge-to-edge 100% height in Clean Mode or <768px; locked mockup bezel only on desktop preview
  const containerClasses = isCleanFullBleed
    ? 'relative w-full flex-1 min-h-0 flex flex-col overflow-hidden rounded-none border-0 shadow-none bg-[#F8FAFC]'
    : showDesktopFrame
    ? isTabletLayout
      ? 'relative w-[960px] max-w-[92vw] h-[calc(100vh-150px)] min-h-[520px] max-h-[670px] flex flex-col overflow-hidden rounded-[26px] border-[6px] border-slate-800 shadow-xl bg-[#F8FAFC] transition-all duration-200'
      : 'relative w-[440px] h-[calc(100vh-140px)] min-h-[560px] max-h-[840px] flex flex-col overflow-hidden rounded-[32px] border-[6px] border-slate-800 shadow-xl bg-[#F8FAFC] transition-all duration-200'
    : 'relative w-full flex-1 min-h-0 flex flex-col overflow-hidden rounded-none border-0 shadow-none bg-[#F8FAFC]';

  const outerWrapperClasses = isCleanFullBleed
    ? 'flex-1 min-h-0 h-full w-full flex flex-col overflow-hidden bg-[#F8FAFC]'
    : showDesktopFrame
    ? 'flex-1 min-h-0 w-full bg-slate-100/80 py-4 px-4 flex flex-col items-center justify-center overflow-hidden'
    : 'flex-1 min-h-0 h-full w-full flex flex-col overflow-hidden bg-[#F8FAFC]';

  return (
    <PwaDeviceContext.Provider value={effectivePreset}>
      <div className={outerWrapperClasses}>
        {/* Desktop Mockup Switcher Bar (hidden in Clean Mode and on <768px mobile/emulators) */}
        {showDesktopFrame && (
          <div
            className={`flex items-center justify-between w-full mb-2.5 px-1 text-xs text-slate-600 shrink-0 transition-all ${
              isTabletLayout ? 'max-w-[960px]' : 'max-w-[440px]'
            }`}
          >
            <span className="font-medium text-slate-500">
              Perangkat:{' '}
              <strong className="text-slate-800">
                {isTabletLayout ? 'iPad Pro 11" Landscape' : 'iPhone 17 Pro Max (440px)'}
              </strong>
            </span>
            <button
              type="button"
              onClick={() => setDevicePreset((prev) => (prev === 's25fe' ? 'tablet' : 's25fe'))}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 shadow-sm cursor-pointer transition-colors"
            >
              {isTabletLayout ? (
                <>
                  <Smartphone className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>Ukuran HP (440px)</span>
                </>
              ) : (
                <>
                  <Tablet className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                  <span>Ukuran Tablet</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Main Viewport Shell */}
        <div className={containerClasses}>
          {/* Fixed Top Header (shrink-0) */}
          {subPageHeader ? (
            <header className={`${headerBgClass} text-white px-4 py-3 shrink-0 z-20`}>
              <div
                className={`flex items-center justify-between gap-2 ${
                  isCleanFullBleed && isTabletLayout ? 'max-w-5xl mx-auto w-full px-2' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 -ml-1 rounded-xl text-xs font-semibold text-white hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                  <span>Kembali</span>
                </button>
                <h1 className="text-sm font-bold tracking-tight">{subPageHeader.title}</h1>
                <div className="flex items-center gap-1.5">
                  {headerRightSlot}
                  <span className="inline-flex items-center gap-1 text-[11px] text-white/80">
                    {offlineMode ? (
                      <WifiOff className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
                    ) : (
                      <Wifi className="w-3.5 h-3.5 text-emerald-300" aria-hidden="true" />
                    )}
                  </span>
                </div>
              </div>
            </header>
          ) : (
            <header className={`${headerBgClass} text-white px-5 py-3.5 shrink-0 z-20`}>
              <div
                className={`flex items-center justify-between gap-2 ${
                  isCleanFullBleed && isTabletLayout ? 'max-w-5xl mx-auto w-full px-1' : ''
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-[11px] text-white/80 mb-0.5">
                    <span className="truncate">{areaLabel}</span>
                    <span className="text-white/40">•</span>
                    <span className="inline-flex items-center gap-1 font-medium shrink-0">
                      {offlineMode ? (
                        <>
                          <WifiOff className="w-3 h-3 text-amber-300" aria-hidden="true" />
                          <span className="text-amber-200">Offline</span>
                        </>
                      ) : (
                        <>
                          <Wifi className="w-3 h-3 text-emerald-300" aria-hidden="true" />
                          <span>Online</span>
                        </>
                      )}
                    </span>
                  </div>
                  <h1 className="text-base sm:text-lg font-bold tracking-tight leading-snug truncate">
                    {portalName}
                  </h1>
                </div>
                {headerRightSlot && <div className="shrink-0">{headerRightSlot}</div>}
              </div>
            </header>
          )}

          {/* Internal Scrollable Main Content (flex-1 min-h-0 overflow-y-auto) */}
          <div className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden overscroll-contain">
            <div
              className={`space-y-4 pb-8 ${
                isCleanFullBleed && isTabletLayout
                  ? 'max-w-5xl mx-auto w-full px-6 pt-5'
                  : isTabletLayout
                  ? 'p-5'
                  : 'p-4'
              }`}
            >
              {children}
            </div>
          </div>

          {/* Fixed Bottom Navigation Bar with U-Eyes iPhone 17 Pro Max & iPad Pro 11 safe-area clearance */}
          <nav
            aria-label="Navigasi Bawah"
            className={`shrink-0 bg-white border-t border-slate-200 z-20 pt-1.5 px-2 ${
              showDesktopFrame ? 'pb-2.5' : 'pb-12 md:pb-9'
            }`}
          >
            <div
              className={`grid ${navGridClass} ${
                isMultiTab ? 'gap-0.5' : 'gap-1.5'
              } ${isCleanFullBleed && isTabletLayout ? 'max-w-5xl mx-auto w-full px-4' : ''}`}
            >
              {tabs.map((tab) => {
                const Icon = tab.icon;
                return (
                  <NavLink
                    key={tab.to}
                    to={tab.to}
                    end={tab.end}
                    className={({ isActive }) =>
                      isMultiTab
                        ? `min-h-[48px] rounded-xl flex ${
                            isTabletLayout ? 'flex-row gap-2' : 'flex-col gap-1'
                          } items-center justify-center px-1 py-1.5 transition-colors relative ${
                            isActive
                              ? 'bg-teal-50 text-[#0F766E] font-bold'
                              : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800 font-medium'
                          }`
                        : `min-h-[48px] rounded-xl flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold transition-colors ${
                            isActive
                              ? 'bg-teal-50 text-[#0F766E]'
                              : 'text-slate-600 hover:bg-slate-50'
                          }`
                    }
                  >
                    <div className="relative flex items-center justify-center">
                      <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                      {isMultiTab && !isTabletLayout && tab.badge !== undefined && tab.badge > 0 && (
                        <span className="absolute -top-1.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-bold bg-red-600 text-white flex items-center justify-center tabular-nums">
                          {tab.badge}
                        </span>
                      )}
                    </div>
                    <span
                      className={
                        isMultiTab
                          ? isTabletLayout
                            ? 'text-xs whitespace-nowrap'
                            : 'text-[10.5px] leading-none whitespace-nowrap tracking-tight'
                          : 'whitespace-nowrap'
                      }
                    >
                      {tab.label}
                    </span>
                    {((isMultiTab && isTabletLayout) || !isMultiTab) &&
                      tab.badge !== undefined &&
                      tab.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full text-[10px] font-bold bg-red-600 text-white tabular-nums">
                          {tab.badge}
                        </span>
                      )}
                  </NavLink>
                );
              })}
            </div>
          </nav>

          {/* Contained Overlay / Drawer / Modal Slot strictly inside the viewport */}
          {overlaySlot}
        </div>
      </div>
    </PwaDeviceContext.Provider>
  );
};
