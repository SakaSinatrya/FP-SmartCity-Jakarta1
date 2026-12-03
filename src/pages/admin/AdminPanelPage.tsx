import React, { useState } from 'react';
import { Activity, Cpu, FileLock2, Lock, Radio, Sliders } from 'lucide-react';
import { AuditLogTab } from '../../components/admin/AuditLogTab';
import { DeviceHeartbeatTab } from '../../components/admin/DeviceHeartbeatTab';
import { IoTSimulatorTab } from '../../components/admin/IoTSimulatorTab';
import { MasterRbacTab } from '../../components/admin/MasterRbacTab';

type AdminTab = 'simulator' | 'heartbeat' | 'master_rbac' | 'audit_log';

export const AdminPanelPage: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AdminTab>('simulator');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200">
              <Cpu className="w-3.5 h-3.5" /> Portal Administrasi Sistem & Edge Simulator (E6)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              <Lock className="w-3.5 h-3.5" /> Segregation of Duties: Read-Only pada Transaksi D1
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Administrasi Sistem, Heartbeat LoRaWAN & Simulator Stasiun Timbang
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Uji pengiriman paket sensor Load Cell C3 + ESP32-S3, ketahanan Local Buffer ≥24 jam,
            manajemen Master D3, dan <em>Immutable Audit Log</em>
          </p>
        </div>

        {/* 4 Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          {(
            [
              { id: 'simulator', label: '1. Simulator IoT & Buffer', icon: Radio },
              { id: 'heartbeat', label: '2. Heartbeat & Gateway', icon: Activity },
              { id: 'master_rbac', label: '3. Master D3 & RBAC', icon: Sliders },
              { id: 'audit_log', label: '4. Immutable Audit Log', icon: FileLock2 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold transition-all ${
                  active
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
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
