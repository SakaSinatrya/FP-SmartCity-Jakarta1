import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Clock,
  FileSpreadsheet,
  Filter,
  Radio,
  Recycle,
  Scale,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { CategoryDonutChart } from '../../components/charts/CategoryDonutChart';
import { VolumeTrendChart } from '../../components/charts/VolumeTrendChart';
import { CATEGORY_MAP, convertKgToVolumeM3 } from '../../data/wasteMapping';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types/smartWaste';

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

  // Today's KPI & vs Yesterday comparison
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

    return {
      todayTotalKg,
      todayVolumeM3,
      deltaPct,
      todayByCat,
    };
  }, [d1.daily_history, activeTpsIds, latestDate, prevDate, d3.density_factors]);

  // Composition across selected range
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
    return ((rangeTotalsByCat.organik + rangeTotalsByCat.anorganik + rangeTotalsByCat.b3) / total) * 100;
  }, [rangeTotalsByCat]);

  // Capacity breakdown across the 3 TPS
  const tpsStatusCards = useMemo(() => {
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

      return {
        tps,
        weights: w,
        currentKg,
        currentM3,
        pct,
        level,
        node,
      };
    });
  }, [filteredTpsList, d1.current_tps_weights, d3.density_factors, d3.device_nodes]);

  const statusCounts = useMemo(() => {
    return {
      normal: tpsStatusCards.filter((c) => c.level === 'normal').length,
      warning: tpsStatusCards.filter((c) => c.level === 'warning').length,
      critical: tpsStatusCards.filter((c) => c.level === 'critical').length,
    };
  }, [tpsStatusCards]);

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
        {/* KPI 1: Total Timbulan Hari Ini */}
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

        {/* KPI 2: Proporsi Sampah Terpilah */}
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

        {/* KPI 3: Status Kapasitas TPS */}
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

        {/* KPI 4: Peringatan Aktif & Laporan Warga */}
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
              Tiket warga aktif: <strong className="text-slate-800">{openCitizenReportsCount}</strong>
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
          <CategoryDonutChart
            totalsKg={rangeTotalsByCat}
            densityFactors={d3.density_factors}
          />
        </div>
      </div>

      {/* Real-Time Status Cards of the 3 Pilot TPS */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Status Real-Time Stasiun Timbang TPS Uji Coba
            </h2>
            <p className="text-xs text-slate-500">
              Akumulasi muatan saat ini di lantai TPS sebelum diangkut truk compactor Sudin LH
            </p>
          </div>
          <Link
            to="/dashboard/rekap-format6"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-[#0F766E] border border-teal-200 text-xs font-bold hover:bg-teal-100 transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4" /> Buka Rekap RW & Format 6
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {tpsStatusCards.map(({ tps, weights, currentKg, currentM3, pct, level, node }) => {
            const barColor =
              level === 'critical'
                ? 'bg-[#DC2626]'
                : level === 'warning'
                ? 'bg-[#D97706]'
                : 'bg-[#16A34A]';

            const badgeStyle =
              level === 'critical'
                ? 'bg-red-100 text-red-800 border-red-200'
                : level === 'warning'
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-emerald-100 text-emerald-800 border-emerald-200';

            const badgeText =
              level === 'critical'
                ? 'KRITIS ≥95% / TELAT ANGKUT'
                : level === 'warning'
                ? 'WASPADA ≥80%'
                : 'NORMAL (<80%)';

            return (
              <div
                key={tps.tps_id}
                className={`bg-white rounded-2xl border p-5 shadow-sm transition-all ${
                  level === 'critical'
                    ? 'border-red-300 ring-1 ring-red-200'
                    : level === 'warning'
                    ? 'border-amber-300'
                    : 'border-[#E2E8F0]'
                }`}
              >
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-mono font-bold text-slate-500">
                        {tps.tps_id}
                      </span>
                      <span className="text-slate-300">•</span>
                      <span className="text-[11px] font-semibold text-slate-600">
                        Kec. {tps.kecamatan}
                      </span>
                    </div>
                    <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">{tps.name}</h3>
                    <p className="text-[11px] text-slate-500">
                      Cakupan: {tps.rw_coverage.join(', ')} ({tps.kelurahan})
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-1 rounded-full border shrink-0 ${badgeStyle}`}
                  >
                    {badgeText}
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-baseline justify-between text-xs mb-1 tabular-nums">
                    <span className="font-extrabold text-slate-900 text-sm">
                      {pct.toFixed(1)}% Terisi
                    </span>
                    <span className="text-slate-600 font-semibold">
                      {currentKg.toLocaleString('id-ID')} / {tps.max_capacity_kg.toLocaleString('id-ID')} kg (
                      {currentM3.toFixed(1)} m³)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                      style={{ width: `${Math.min(100, pct)}%` }}
                    />
                  </div>
                </div>

                {/* Mini 4 Category Breakdown */}
                <div className="grid grid-cols-4 gap-1.5 mb-3 text-center tabular-nums">
                  {(['organik', 'anorganik', 'b3', 'residu'] as WasteCategory[]).map((cat) => {
                    const meta = CATEGORY_MAP[cat];
                    return (
                      <div
                        key={cat}
                        className="p-1.5 rounded-lg bg-slate-50 border border-slate-200/70"
                      >
                        <p className="text-[10px] font-bold" style={{ color: meta.colorHex }}>
                          {meta.shortLabel}
                        </p>
                        <p className="text-xs font-extrabold text-slate-800">{weights[cat]} kg</p>
                      </div>
                    );
                  })}
                </div>

                {/* Sensor Heartbeat Footer */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <Radio
                      className={`w-3.5 h-3.5 ${
                        offlineMode || node?.status === 'buffering'
                          ? 'text-amber-600'
                          : 'text-emerald-600'
                      }`}
                    />
                    <span>
                      {node?.device_id}:{' '}
                      <strong
                        className={
                          offlineMode || node?.status === 'buffering'
                            ? 'text-amber-700'
                            : 'text-emerald-700'
                        }
                      >
                        {offlineMode || node?.status === 'buffering'
                          ? 'Local Buffering'
                          : `Online (${node?.rssi_dbm} dBm)`}
                      </strong>
                    </span>
                  </span>
                  <span className="tabular-nums">
                    Timbang: {tps.last_weighed_at.slice(11, 16)} WIB
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom Split: Live Alerts Feed (F6 / F4) & Recent LoRaWAN Weighing Log (FR 3) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* Live Alerts Feed */}
        <div className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span>Panel Peringatan Dini & Deteksi Anomali (F4 & F6)</span>
              </h3>
              <p className="text-xs text-slate-500">
                Notifikasi otomatis ambang kapasitas, keterlambatan rit, & indikasi pencampuran
              </p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 tabular-nums">
              {unacknowledgedCount} Aktif
            </span>
          </div>

          <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
            {activeAlerts.map((alert) => {
              const isCrit = alert.severity === 'critical';
              return (
                <div
                  key={alert.alert_id}
                  className={`p-3.5 rounded-xl border transition-all ${
                    alert.acknowledged
                      ? 'bg-slate-50 border-slate-200 opacity-75'
                      : isCrit
                      ? 'bg-red-50/60 border-red-200'
                      : 'bg-amber-50/60 border-amber-200'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                            isCrit ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'
                          }`}
                        >
                          {alert.type.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-slate-500">
                          {alert.tps_id}
                        </span>
                        <span className="text-[11px] text-slate-400 tabular-nums">
                          • {alert.created_at.slice(11, 16)} WIB
                        </span>
                      </div>
                      <p className="text-xs font-extrabold text-slate-900">{alert.title}</p>
                      <p className="text-xs text-slate-600 leading-relaxed">{alert.message}</p>
                    </div>

                    {alert.acknowledged ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Ditindaklanjuti
                      </span>
                    ) : (
                      <button
                        onClick={() => acknowledgeAlert(alert.alert_id, 'USR-PMP-01')}
                        className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold shrink-0 transition-colors"
                      >
                        Tandai Ditindaklanjuti
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Weighing Logs Table (FR 3 Traceability) */}
        <div className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">
                Log Pelacakan Timbangan Masuk TPS Terkini (FR 3)
              </h3>
              <p className="text-xs text-slate-500">
                Rekaman telemetri LoRaWAN per gerobak/truk RFID beserta status validasi Ingest
              </p>
            </div>
            <Link
              to="/admin"
              className="text-xs font-bold text-[#0F766E] hover:underline"
            >
              Uji Simulator IoT →
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-[11px] font-bold uppercase text-slate-400">
                  <th className="py-2 pr-2">Waktu</th>
                  <th className="py-2 px-2">TPS & Armada</th>
                  <th className="py-2 px-2">Kategori</th>
                  <th className="py-2 px-2 text-right">Berat / Vol</th>
                  <th className="py-2 pl-2 text-right">Status Ingest</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {recentWeighings.map((log) => {
                  const cat = CATEGORY_MAP[log.category];
                  const isValid = log.validation_status === 'valid';
                  return (
                    <tr key={log.id} className="hover:bg-slate-50/80">
                      <td className="py-2.5 pr-2 whitespace-nowrap">
                        <p className="font-bold text-slate-800">
                          {log.timestamp_device.slice(11, 16)} WIB
                        </p>
                        <p className="text-[10px] font-mono text-slate-400">#{log.frame_counter}</p>
                      </td>
                      <td className="py-2.5 px-2">
                        <p className="font-bold text-slate-800">{log.tps_id}</p>
                        <p className="text-[11px] font-mono text-slate-500">{log.vehicle_rfid}</p>
                      </td>
                      <td className="py-2.5 px-2">
                        <span
                          className={`inline-block text-[11px] font-bold px-2 py-0.5 rounded border ${cat.badgeClass}`}
                        >
                          {cat.label}
                        </span>
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        <p className="font-extrabold text-slate-900">{log.weight_kg.toFixed(1)} kg</p>
                        <p className="text-[10px] text-slate-500">{log.volume_m3.toFixed(3)} m³</p>
                      </td>
                      <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                        {isValid ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {log.was_buffered ? 'VALID (SYNC BUFFER)' : 'VALID'}
                          </span>
                        ) : (
                          <span
                            title={log.rejection_reason}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-red-50 text-red-700 border border-red-200"
                          >
                            DITOLAK ({log.validation_status.replace('rejected_', '').toUpperCase()})
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};
