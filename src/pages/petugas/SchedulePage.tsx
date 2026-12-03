import React, { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  BellRing,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  MapPin,
  Play,
  Truck,
} from 'lucide-react';
import { CollapsibleSection } from '../../components/common/CollapsibleSection';
import { usePwaDevicePreset } from '../../components/layout/MobilePwaShell';
import { CATEGORY_MAP, convertKgToVolumeM3, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenIssueType, ScheduleStatus } from '../../types';
import { formatDecimalId } from '../../utils/formatters';

type QuickFilter = 'all' | 'Cempaka Putih' | 'Kemayoran' | 'mine';

const SHORT_TRUCK_LABELS: Record<string, string> = {
  'TRK-JP-01': 'TRK-JP-01 — Rahmat',
  'TRK-JP-02': 'TRK-JP-02 — Dedi',
  'TRK-JP-03': 'TRK-JP-03 — Suryadi',
};

const MY_ASSIGNED_TRUCKS = new Set(['TRK-JP-01', 'TRK-JP-02']);

const ISSUE_LABELS: Record<CitizenIssueType, string> = {
  tumpukan_sampah: 'Tumpukan Sampah di TPS',
  buang_liar: 'Pembuangan Sampah Liar',
  telat_angkut: 'Keterlambatan Pengangkutan',
};

export const SchedulePage: React.FC = () => {
  const navigate = useNavigate();
  const devicePreset = usePwaDevicePreset();
  const isTablet = devicePreset === 'tablet';

  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const updateScheduleStatus = useSmartWasteStore((s) => s.updateScheduleStatus);
  const startHandoverFromSchedule = useSmartWasteStore((s) => s.startHandoverFromSchedule);
  const acknowledgeAlert = useSmartWasteStore((s) => s.acknowledgeAlert);
  const updateCitizenReportStatus = useSmartWasteStore((s) => s.updateCitizenReportStatus);

  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');

  const tpsById = useMemo(
    () => new Map(d3.master_tps.map((t) => [t.tps_id, t])),
    [d3.master_tps]
  );

  const matchesFilter = (tpsId: string, truckRfid?: string) => {
    const tps = tpsById.get(tpsId);
    if (quickFilter === 'Cempaka Putih') return tps?.kecamatan === 'Cempaka Putih';
    if (quickFilter === 'Kemayoran') return tps?.kecamatan === 'Kemayoran';
    if (quickFilter === 'mine') {
      if (truckRfid) return MY_ASSIGNED_TRUCKS.has(truckRfid);
      return tps?.kecamatan === 'Cempaka Putih';
    }
    return true;
  };

  const priorityAlerts = useMemo(
    () => d1.alerts.filter((a) => !a.acknowledged && matchesFilter(a.tps_id)),
    [d1.alerts, quickFilter, tpsById]
  );

  const filteredSchedules = useMemo(
    () => d1.pickup_schedules.filter((s) => matchesFilter(s.tps_id, s.truck_rfid)),
    [d1.pickup_schedules, quickFilter, tpsById]
  );

  // Tugas Laporan Warga: tickets with status 'diverifikasi' or 'diproses'
  const citizenTasks = useMemo(
    () =>
      d1.citizen_reports_anonymized.filter(
        (r) => (r.status === 'diverifikasi' || r.status === 'diproses') && matchesFilter(r.tps_id)
      ),
    [d1.citizen_reports_anonymized, quickFilter, tpsById]
  );

  const statusBadge: Record<ScheduleStatus, { label: string; style: string }> = {
    terlambat: { label: 'Terlambat', style: 'bg-red-600 text-white' },
    sedang_diangkut: { label: 'Sedang Diangkut', style: 'bg-blue-600 text-white' },
    terjadwal: { label: 'Terjadwal', style: 'bg-amber-50 text-amber-800 border border-amber-200' },
    selesai: { label: 'Selesai', style: 'bg-emerald-50 text-emerald-700 border border-emerald-200' },
  };

  const handleProceedToHandover = (sch: (typeof d1.pickup_schedules)[number]) => {
    startHandoverFromSchedule({
      scheduleId: sch.schedule_id,
      tpsId: sch.tps_id,
      truckRfid: sch.truck_rfid,
      category: sch.categories[0] || 'organik',
    });
    navigate('/petugas');
  };

  return (
    <div className="space-y-4">
      {/* Quick Filter Chips */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {(
          [
            { id: 'all', label: 'Semua TPS' },
            { id: 'Cempaka Putih', label: 'Cempaka Putih' },
            { id: 'Kemayoran', label: 'Kemayoran' },
            { id: 'mine', label: 'Armada Saya' },
          ] as const
        ).map((chip) => (
          <button
            key={chip.id}
            type="button"
            onClick={() => setQuickFilter(chip.id)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
              quickFilter === chip.id
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Compact Priority Alerts */}
      <CollapsibleSection
        title="Peringatan Lapangan"
        badge={`${priorityAlerts.length} aktif`}
        defaultOpen
      >
        {priorityAlerts.length === 0 ? (
          <div className="mt-2 p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Semua peringatan sudah ditindaklanjuti.</span>
          </div>
        ) : (
          <div className={`grid gap-2.5 pt-2 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {priorityAlerts.map((al) => (
              <div
                key={al.alert_id}
                className={`p-3 rounded-xl border ${
                  al.severity === 'critical'
                    ? 'bg-red-50/50 border-red-200'
                    : 'bg-amber-50/50 border-amber-200'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500">
                      <BellRing
                        className={`w-3 h-3 shrink-0 ${
                          al.severity === 'critical' ? 'text-red-600' : 'text-amber-600'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="font-mono font-semibold">{al.tps_id}</span>
                      <span>•</span>
                      <span className="tabular-nums">{al.created_at.slice(11, 16)}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 mt-1">{al.title}</p>
                  </div>

                  {/* Compact Corner Action Button */}
                  <button
                    type="button"
                    onClick={() => acknowledgeAlert(al.alert_id, 'PTG-01')}
                    className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold shrink-0 cursor-pointer transition-colors"
                  >
                    Tindak Lanjuti
                  </button>
                </div>
                <p className="text-[11px] text-slate-600 mt-1.5 leading-relaxed">{al.message}</p>
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>

      {/* Daily Pickup Schedule (Connected to Serah-Terima) */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Jadwal Pengangkutan</span>
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {filteredSchedules.length} jadwal
          </span>
        </div>

        <div className={`grid gap-3 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {filteredSchedules.map((sch) => {
            const tps = tpsById.get(sch.tps_id);
            const tpsWeights = d1.current_tps_weights[sch.tps_id] || {
              organik: 0,
              anorganik: 0,
              b3: 0,
              residu: 0,
            };
            const primaryCat = sch.categories[0] || 'organik';
            const estM3 = convertKgToVolumeM3(sch.estimated_kg, primaryCat, d3.density_factors);
            const badge = statusBadge[sch.status];

            return (
              <div
                key={sch.schedule_id}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {tps?.name || sch.tps_id}
                      </p>
                      <p className="text-xs text-slate-500 flex items-center gap-1.5 mt-0.5">
                        <Truck className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
                        <span className="font-mono font-semibold text-slate-700 truncate">
                          {SHORT_TRUCK_LABELS[sch.truck_rfid] || sch.truck_rfid}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full shrink-0 ${badge.style}`}
                    >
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
                      {formatDecimalId(sch.estimated_kg, 0)} kg ({formatDecimalId(estM3, 1)} m³)
                    </span>
                  </div>

                  {/* 4-Category Ready Weight Badges at TPS */}
                  <div className="grid grid-cols-4 gap-1 text-center tabular-nums">
                    {WASTE_CATEGORIES.map((cat) => (
                      <div
                        key={cat.key}
                        className="py-1 px-1 rounded-lg bg-white border border-slate-200/70"
                      >
                        <p className="text-[9px] font-bold" style={{ color: cat.colorHex }}>
                          {cat.shortLabel}
                        </p>
                        <p className="text-[11px] font-bold text-slate-800">
                          {tpsWeights[cat.key]} kg
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Connected Workflow Action Buttons */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/60">
                  <div className="flex flex-wrap gap-1">
                    {sch.categories.map((c) => (
                      <span
                        key={c}
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${CATEGORY_MAP[c].badgeClass}`}
                      >
                        {c === 'b3' ? 'B3' : CATEGORY_MAP[c].label}
                      </span>
                    ))}
                  </div>

                  {sch.status !== 'selesai' && (
                    <div className="shrink-0">
                      {sch.status !== 'sedang_diangkut' ? (
                        <button
                          type="button"
                          onClick={() => updateScheduleStatus(sch.schedule_id, 'sedang_diangkut')}
                          className="min-h-[36px] px-3 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Play className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Mulai</span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleProceedToHandover(sch)}
                          className="min-h-[36px] px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <span>Lanjut Serah-Terima</span>
                          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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

      {/* Tugas Laporan Warga (Synced with Pimpinan & Warga) */}
      <CollapsibleSection
        title="Tugas Laporan Warga"
        badge={`${citizenTasks.length} tugas`}
        defaultOpen
      >
        {citizenTasks.length === 0 ? (
          <div className="mt-2 p-3 rounded-xl bg-slate-50 text-xs text-slate-500 text-center">
            Tidak ada tugas laporan warga aktif pada filter ini.
          </div>
        ) : (
          <div className={`grid gap-2.5 pt-2 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {citizenTasks.map((rep) => {
              const isProcessing = rep.status === 'diproses';
              return (
                <div
                  key={rep.report_id}
                  className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 space-y-2.5 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-mono font-semibold text-slate-700">{rep.report_id}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold ${
                          isProcessing
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-blue-100 text-blue-700'
                        }`}
                      >
                        {isProcessing ? 'Diproses' : 'Diverifikasi'}
                      </span>
                    </div>
                    <p className="text-xs font-bold text-slate-900">
                      {ISSUE_LABELS[rep.issue_type]}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>
                        {rep.rw_code} • {rep.kelurahan} ({rep.tps_id})
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 leading-relaxed pt-0.5">
                      "{rep.description}"
                    </p>
                  </div>

                  <div className="pt-2 border-t border-slate-200/60 flex justify-end">
                    {!isProcessing ? (
                      <button
                        type="button"
                        onClick={() => updateCitizenReportStatus(rep.report_id, 'diproses', 'petugas')}
                        className="px-3 py-1.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tangani</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => updateCitizenReportStatus(rep.report_id, 'selesai', 'petugas')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Tandai Selesai</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>
    </div>
  );
};
