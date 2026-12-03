import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowUpRight,
  BellRing,
  Clock,
  Filter,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CategoryDonutChart } from '../../components/dashboard/CategoryDonutChart';
import { LiveAlertsPanel } from '../../components/dashboard/LiveAlertsPanel';
import { RecentWeighingTable } from '../../components/dashboard/RecentWeighingTable';
import {
  TpsStatusCardGrid,
  TpsStatusCardItem,
} from '../../components/dashboard/TpsStatusCardGrid';
import { VolumeTrendChart } from '../../components/dashboard/VolumeTrendChart';
import { convertKgToVolumeM3 } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';

export const OverviewPage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const acknowledgeAlert = useSmartWasteStore((s) => s.acknowledgeAlert);

  const [rangeDays, setRangeDays] = useState<1 | 7 | 14>(7);
  const [kecamatanFilter, setKecamatanFilter] = useState<'ALL' | 'Cempaka Putih' | 'Kemayoran'>(
    'ALL'
  );
  const [tpsFilter, setTpsFilter] = useState<string>('ALL');

  const filteredTpsList = useMemo(() => {
    return d3.master_tps.filter((t) => {
      if (kecamatanFilter !== 'ALL' && t.kecamatan !== kecamatanFilter) return false;
      if (tpsFilter !== 'ALL' && t.tps_id !== tpsFilter) return false;
      return true;
    });
  }, [d3.master_tps, kecamatanFilter, tpsFilter]);

  const activeTpsIds = useMemo(
    () => new Set(filteredTpsList.map((t) => t.tps_id)),
    [filteredTpsList]
  );

  const allSortedDates = useMemo(
    () => Array.from(new Set(d1.daily_history.map((h) => h.date))).sort(),
    [d1.daily_history]
  );

  const latestDate = allSortedDates[allSortedDates.length - 1] || '2026-12-03';
  const prevDate = allSortedDates[allSortedDates.length - 2] || '2026-12-02';

  const selectedDates = useMemo(
    () => new Set(allSortedDates.slice(-rangeDays)),
    [allSortedDates, rangeDays]
  );

  const filteredHistory = useMemo(() => {
    return d1.daily_history.filter(
      (h) => activeTpsIds.has(h.tps_id) && selectedDates.has(h.date)
    );
  }, [d1.daily_history, activeTpsIds, selectedDates]);

  const todayStats = useMemo(() => {
    const todayRows = d1.daily_history.filter(
      (h) => activeTpsIds.has(h.tps_id) && h.date === latestDate
    );
    const yesterdayRows = d1.daily_history.filter(
      (h) => activeTpsIds.has(h.tps_id) && h.date === prevDate
    );

    const sumCat = (rows: typeof todayRows): Record<WasteCategory, number> =>
      rows.reduce(
        (acc, r) => ({
          organik: acc.organik + r.organik_kg,
          anorganik: acc.anorganik + r.anorganik_kg,
          b3: acc.b3 + r.b3_kg,
          residu: acc.residu + r.residu_kg,
        }),
        { organik: 0, anorganik: 0, b3: 0, residu: 0 }
      );

    const todayByCat = sumCat(todayRows);
    const yestByCat = sumCat(yesterdayRows);

    const todayTotalKg =
      todayByCat.organik + todayByCat.anorganik + todayByCat.b3 + todayByCat.residu;
    const yestTotalKg =
      yestByCat.organik + yestByCat.anorganik + yestByCat.b3 + yestByCat.residu || 1;

    const todayVolumeM3 =
      convertKgToVolumeM3(todayByCat.organik, 'organik', d3.density_factors) +
      convertKgToVolumeM3(todayByCat.anorganik, 'anorganik', d3.density_factors) +
      convertKgToVolumeM3(todayByCat.b3, 'b3', d3.density_factors) +
      convertKgToVolumeM3(todayByCat.residu, 'residu', d3.density_factors);

    const deltaPct = ((todayTotalKg - yestTotalKg) / yestTotalKg) * 100;

    return { todayTotalKg, todayVolumeM3, deltaPct };
  }, [d1.daily_history, activeTpsIds, latestDate, prevDate, d3.density_factors]);

  const rangeTotalsByCat = useMemo(() => {
    return filteredHistory.reduce(
      (acc, r) => ({
        organik: acc.organik + r.organik_kg,
        anorganik: acc.anorganik + r.anorganik_kg,
        b3: acc.b3 + r.b3_kg,
        residu: acc.residu + r.residu_kg,
      }),
      { organik: 0, anorganik: 0, b3: 0, residu: 0 }
    );
  }, [filteredHistory]);

  const sortedPercentage = useMemo(() => {
    const total =
      rangeTotalsByCat.organik +
      rangeTotalsByCat.anorganik +
      rangeTotalsByCat.b3 +
      rangeTotalsByCat.residu;
    if (total <= 0) return 0;
    return (
      ((rangeTotalsByCat.organik + rangeTotalsByCat.anorganik + rangeTotalsByCat.b3) / total) * 100
    );
  }, [rangeTotalsByCat]);

  const tpsStatusCards = useMemo<TpsStatusCardItem[]>(() => {
    return filteredTpsList.map((tps) => {
      const w = d1.current_tps_weights[tps.tps_id] || {
        organik: 0,
        anorganik: 0,
        b3: 0,
        residu: 0,
      };
      const currentKg = w.organik + w.anorganik + w.b3 + w.residu;
      const currentM3 =
        convertKgToVolumeM3(w.organik, 'organik', d3.density_factors) +
        convertKgToVolumeM3(w.anorganik, 'anorganik', d3.density_factors) +
        convertKgToVolumeM3(w.b3, 'b3', d3.density_factors) +
        convertKgToVolumeM3(w.residu, 'residu', d3.density_factors);
      const pct = (currentKg / tps.max_capacity_kg) * 100;
      const node = d3.device_nodes.find((n) => n.tps_id === tps.tps_id);

      let level: 'normal' | 'warning' | 'critical' = 'normal';
      if (pct >= tps.critical_threshold_pct) level = 'critical';
      else if (pct >= tps.warning_threshold_pct) level = 'warning';

      return { tps, weights: w, currentKg, currentM3, pct, level, node };
    });
  }, [filteredTpsList, d1.current_tps_weights, d3.density_factors, d3.device_nodes]);

  const statusCounts = useMemo(
    () => ({
      normal: tpsStatusCards.filter((c) => c.level === 'normal').length,
      warning: tpsStatusCards.filter((c) => c.level === 'warning').length,
      critical: tpsStatusCards.filter((c) => c.level === 'critical').length,
    }),
    [tpsStatusCards]
  );

  const activeAlerts = useMemo(
    () => d1.alerts.filter((a) => activeTpsIds.has(a.tps_id)),
    [d1.alerts, activeTpsIds]
  );

  const unacknowledgedCount = activeAlerts.filter((a) => !a.acknowledged).length;
  const openCitizenReportsCount = d1.citizen_reports_anonymized.filter(
    (r) => activeTpsIds.has(r.tps_id) && r.status !== 'selesai'
  ).length;

  const recentWeighings = useMemo(
    () => d1.tps_weighing_logs.filter((l) => activeTpsIds.has(l.tps_id)).slice(0, 6),
    [d1.tps_weighing_logs, activeTpsIds]
  );

  return (
    <div className="space-y-6">
      {/* Top Header & Global Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              <Clock className="w-3 h-3" /> Diperbarui 2 menit lalu • Target ≤15 menit
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 tabular-nums">
              <Activity className="w-3 h-3" /> Uptime {d3.gateway.uptime_30d_pct}% • Target ≥99%
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
              <ShieldCheck className="w-3 h-3" /> Galat Load Cell C3 ≤ ±2%
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Pemantauan Volume, Komposisi & Peringatan Dini TPS
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Kota Administrasi Jakarta Pusat (Pilot Kec. Cempaka Putih & Kec. Kemayoran) • Data
            Operasional Anonim (D1)
          </p>
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" />
            <select
              value={kecamatanFilter}
              onChange={(e) => {
                setKecamatanFilter(e.target.value as 'ALL' | 'Cempaka Putih' | 'Kemayoran');
                setTpsFilter('ALL');
              }}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none"
            >
              <option value="ALL">Semua Kecamatan (2)</option>
              <option value="Cempaka Putih">Kec. Cempaka Putih</option>
              <option value="Kemayoran">Kec. Kemayoran</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs">
            <select
              value={tpsFilter}
              onChange={(e) => setTpsFilter(e.target.value)}
              className="bg-transparent font-semibold text-slate-700 focus:outline-none"
            >
              <option value="ALL">Semua TPS Uji Coba (3 TPS)</option>
              {d3.master_tps.map((t) => (
                <option key={t.tps_id} value={t.tps_id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-xs">
            {(
              [
                { val: 1, label: 'Hari Ini' },
                { val: 7, label: '7 Hari' },
                { val: 14, label: '14 Hari' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.val}
                onClick={() => setRangeDays(opt.val)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  rangeDays === opt.val
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* 4 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              Total Timbulan Hari Ini
            </span>
            <div className="w-9 h-9 rounded-xl bg-teal-50 text-[#0F766E] flex items-center justify-center">
              <Scale className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-extrabold text-slate-900">
              {todayStats.todayTotalKg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg
            </span>
            <span className="text-xs font-bold text-slate-500">
              ({(todayStats.todayTotalKg / 1000).toFixed(2)} ton)
            </span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-teal-800 bg-teal-50 px-2 py-0.5 rounded tabular-nums">
              ≈ {todayStats.todayVolumeM3.toFixed(2)} m³
            </span>
            <span
              className={`font-bold tabular-nums ${
                todayStats.deltaPct >= 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {todayStats.deltaPct >= 0 ? '+' : ''}
              {todayStats.deltaPct.toFixed(1)}% vs kemarin
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              Proporsi Sampah Terpilah
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Recycle className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-extrabold text-emerald-700">
              {sortedPercentage.toFixed(1)}%
            </span>
            <span className="text-xs font-medium text-slate-500">Org + Ano + B3</span>
          </div>
          <div className="mt-2.5">
            <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
              <div
                className="h-full bg-emerald-500 rounded-full"
                style={{ width: `${Math.min(100, sortedPercentage)}%` }}
              />
            </div>
            <p className="text-[11px] text-slate-500 mt-1.5 flex justify-between">
              <span>Reduksi beban Bantargebang</span>
              <strong className="text-slate-700">Target Pilot ≥70%</strong>
            </p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              Status Kapasitas {tpsStatusCards.length} TPS
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Truck className="w-5 h-5" />
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 tabular-nums">
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-center">
              <p className="text-lg font-extrabold text-emerald-700">{statusCounts.normal}</p>
              <p className="text-[10px] font-bold text-emerald-800">Normal</p>
            </div>
            <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-center">
              <p className="text-lg font-extrabold text-amber-700">{statusCounts.warning}</p>
              <p className="text-[10px] font-bold text-amber-800">Waspada</p>
            </div>
            <div className="p-2 rounded-xl bg-red-50 border border-red-200 text-center">
              <p className="text-lg font-extrabold text-red-700">{statusCounts.critical}</p>
              <p className="text-[10px] font-bold text-red-800">Kritis ≥95%</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
              Peringatan & Laporan Aktif
            </span>
            <div className="w-9 h-9 rounded-xl bg-red-50 text-red-600 flex items-center justify-center">
              <BellRing className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-extrabold text-red-600">{unacknowledgedCount}</span>
            <span className="text-xs font-semibold text-slate-600">peringatan belum ditangani</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Tiket warga aktif:{' '}
              <strong className="text-slate-800">{openCitizenReportsCount}</strong>
            </span>
            <Link
              to="/dashboard/rekap-format6"
              className="inline-flex items-center gap-0.5 font-bold text-[#0F766E] hover:underline"
            >
              Ekspor Format 6 <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Charts Row */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-7">
          <VolumeTrendChart history={filteredHistory} densityFactors={d3.density_factors} />
        </div>
        <div className="xl:col-span-5">
          <CategoryDonutChart totalsKg={rangeTotalsByCat} densityFactors={d3.density_factors} />
        </div>
      </div>

      {/* Real-Time Status Cards of the 3 Pilot TPS */}
      <TpsStatusCardGrid cards={tpsStatusCards} offlineMode={offlineMode} />

      {/* Bottom Split: Live Alerts Feed & Recent Weighing Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-6">
          <LiveAlertsPanel
            alerts={activeAlerts}
            unacknowledgedCount={unacknowledgedCount}
            onAcknowledge={(id) => acknowledgeAlert(id, 'USR-PMP-01')}
          />
        </div>
        <div className="xl:col-span-6">
          <RecentWeighingTable logs={recentWeighings} />
        </div>
      </div>
    </div>
  );
};
