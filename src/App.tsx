import React from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';
import {
  CalendarClock,
  Coins,
  MessageSquarePlus,
  QrCode,
} from 'lucide-react';
import { ToastOverlay } from './components/common/ToastOverlay';
import { DashboardLayout } from './components/layout/DashboardLayout';
import { DemoRoleBar } from './components/layout/DemoRoleBar';
import { MobilePwaShell } from './components/layout/MobilePwaShell';
import { AdminPanelPage } from './pages/admin/AdminPanelPage';
import { OverviewPage } from './pages/dashboard/OverviewPage';
import { ReportsPage } from './pages/dashboard/ReportsPage';
import { LoginPage } from './pages/LoginPage';
import { HandoverPage } from './pages/petugas/HandoverPage';
import { SchedulePage } from './pages/petugas/SchedulePage';
import { CitizenReportPage } from './pages/warga/CitizenReportPage';
import { DepositPointsPage } from './pages/warga/DepositPointsPage';
import { useSmartWasteStore } from './store/useSmartWasteStore';

const PetugasPortalShell: React.FC = () => {
  const unackCount = useSmartWasteStore(
    (s) => s.d1.alerts.filter((a) => !a.acknowledged).length
  );

  return (
    <MobilePwaShell
      portalName="PWA Petugas TPS & Armada"
      roleBadge="E2 • Satpel LH Jakarta Pusat"
      subtitle="Pencatatan rit ≤3 langkah, RFID/QR & deteksi pencampuran kembali"
      headerBgClass="bg-gradient-to-r from-slate-900 via-[#0F766E] to-teal-800"
      tabs={[
        {
          to: '/petugas',
          label: 'Serah-Terima Rit',
          subLabel: 'Layar 6.3 (RFID/QR)',
          icon: QrCode,
          end: true,
        },
        {
          to: '/petugas/jadwal',
          label: 'Jadwal & Alert',
          subLabel: 'Layar 6.4 (WA/Push)',
          icon: CalendarClock,
          badge: unackCount,
        },
      ]}
    >
      <Outlet />
    </MobilePwaShell>
  );
};

const WargaPortalShell: React.FC = () => {
  const points = useSmartWasteStore((s) => s.d2.citizen_profile.points_balance);

  return (
    <MobilePwaShell
      portalName="SIPILAH Warga & Pengurus RW"
      roleBadge="E3 • Smart Society & Economy"
      subtitle={`Pelaporan kejadian anonim (UU PDP) & Bank Sampah (${points.toLocaleString('id-ID')} poin)`}
      headerBgClass="bg-gradient-to-r from-[#0F766E] to-[#1E3A8A]"
      tabs={[
        {
          to: '/warga',
          label: 'Lapor & Lacak',
          subLabel: 'Layar 6.5 (Anonim)',
          icon: MessageSquarePlus,
          end: true,
        },
        {
          to: '/warga/poin-rw',
          label: 'Setoran & Poin RW',
          subLabel: 'Layar 6.6 (Bank Sampah)',
          icon: Coins,
        },
      ]}
    >
      <Outlet />
    </MobilePwaShell>
  );
};

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <div className="min-h-screen flex flex-col bg-[#F8FAFC]">
        <DemoRoleBar />

        <div className="flex-1">
          <Routes>
            <Route path="/" element={<Navigate to="/dashboard" replace />} />
            <Route path="/login" element={<LoginPage />} />

            {/* Modul A: Dashboard Web Pimpinan (E4 — Gambar 6.1 & 6.2) */}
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

            {/* Modul B: PWA Petugas TPS & Pengangkut (E2 — Gambar 6.3 & 6.4) */}
            <Route path="/petugas" element={<PetugasPortalShell />}>
              <Route index element={<HandoverPage />} />
              <Route path="jadwal" element={<SchedulePage />} />
            </Route>

            {/* Modul C: PWA Warga & Pengurus RW (E3 — Gambar 6.5 & 6.6) */}
            <Route path="/warga" element={<WargaPortalShell />}>
              <Route index element={<CitizenReportPage />} />
              <Route path="poin-rw" element={<DepositPointsPage />} />
            </Route>

            {/* Modul D: Panel Admin & IoT Simulator (E6 — Gambar 6.7) */}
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
        </div>

        <ToastOverlay />
      </div>
    </BrowserRouter>
  );
};

export default App;
