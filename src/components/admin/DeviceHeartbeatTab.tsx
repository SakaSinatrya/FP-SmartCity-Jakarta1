import React from 'react';
import { BatteryCharging, Server } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

export const DeviceHeartbeatTab: React.FC = () => {
  const d3 = useSmartWasteStore((s) => s.d3);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);

  return (
    <div className="space-y-5">
      {/* Gateway RAK7289V2 Card */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0F766E] border border-teal-200 flex items-center justify-center shrink-0">
              <Server className="w-6 h-6" />
            </div>
            <div>
              <span className="text-[11px] font-mono font-bold text-slate-500">
                {d3.gateway.gateway_id}
              </span>
              <h2 className="text-base font-extrabold text-slate-900">{d3.gateway.model}</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                {d3.gateway.frequency_plan} • {d3.gateway.lns_server}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-400">Backhaul Utama</p>
              <p className="font-extrabold text-slate-900 mt-0.5">{d3.gateway.backhaul_primary}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-400">Cadangan Seluler</p>
              <p className="font-extrabold text-teal-800 mt-0.5">{d3.gateway.backhaul_lte}</p>
            </div>
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-400">Kedaulatan Server</p>
              <p className="font-extrabold text-slate-900 mt-0.5">{d3.gateway.hosting_region}</p>
            </div>
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-bold uppercase text-emerald-700">Uptime 30 Hari</p>
              <p className="font-extrabold text-emerald-800 text-sm mt-0.5">
                {d3.gateway.uptime_30d_pct}% (≥99%)
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 3 ESP32-S3 Edge Nodes */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {d3.device_nodes.map((node) => {
          const tps = d3.master_tps.find((t) => t.tps_id === node.tps_id);
          const isBuffering = node.status === 'buffering' || offlineMode;

          return (
            <div
              key={node.device_id}
              className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between">
                <div>
                  <span className="font-mono text-xs font-extrabold text-[#1E3A8A]">
                    {node.device_id}
                  </span>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
                    {tps?.name || node.tps_id}
                  </h3>
                  <p className="text-[11px] text-slate-500">{node.sensor_spec}</p>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                    isBuffering
                      ? 'bg-amber-100 text-amber-800 border border-amber-300'
                      : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                  }`}
                >
                  {isBuffering ? 'BUFFERING' : 'HEARTBEAT OK'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] text-slate-400 font-bold">Kualitas Radio LoRa</p>
                  <p className="font-extrabold text-slate-900 mt-0.5">
                    {node.rssi_dbm} dBm / SNR {node.snr_db} dB
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] text-slate-400 font-bold">Daya & Panel Surya</p>
                  <p className="font-extrabold text-emerald-700 flex items-center gap-1 mt-0.5">
                    <BatteryCharging className="w-3.5 h-3.5" /> {node.battery_pct}% (Charging)
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] text-slate-400 font-bold">Frame Counter</p>
                  <p className="font-mono font-extrabold text-slate-900 mt-0.5">
                    #{node.last_frame_counter}
                  </p>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                  <p className="text-[10px] text-slate-400 font-bold">Segel Selungkup IP65</p>
                  <p className="font-extrabold text-emerald-700 mt-0.5">{node.tamper_seal}</p>
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                <span>MCU: {node.mcu_model}</span>
                <span>Heartbeat: {node.last_heartbeat.slice(11, 19)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
