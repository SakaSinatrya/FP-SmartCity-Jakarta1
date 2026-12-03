import React, { useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import {
  Bell,
  CalendarClock,
  ClipboardList,
  Coins,
  History,
  MessageSquarePlus,
  QrCode,
  RotateCcw,
  User,
} from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { MobilePwaShell } from '../components/layout/MobilePwaShell';
import { WaLogDrawer } from '../components/petugas/WaLogDrawer';
import { AdminPanelPage } from '../pages/admin/AdminPanelPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { OverviewPage } from '../pages/dashboard/OverviewPage';
import { ReportsPage } from '../pages/dashboard/ReportsPage';
import { HandoverPage } from '../pages/petugas/HandoverPage';
import { OfficerAccountPage } from '../pages/petugas/OfficerAccountPage';
import { RitHistoryPage } from '../pages/petugas/RitHistoryPage';
import { SchedulePage } from '../pages/petugas/SchedulePage';
import { CitizenAccountPage } from '../pages/warga/CitizenAccountPage';
import { CitizenReportPage } from '../pages/warga/CitizenReportPage';
import { DepositHistoryPage } from '../pages/warga/DepositHistoryPage';
import { DepositPointsPage } from '../pages/warga/DepositPointsPage';
import { MyReportsPage } from '../pages/warga/MyReportsPage';
import { RedeemPointsPage } from '../pages/warga/RedeemPointsPage';
import { useSmartWasteStore } from '../store/useSmartWasteStore';

const PetugasPortalShell: React.FC = () => {
  const [waDrawerOpen, setWaDrawerOpen] = useState(false);
  const d1 = useSmartWasteStore((s) => s.d1);

  const unackAlertsCount = d1.alerts.filter((a) => !a.acknowledged).length;
  const openCitizenTasksCount = d1.citizen_reports_anonymized.filter(
    (r) => r.status === 'diverifikasi' || r.status === 'diproses'
  ).length;
  const waLogCount = d1.alerts.filter((a) => Boolean(a.wa_preview)).length;

  return (
    <MobilePwaShell
      portalName="Petugas TPS & Armada"
      areaLabel="Satpel LH Kec. Cempaka Putih"
      headerBgClass="bg-slate-900"
      headerRightSlot={
        <button
          type="button"
          onClick={() => setWaDrawerOpen(true)}
          aria-label="Buka Log Notifikasi WhatsApp"
          className="relative inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-semibold transition-colors cursor-pointer"
        >
          <Bell className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">Log WA</span>
          {waLogCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-emerald-500 text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
              {waLogCount}
            </span>
          )}
        </button>
      }
      overlaySlot={<WaLogDrawer open={waDrawerOpen} onClose={() => setWaDrawerOpen(false)} />}
      tabs={[
        {
          to: '/petugas',
          label: 'Serah-Terima',
          icon: QrCode,
          end: true,
        },
        {
          to: '/petugas/jadwal',
          label: 'Jadwal & Tugas',
          icon: CalendarClock,
          badge: unackAlertsCount + openCitizenTasksCount,
        },
        {
          to: '/petugas/riwayat',
          label: 'Riwayat Rit',
          icon: History,
        },
        {
          to: '/petugas/akun',
          label: 'Akun',
          icon: User,
        },
      ]}
    >
      <Outlet />
    </MobilePwaShell>
  );
};

const WargaPortalShell: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const profile = useSmartWasteStore((s) => s.d2.citizen_profile);
  const resetSeedData = useSmartWasteStore((s) => s.resetSeedData);

  const isRedeemSubPage = location.pathname === '/warga/tukar-poin';

  return (
    <MobilePwaShell
      portalName="SIPILAH Warga"
      areaLabel={`${profile.rw_code} ${profile.kelurahan}`}
      headerBgClass="bg-[#0F766E]"
      subPageHeader={
        isRedeemSubPage
          ? { title: 'Tukar Poin', fallbackBackTo: '/warga/poin-rw' }
          : undefined
      }
      tabs={[
        {
          to: '/warga/poin-rw',
          label: 'Bank & RW',
          icon: Coins,
        },
        {
          to: '/warga/laporan',
          label: 'Lapor',
          icon: MessageSquarePlus,
        },
        {
          to: '/warga/riwayat-setoran',
          label: 'Setoran',
          icon: History,
        },
        {
          to: '/warga/laporan-saya',
          label: 'Laporanku',
          icon: ClipboardList,
        },
        {
          to: '/warga/akun',
          label: 'Akun',
          icon: User,
        },
      ]}
    >
      {profile.account_deleted ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-3 my-6">
          <p className="text-sm font-bold text-slate-900">Akun Warga Telah Dihapus</p>
          <p className="text-xs text-slate-500 leading-relaxed">
            Seluruh profil, riwayat setoran pribadi, dan poin pada akun demo telah dihapus. Anda
            dapat memulihkan akun simulasi kapan saja.
          </p>
          <div className="flex flex-col gap-2 pt-2">
            <button
              type="button"
              onClick={resetSeedData}
              className="w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pulihkan Akun Demo</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/login')}
              className="w-full py-2.5 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs cursor-pointer"
            >
              Kembali ke Halaman Masuk
            </button>
          </div>
        </div>
      ) : (
        <Outlet />
      )}
    </MobilePwaShell>
  );
};

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/dashboard"
        element={
          <DashboardLayout portalType="dashboard">
            <OverviewPage />
          </DashboardLayout>
        }
      />
      <Route
        path="/dashboard/rekap-format6"
        element={
          <DashboardLayout portalType="dashboard">
            <ReportsPage />
          </DashboardLayout>
        }
      />

      <Route path="/petugas" element={<PetugasPortalShell />}>
        <Route index element={<HandoverPage />} />
        <Route path="jadwal" element={<SchedulePage />} />
        <Route path="riwayat" element={<RitHistoryPage />} />
        <Route path="akun" element={<OfficerAccountPage />} />
      </Route>

      <Route path="/warga" element={<WargaPortalShell />}>
        <Route index element={<Navigate to="/warga/poin-rw" replace />} />
        <Route path="poin-rw" element={<DepositPointsPage />} />
        <Route path="laporan" element={<CitizenReportPage />} />
        <Route path="riwayat-setoran" element={<DepositHistoryPage />} />
        <Route path="laporan-saya" element={<MyReportsPage />} />
        <Route path="akun" element={<CitizenAccountPage />} />
        <Route path="tukar-poin" element={<RedeemPointsPage />} />
      </Route>

      <Route
        path="/admin"
        element={
          <DashboardLayout portalType="admin">
            <AdminPanelPage />
          </DashboardLayout>
        }
      />

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
