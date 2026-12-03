import React from 'react';
import { BatteryCharging, Server } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { InfoTooltip } from '../common/InfoTooltip';

export const DeviceHeartbeatTab: React.FC = () => {
  const d3 = useSmartWasteStore((s) => s.d3);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);

  return (
    <div className="space-y-5">
      {/* Gateway Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center shrink-0">
              <Server className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="text-sm font-bold text-slate-900">Gateway LoRaWAN Utama</h2>
                <InfoTooltip
                  align="left"
                  label="Spesifikasi teknis gateway dan lokasi server"
                  title="Detail Infrastruktur Jaringan"
                  content={
                    <>
                      <p>Perangkat: {d3.gateway.model} ({d3.gateway.gateway_id})</p>
                      <p>Frekuensi: {d3.gateway.frequency_plan}</p>
                      <p>Network Server: {d3.gateway.lns_server}</p>
                      <p>Lokasi Server: {d3.gateway.hosting_region} ({d3.gateway.tls_version})</p>
                    </>
                  }
                />
              </div>
              <p className="text-xs text-slate-500 mt-0.5">{d3.gateway.gateway_id}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs tabular-nums">
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Koneksi Utama</p>
              <p className="font-semibold text-slate-900 mt-0.5">{d3.gateway.backhaul_primary}</p>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-slate-50 border border-slate-200/70">
              <p className="text-[11px] text-slate-500">Cadangan Seluler</p>
              <p className="font-semibold text-teal-800 mt-0.5">{d3.gateway.backhaul_lte}</p>
            </div>
            <div className="px-3.5 py-2.5 rounded-xl bg-emerald-50 border border-emerald-200/70">
              <p className="text-[11px] text-emerald-700">Uptime 30 Hari</p>
              <p className="font-bold text-emerald-800 mt-0.5">{d3.gateway.uptime_30d_pct}%</p>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Sensor Nodes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {d3.device_nodes.map((node) => {
          const tps = d3.master_tps.find((t) => t.tps_id === node.tps_id);
          const isBuffering = node.status === 'buffering' || offlineMode;

          return (
            <div
              key={node.device_id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{tps?.name || node.tps_id}</h3>
                  <p className="font-mono text-xs text-slate-500 mt-0.5">{node.device_id}</p>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${
                    isBuffering
                      ? 'bg-amber-50 text-amber-800 border border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {isBuffering ? 'Buffer Lokal' : 'Online'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <p className="text-[11px] text-slate-500">Sinyal Radio</p>
                  <p className="font-bold text-slate-900 mt-0.5">
                    {node.rssi_dbm} dBm / {node.snr_db} dB
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <p className="text-[11px] text-slate-500">Baterai Surya</p>
                  <p className="font-bold text-emerald-700 flex items-center gap-1 mt-0.5">
                    <BatteryCharging className="w-3.5 h-3.5" aria-hidden="true" /> {node.battery_pct}%
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <p className="text-[11px] text-slate-500">Frame Terakhir</p>
                  <p className="font-mono font-bold text-slate-900 mt-0.5">
                    #{node.last_frame_counter}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/60">
                  <p className="text-[11px] text-slate-500">Segel Fisik</p>
                  <p className="font-bold text-emerald-700 mt-0.5">Aman</p>
                </div>
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>Sinyal terakhir</span>
                <span>{node.last_heartbeat.slice(11, 19)} WIB</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
