import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CheckCircle2, Clock, LogOut, MapPin, ShieldCheck, Truck } from 'lucide-react';
import { usePwaDevicePreset } from '../../components/layout/MobilePwaShell';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

export const OfficerAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const devicePreset = usePwaDevicePreset();
  const isTablet = devicePreset === 'tablet';

  const shiftActive = useSmartWasteStore((s) => s.officerShiftActive);
  const toggleOfficerShift = useSmartWasteStore((s) => s.toggleOfficerShift);
  const pushToast = useSmartWasteStore((s) => s.pushToast);

  const handleLogout = () => {
    pushToast({
      title: 'Berhasil Keluar',
      message: 'Sesi aplikasi petugas telah diakhiri.',
      variant: 'info',
    });
    navigate('/login');
  };

  return (
    <div className="space-y-4">
      {/* Officer Profile Header */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-slate-900 text-white font-bold text-base flex items-center justify-center shrink-0">
          AF
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 truncate">Ahmad Fauzi</h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Aktif
            </span>
          </div>
          <p className="text-xs font-mono text-slate-500 mt-0.5">PTG-01</p>
          <p className="text-xs text-slate-600 truncate">Satpel LH Kec. Cempaka Putih</p>
        </div>
      </div>

      {/* Shift Toggle Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              shiftActive ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'
            }`}
          >
            <Clock className="w-4 h-4" aria-hidden="true" />
          </div>
          <div>
            <p className="text-xs font-bold text-slate-900">Shift Pagi • 06:00–14:00 WIB</p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Status bertugas:{' '}
              <strong className={shiftActive ? 'text-emerald-700' : 'text-slate-600'}>
                {shiftActive ? 'Aktif Bertugas' : 'Selesai Shift'}
              </strong>
            </p>
          </div>
        </div>

        <button
          type="button"
          role="switch"
          aria-checked={shiftActive}
          aria-label="Ubah status shift aktif petugas"
          onClick={toggleOfficerShift}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
            shiftActive ? 'bg-[#0F766E]' : 'bg-slate-300'
          }`}
        >
          <span
            className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${
              shiftActive ? 'translate-x-6' : 'translate-x-1'
            }`}
          />
        </button>
      </div>

      {/* Penugasan TPS & Armada */}
      <div className={`grid gap-4 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <MapPin className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>TPS Penugasan</span>
          </h3>
          <ul className="space-y-2 text-xs">
            <li className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <p className="font-semibold text-slate-900">TPS Cempaka Putih Barat 01</p>
              <p className="text-[11px] text-slate-500">TPS-CPB-01 • RW 03, RW 04, RW 05</p>
            </li>
            <li className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
              <p className="font-semibold text-slate-900">TPS Cempaka Putih Timur 02</p>
              <p className="text-[11px] text-slate-500">TPS-CPT-02 • RW 01, RW 02, RW 06</p>
            </li>
          </ul>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Truck className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Armada Penugasan</span>
          </h3>
          <ul className="space-y-2 text-xs">
            <li className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">TRK-JP-01 — Rahmat</p>
                <p className="text-[11px] text-slate-500">Muatan Organik & Terpilah</p>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Siap
              </span>
            </li>
            <li className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60 flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">TRK-JP-02 — Dedi</p>
                <p className="text-[11px] text-slate-500">Muatan Anorganik & B3</p>
              </div>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                Siap
              </span>
            </li>
          </ul>
        </div>
      </div>

      {/* Security note + Logout */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 flex items-center gap-2 text-xs text-slate-600">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
        <span>Akses terbatas pada pencatatan rit dan penanganan tiket wilayah tugas.</span>
      </div>

      <button
        type="button"
        onClick={handleLogout}
        className="w-full min-h-[46px] rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
      >
        <LogOut className="w-4 h-4 text-slate-500" aria-hidden="true" />
        <span>Keluar (Logout)</span>
      </button>
    </div>
  );
};
