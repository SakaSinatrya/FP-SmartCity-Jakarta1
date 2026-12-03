import React, { useState } from 'react';
import { Activity, FileLock2, Radio, Sliders } from 'lucide-react';
import { AuditLogTab } from '../../components/admin/AuditLogTab';
import { DeviceHeartbeatTab } from '../../components/admin/DeviceHeartbeatTab';
import { IoTSimulatorTab } from '../../components/admin/IoTSimulatorTab';
import { MasterRbacTab } from '../../components/admin/MasterRbacTab';
import { InfoTooltip } from '../../components/common/InfoTooltip';

type AdminTab = 'simulator' | 'heartbeat' | 'master_rbac' | 'audit_log';

export const AdminPanelPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('simulator');

  return (
    <div className="space-y-6">
      {/* Clean Header & Tabs */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Administrasi Sistem
          </h1>
          <InfoTooltip
            align="left"
            size="md"
            label="Info batasan hak akses administrator"
            title="Tata Kelola Akses Admin"
            content={
              <>
                <p>
                  Administrator mengelola konfigurasi TPS, kalibrasi massa jenis, perangkat
                  sensor, dan akun pengguna.
                </p>
                <p>
                  Sesuai pemisahan tugas, Admin hanya dapat membaca (tidak dapat mengubah/menghapus)
                  catatan timbangan lapangan dan tidak memiliki akses ke data pribadi warga.
                </p>
              </>
            }
          />
        </div>

        <div className="flex flex-wrap gap-1 bg-white p-1 rounded-xl border border-slate-200 text-xs">
          {(
            [
              { id: 'simulator', label: 'Simulator Sensor', icon: Radio },
              { id: 'heartbeat', label: 'Status Perangkat', icon: Activity },
              { id: 'master_rbac', label: 'Master & Akses', icon: Sliders },
              { id: 'audit_log', label: 'Log Aktivitas', icon: FileLock2 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {activeTab === 'simulator' && <IoTSimulatorTab />}
      {activeTab === 'heartbeat' && <DeviceHeartbeatTab />}
      {activeTab === 'master_rbac' && <MasterRbacTab />}
      {activeTab === 'audit_log' && <AuditLogTab />}
    </div>
  );
};
