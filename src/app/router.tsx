import React from 'react';
import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { CalendarClock, Coins, MessageSquarePlus, QrCode } from 'lucide-react';
import { DashboardLayout } from '../components/layout/DashboardLayout';
import { MobilePwaShell } from '../components/layout/MobilePwaShell';
import { AdminPanelPage } from '../pages/admin/AdminPanelPage';
import { LoginPage } from '../pages/auth/LoginPage';
import { OverviewPage } from '../pages/dashboard/OverviewPage';
import { ReportsPage } from '../pages/dashboard/ReportsPage';
import { HandoverPage } from '../pages/petugas/HandoverPage';
import { SchedulePage } from '../pages/petugas/SchedulePage';
import { CitizenReportPage } from '../pages/warga/CitizenReportPage';
import { DepositPointsPage } from '../pages/warga/DepositPointsPage';
import { useSmartWasteStore } from '../store/useSmartWasteStore';

const PetugasPortalShell: React.FC = () => {
  const unackCount = useSmartWasteStore(
    (s) => s.d1.alerts.filter((a) => !a.acknowledged).length
  );

  return (
    <MobilePwaShell
      portalName="Petugas TPS & Armada"
      areaLabel="Satpel LH Jakarta Pusat"
      headerBgClass="bg-slate-900"
      tabs={[
        {
          to: '/petugas',
          label: 'Serah-Terima Rit',
          icon: QrCode,
          end: true,
        },
        {
          to: '/petugas/jadwal',
          label: 'Jadwal & Peringatan',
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
  return (
    <MobilePwaShell
      portalName="SIPILAH Warga"
      areaLabel="RW 04 Cempaka Putih Barat"
      headerBgClass="bg-[#0F766E]"
      tabs={[
        {
          to: '/warga',
          label: 'Laporan',
          icon: MessageSquarePlus,
          end: true,
        },
        {
          to: '/warga/poin-rw',
          label: 'Bank Sampah & RW',
          icon: Coins,
        },
      ]}
    >
      <Outlet />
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
      </Route>

      <Route path="/warga" element={<WargaPortalShell />}>
        <Route index element={<CitizenReportPage />} />
        <Route path="poin-rw" element={<DepositPointsPage />} />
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
