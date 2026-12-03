import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpRight,
  BellRing,
  Filter,
  Recycle,
  Scale,
  Truck,
} from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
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
      {/* Clean Page Header & Global Filters */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Pemantauan Sampah TPS
          </h1>
          <InfoTooltip
            align="left"
            size="md"
            label="Informasi kesegaran data, akurasi sensor, dan privasi"
            title="Parameter Layanan & Data"
            content={
              <>
                <p>Diperbarui 2 menit lalu (target kesegaran data ≤15 menit).</p>
                <p>Ketersediaan jaringan 30 hari: {d3.gateway.uptime_30d_pct}% (target ≥99%).</p>
                <p>Akurasi kalibrasi timbangan ≤ ±2% (rentang 0,5 – 500 kg).</p>
                <p>
                  Seluruh angka operasional bersifat agregat anonim sesuai UU No. 27/2022 (UU PDP).
                </p>
              </>
            }
          />
        </div>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
            <Filter className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
            <select
              aria-label="Filter Kecamatan"
              value={kecamatanFilter}
              onChange={(e) => {
                setKecamatanFilter(e.target.value as 'ALL' | 'Cempaka Putih' | 'Kemayoran');
                setTpsFilter('ALL');
              }}
              className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua Kecamatan</option>
              <option value="Cempaka Putih">Cempaka Putih</option>
              <option value="Kemayoran">Kemayoran</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs">
            <select
              aria-label="Filter Stasiun TPS"
              value={tpsFilter}
              onChange={(e) => setTpsFilter(e.target.value)}
              className="bg-transparent font-medium text-slate-700 focus:outline-none cursor-pointer"
            >
              <option value="ALL">Semua TPS (3)</option>
              {d3.master_tps.map((t) => (
                <option key={t.tps_id} value={t.tps_id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-white text-xs">
            {(
              [
                { val: 1, label: 'Hari Ini' },
                { val: 7, label: '7 Hari' },
                { val: 14, label: '14 Hari' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.val}
                type="button"
                onClick={() => setRangeDays(opt.val)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  rangeDays === opt.val
                    ? 'bg-[#0F766E] text-white'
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
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Timbulan Hari Ini</span>
            <Scale className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-slate-900">
              {todayStats.todayTotalKg.toLocaleString('id-ID', { maximumFractionDigits: 1 })} kg
            </span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs tabular-nums">
            <span className="font-medium text-teal-800">
              ≈ {todayStats.todayVolumeM3.toFixed(2)} m³
            </span>
            <span
              className={`font-semibold ${
                todayStats.deltaPct >= 0 ? 'text-amber-700' : 'text-emerald-700'
              }`}
            >
              {todayStats.deltaPct >= 0 ? '+' : ''}
              {todayStats.deltaPct.toFixed(1)}% vs kemarin
            </span>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Proporsi Terpilah</span>
            <Recycle className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-emerald-700">
              {sortedPercentage.toFixed(1)}%
            </span>
            <span className="text-xs text-slate-400">Target ≥70%</span>
          </div>
          <div className="mt-3 w-full h-1.5 rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-500 rounded-full"
              style={{ width: `${Math.min(100, sortedPercentage)}%` }}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Status TPS</span>
            <Truck className="w-4 h-4 text-amber-600" aria-hidden="true" />
          </div>
          <div className="grid grid-cols-3 gap-2 tabular-nums text-center">
            <div className="py-1.5 rounded-xl bg-emerald-50">
              <p className="text-lg font-bold text-emerald-700">{statusCounts.normal}</p>
              <p className="text-[10px] font-medium text-emerald-800">Normal</p>
            </div>
            <div className="py-1.5 rounded-xl bg-amber-50">
              <p className="text-lg font-bold text-amber-700">{statusCounts.warning}</p>
              <p className="text-[10px] font-medium text-amber-800">Waspada</p>
            </div>
            <div className="py-1.5 rounded-xl bg-red-50">
              <p className="text-lg font-bold text-red-700">{statusCounts.critical}</p>
              <p className="text-[10px] font-medium text-red-800">Kritis</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs font-medium text-slate-500">Peringatan Aktif</span>
            <BellRing className="w-4 h-4 text-red-600" aria-hidden="true" />
          </div>
          <div className="flex items-baseline gap-2 tabular-nums">
            <span className="text-2xl font-bold text-red-600">{unacknowledgedCount}</span>
            <span className="text-xs text-slate-500">perlu ditindaklanjuti</span>
          </div>
          <div className="mt-2.5 flex items-center justify-between text-xs">
            <span className="text-slate-500">
              Laporan warga: <strong className="text-slate-800">{openCitizenReportsCount}</strong>
            </span>
            <Link
              to="/dashboard/rekap-format6"
              className="inline-flex items-center gap-0.5 font-semibold text-[#0F766E] hover:underline"
            >
              Ekspor <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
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

      {/* Real-Time Status Cards of TPS */}
      <TpsStatusCardGrid cards={tpsStatusCards} offlineMode={offlineMode} />

      {/* Bottom Split: Live Alerts & Recent Weighings */}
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
