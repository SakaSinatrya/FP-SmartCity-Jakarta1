import React from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  MessageSquare,
  Play,
  Truck,
} from 'lucide-react';
import { CATEGORY_MAP, convertKgToVolumeM3 } from '../../data/wasteMapping';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { ScheduleStatus } from '../../types/smartWaste';

export const SchedulePage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const updateScheduleStatus = useSmartWasteStore((s) => s.updateScheduleStatus);
  const acknowledgeAlert = useSmartWasteStore((s) => s.acknowledgeAlert);

  const statusBadge: Record<ScheduleStatus, { label: string; style: string }> = {
    terlambat: {
      label: 'TERLAMBAT SLA',
      style: 'bg-red-600 text-white',
    },
    sedang_diangkut: {
      label: 'SEDANG DIANGKUT',
      style: 'bg-blue-600 text-white',
    },
    terjadwal: {
      label: 'TERJADWAL',
      style: 'bg-amber-100 text-amber-900 border border-amber-300',
    },
    selesai: {
      label: 'SELESAI',
      style: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
    },
  };

  const priorityAlerts = d1.alerts.filter((a) => !a.acknowledged);
  const waLogs = d1.alerts.filter((a) => Boolean(a.wa_preview)).slice(0, 4);

  return (
    <div className="space-y-4">
      {/* Priority Alerts Center for Officer (F12b) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-red-700 flex items-center gap-1.5">
            <BellRing className="w-4 h-4" /> Pusat Peringatan Petugas ({priorityAlerts.length})
          </h2>
          <span className="text-[11px] font-semibold text-slate-500">Prioritas Lapangan</span>
        </div>

        {priorityAlerts.length === 0 ? (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-semibold flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" /> Seluruh peringatan TPS telah ditindaklanjuti!
          </div>
        ) : (
          <div className="space-y-2.5">
            {priorityAlerts.map((al) => (
              <div
                key={al.alert_id}
                className={`p-3.5 rounded-xl border ${
                  al.severity === 'critical'
                    ? 'bg-red-50 border-red-300'
                    : 'bg-amber-50 border-amber-300'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono text-[11px] font-extrabold text-slate-700">
                    {al.tps_id} • {al.created_at.slice(11, 16)} WIB
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase ${
                      al.severity === 'critical'
                        ? 'bg-red-600 text-white'
                        : 'bg-amber-600 text-white'
                    }`}
                  >
                    {al.severity === 'critical' ? 'KRITIS' : 'WASPADA'}
                  </span>
                </div>
                <p className="text-xs font-extrabold text-slate-900">{al.title}</p>
                <p className="text-xs text-slate-700 mt-0.5 leading-relaxed">{al.message}</p>

                <button
                  type="button"
                  onClick={() => acknowledgeAlert(al.alert_id, 'PTG-01')}
                  className="mt-2.5 w-full min-h-[46px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  <span>Konfirmasi Tindak Lanjut Lapangan</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daily Pickup Schedule Cards */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#0F766E]" /> Jadwal Pengangkutan Harian
          </h2>
          <span className="text-[11px] font-bold text-slate-400">3 Des 2026</span>
        </div>

        <div className="space-y-3">
          {d1.pickup_schedules.map((sch) => {
            const tps = d3.master_tps.find((t) => t.tps_id === sch.tps_id);
            const primaryCat = sch.categories[0] || 'organik';
            const estM3 = convertKgToVolumeM3(
              sch.estimated_kg,
              primaryCat,
              d3.density_factors
            );
            const badge = statusBadge[sch.status];

            return (
              <div
                key={sch.schedule_id}
                className={`p-3.5 rounded-xl border space-y-2.5 ${
                  sch.status === 'terlambat'
                    ? 'border-red-300 bg-red-50/30'
                    : 'border-slate-200 bg-slate-50/70'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-extrabold text-slate-900">
                      {tps?.name || sch.tps_id}
                    </p>
                    <p className="text-xs text-slate-600 flex items-center gap-1.5 mt-0.5">
                      <Truck className="w-3.5 h-3.5 text-[#0F766E]" />
                      <span className="font-mono font-bold">{sch.truck_rfid}</span> •{' '}
                      {sch.driver_name}
                    </p>
                  </div>
                  <span className={`text-[10px] font-extrabold px-2 py-1 rounded-full ${badge.style}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 text-xs bg-white p-2.5 rounded-lg border border-slate-200/80 tabular-nums">
                  <div>
                    <span className="text-slate-500">Target Jam: </span>
                    <strong className="text-slate-900">{sch.target_time}</strong>
                    {sch.status === 'terlambat' && sch.delay_minutes && (
                      <span className="text-red-600 font-bold ml-1">
                        (+{sch.delay_minutes} mnt)
                      </span>
                    )}
                  </div>
                  <div>
                    <span className="text-slate-500">Estimasi: </span>
                    <strong className="text-slate-900">
                      {sch.estimated_kg} kg ({estM3.toFixed(1)} m³)
                    </strong>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {sch.categories.map((c) => (
                      <span
                        key={c}
                        className={`text-[10px] font-bold px-2 py-0.5 rounded border ${CATEGORY_MAP[c].badgeClass}`}
                      >
                        {CATEGORY_MAP[c].label}
                      </span>
                    ))}
                  </div>

                  {sch.status !== 'selesai' && (
                    <div className="flex gap-1.5">
                      {sch.status !== 'sedang_diangkut' && (
                        <button
                          type="button"
                          onClick={() => updateScheduleStatus(sch.schedule_id, 'sedang_diangkut')}
                          className="min-h-[42px] px-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-xs inline-flex items-center gap-1"
                        >
                          <Play className="w-3.5 h-3.5" /> Mulai Angkut
                        </button>
                      )}
                      {sch.status === 'sedang_diangkut' && (
                        <button
                          type="button"
                          onClick={() => updateScheduleStatus(sch.schedule_id, 'selesai')}
                          className="min-h-[42px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs inline-flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Selesai
                        </button>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Simulated WhatsApp / Push Notification Log Preview */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-emerald-600" />
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
            Pratinjau Log Push / WhatsApp Petugas
          </h3>
        </div>

        <div className="space-y-2">
          {waLogs.map((w) => (
            <div
              key={w.alert_id}
              className="p-3 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-xs space-y-1"
            >
              <div className="flex items-center justify-between text-[10px] text-emerald-800 font-bold">
                <span>Ke: {w.wa_recipient}</span>
                <span className="tabular-nums">{w.created_at.slice(11, 16)} WIB</span>
              </div>
              <p className="font-mono text-[11px] text-slate-800 leading-relaxed">{w.wa_preview}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
