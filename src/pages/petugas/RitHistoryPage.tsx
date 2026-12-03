import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Scale, Truck } from 'lucide-react';
import { usePwaDevicePreset } from '../../components/layout/MobilePwaShell';
import { CATEGORY_MAP } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { formatDecimalId, getJakartaTimestamp } from '../../utils/formatters';

type RitPeriod = 'hari_ini' | 'minggu_ini' | 'bulan_ini';
type RitStatusFilter = 'all' | 'verified' | 'mismatch_flagged';

const SHORT_TRUCK_LABELS: Record<string, string> = {
  'TRK-JP-01': 'TRK-JP-01 — Rahmat',
  'TRK-JP-02': 'TRK-JP-02 — Dedi',
  'TRK-JP-03': 'TRK-JP-03 — Suryadi',
};

export const RitHistoryPage: React.FC = () => {
  const devicePreset = usePwaDevicePreset();
  const isTablet = devicePreset === 'tablet';

  const rits = useSmartWasteStore((s) => s.d1.rit_handovers);
  const masterTps = useSmartWasteStore((s) => s.d3.master_tps);

  const [period, setPeriod] = useState<RitPeriod>('bulan_ini');
  const [statusFilter, setStatusFilter] = useState<RitStatusFilter>('all');

  const todayRuntime = getJakartaTimestamp().slice(0, 10);

  const tpsNameById = useMemo(
    () => new Map(masterTps.map((t) => [t.tps_id, t.name])),
    [masterTps]
  );

  const filteredRits = useMemo(() => {
    return rits.filter((rit) => {
      if (statusFilter !== 'all' && rit.status !== statusFilter) return false;

      const dateStr = rit.timestamp.slice(0, 10);
      if (period === 'hari_ini') {
        return dateStr === '2026-12-03' || dateStr === todayRuntime;
      }
      if (period === 'minggu_ini') {
        return dateStr >= '2026-11-27';
      }
      // bulan_ini: last 30 days (Nov–Des 2026)
      return dateStr >= '2026-11-01';
    });
  }, [rits, period, statusFilter, todayRuntime]);

  const summary = useMemo(() => {
    const totalRits = filteredRits.length;
    const totalWeightKg = filteredRits.reduce((sum, r) => sum + r.handover_weight_kg, 0);
    const anomalyCount = filteredRits.filter((r) => r.status === 'mismatch_flagged').length;
    return { totalRits, totalWeightKg, anomalyCount };
  }, [filteredRits]);

  return (
    <div className="space-y-4">
      {/* Period & Status Filters */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="grid grid-cols-3 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
          {(
            [
              { id: 'hari_ini', label: 'Hari Ini' },
              { id: 'minggu_ini', label: 'Minggu Ini' },
              { id: 'bulan_ini', label: 'Bulan Ini' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setPeriod(tab.id)}
              className={`py-1.5 px-2 rounded-lg font-semibold transition-colors cursor-pointer ${
                period === tab.id
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'verified', label: 'Terverifikasi' },
              { id: 'mismatch_flagged', label: 'Selisih/Anomali' },
            ] as const
          ).map((st) => (
            <button
              key={st.id}
              type="button"
              onClick={() => setStatusFilter(st.id)}
              className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer ${
                statusFilter === st.id
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {st.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Summary KPI Cards */}
      <div className="grid grid-cols-3 gap-2.5 tabular-nums">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 text-center">
          <p className="text-[11px] text-slate-500">Total Rit</p>
          <p className="text-xl font-bold text-slate-900 mt-0.5">{summary.totalRits}</p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 text-center">
          <p className="text-[11px] text-slate-500">Total Berat</p>
          <p className="text-lg font-bold text-[#0F766E] mt-0.5">
            {formatDecimalId(summary.totalWeightKg, 0)}{' '}
            <span className="text-[11px] font-medium text-slate-500">kg</span>
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-slate-200/80 p-3.5 text-center">
          <p className="text-[11px] text-slate-500">Anomali</p>
          <p
            className={`text-xl font-bold mt-0.5 ${
              summary.anomalyCount > 0 ? 'text-red-600' : 'text-emerald-700'
            }`}
          >
            {summary.anomalyCount}
          </p>
        </div>
      </div>

      {/* Rit Archive Cards */}
      {filteredRits.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-6 text-center text-xs text-slate-400">
          Tidak ada catatan rit pada filter yang dipilih.
        </div>
      ) : (
        <div className={`grid gap-3 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {filteredRits.map((rit) => {
            const cat = CATEGORY_MAP[rit.category];
            const flagged = rit.status === 'mismatch_flagged';
            const tpsName = tpsNameById.get(rit.tps_id) || rit.tps_id;

            return (
              <div
                key={rit.id}
                className={`bg-white rounded-2xl border p-4 space-y-2.5 text-xs ${
                  flagged ? 'border-red-200 bg-red-50/20' : 'border-slate-200/80'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 text-[11px] text-slate-500 tabular-nums">
                      <span className="font-mono font-semibold text-slate-800">{rit.id}</span>
                      <span>•</span>
                      <span>
                        {rit.timestamp.slice(0, 10)} {rit.timestamp.slice(11, 16)}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-slate-900 mt-0.5 truncate">{tpsName}</p>
                  </div>

                  <span
                    className={`inline-flex items-center gap-1 text-[10.5px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      flagged ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {flagged ? (
                      <>
                        <AlertTriangle className="w-3 h-3" aria-hidden="true" />
                        <span>Selisih/Anomali</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                        <span>Terverifikasi</span>
                      </>
                    )}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                    <Truck className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
                    <span className="font-mono text-[11px] font-semibold text-slate-800">
                      {SHORT_TRUCK_LABELS[rit.truck_rfid] || rit.truck_rfid}
                    </span>
                  </span>
                  <span
                    className={`text-[10.5px] font-semibold px-2 py-0.5 rounded border ${cat.badgeClass}`}
                  >
                    {cat.key === 'b3' ? 'B3' : cat.label}
                  </span>
                </div>

                <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/70 grid grid-cols-3 gap-2 text-center tabular-nums">
                  <div>
                    <p className="text-[10px] text-slate-500">Tercatat TPS</p>
                    <p className="font-bold text-slate-800">
                      {formatDecimalId(rit.expected_weight_kg)} kg
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Serah-Terima</p>
                    <p className="font-bold text-slate-900">
                      {formatDecimalId(rit.handover_weight_kg)} kg
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-slate-500">Selisih</p>
                    <p
                      className={`font-bold ${
                        Math.abs(rit.variance_pct) > 5 ? 'text-red-600' : 'text-emerald-700'
                      }`}
                    >
                      {rit.variance_pct > 0 ? '+' : ''}
                      {formatDecimalId(rit.variance_pct, 2)}%
                    </p>
                  </div>
                </div>

                {flagged && rit.mismatch_reason && (
                  <p className="text-[11px] text-red-700 bg-red-50 px-2.5 py-1.5 rounded-lg flex items-start gap-1.5">
                    <Scale className="w-3.5 h-3.5 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{rit.mismatch_reason}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
