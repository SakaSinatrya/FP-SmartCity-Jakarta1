import React from 'react';
import {
  BellRing,
  CheckCircle2,
  Clock,
  MessageSquare,
  Play,
  Truck,
} from 'lucide-react';
import { CATEGORY_MAP, convertKgToVolumeM3 } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { ScheduleStatus } from '../../types';

export const SchedulePage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const updateScheduleStatus = useSmartWasteStore((s) => s.updateScheduleStatus);
  const acknowledgeAlert = useSmartWasteStore((s) => s.acknowledgeAlert);

  const statusBadge: Record<ScheduleStatus, { label: string; style: string }> = {
    terlambat: { label: 'Terlambat', style: 'bg-red-600 text-white' },
    sedang_diangkut: { label: 'Diangkut', style: 'bg-blue-600 text-white' },
    terjadwal: { label: 'Terjadwal', style: 'bg-amber-50 text-amber-800 border border-amber-200' },
    selesai: { label: 'Selesai', style: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  };

  const priorityAlerts = d1.alerts.filter((a) => !a.acknowledged);
  const waLogs = d1.alerts.filter((a) => Boolean(a.wa_preview)).slice(0, 3);

  return (
    <div className="space-y-4">
      {/* Priority Alerts */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <BellRing className="w-4 h-4 text-red-600" aria-hidden="true" />
            <span>Peringatan Lapangan</span>
          </h2>
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {priorityAlerts.length} aktif
          </span>
        </div>

        {priorityAlerts.length === 0 ? (
          <div className="p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
            <span>Semua peringatan sudah ditindaklanjuti.</span>
          </div>
        ) : (
          <div className="space-y-2.5">
            {priorityAlerts.map((al) => (
              <div
                key={al.alert_id}
                className={`p-3.5 rounded-xl border ${
                  al.severity === 'critical'
                    ? 'bg-red-50/50 border-red-200'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <div className="flex items-center justify-between text-[11px] text-slate-500 mb-1">
                  <span className="font-mono font-semibold">{al.tps_id}</span>
                  <span className="tabular-nums">{al.created_at.slice(11, 16)} WIB</span>
                </div>
                <p className="text-xs font-bold text-slate-900">{al.title}</p>
                <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">{al.message}</p>

                <button
                  type="button"
                  onClick={() => acknowledgeAlert(al.alert_id, 'PTG-01')}
                  className="mt-3 w-full min-h-[44px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>Tandai Ditindaklanjuti</span>
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Daily Pickup Schedule */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Jadwal Pengangkutan</span>
          </h2>
          <span className="text-xs text-slate-500">Hari ini</span>
        </div>

        <div className="space-y-3">
          {d1.pickup_schedules.map((sch) => {
            const tps = d3.master_tps.find((t) => t.tps_id === sch.tps_id);
            const primaryCat = sch.categories[0] || 'organik';
            const estM3 = convertKgToVolumeM3(sch.estimated_kg, primaryCat, d3.density_factors);
            const badge = statusBadge[sch.status];

            return (
              <div
                key={sch.schedule_id}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {tps?.name || sch.tps_id}
                    </p>
                    <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                      <Truck className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                      <span className="font-mono font-semibold text-slate-700">
                        {sch.truck_rfid}
                      </span>{' '}
                      • {sch.driver_name}
                    </p>
                  </div>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${badge.style}`}>
                    {badge.label}
                  </span>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                  <span>
                    Target <strong className="text-slate-900">{sch.target_time}</strong>
                    {sch.status === 'terlambat' && sch.delay_minutes && (
                      <span className="text-red-600 font-semibold ml-1">
                        (+{sch.delay_minutes} mnt)
                      </span>
                    )}
                  </span>
                  <span className="font-semibold text-slate-800">
                    {sch.estimated_kg} kg ({estM3.toFixed(1)} m³)
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap gap-1">
                    {sch.categories.map((c) => (
                      <span
                        key={c}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${CATEGORY_MAP[c].badgeClass}`}
                      >
                        {CATEGORY_MAP[c].label}
                      </span>
                    ))}
                  </div>

                  {sch.status !== 'selesai' && (
                    <div>
                      {sch.status !== 'sedang_diangkut' ? (
                        <button
                          type="button"
                          onClick={() => updateScheduleStatus(sch.schedule_id, 'sedang_diangkut')}
                          className="min-h-[40px] px-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" /> Mulai
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => updateScheduleStatus(sch.schedule_id, 'selesai')}
                          className="min-h-[40px] px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Selesai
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

      {/* WhatsApp Notification Preview */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
        <h3 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
          <MessageSquare className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          <span>Notifikasi WhatsApp Terkirim</span>
        </h3>

        <div className="space-y-2">
          {waLogs.map((w) => (
            <div
              key={w.alert_id}
              className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200/70 text-xs space-y-1"
            >
              <div className="flex items-center justify-between text-[11px] text-emerald-800 font-medium">
                <span>{w.wa_recipient}</span>
                <span className="tabular-nums">{w.created_at.slice(11, 16)} WIB</span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed">{w.wa_preview}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
