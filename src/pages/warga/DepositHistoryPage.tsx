import React, { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Coins, Scale } from 'lucide-react';
import { CollapsibleSection } from '../../components/common/CollapsibleSection';
import { usePwaDevicePreset } from '../../components/layout/MobilePwaShell';
import { CATEGORY_MAP, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';
import {
  formatDecimalId,
  formatIntegerId,
  getJakartaTimestamp,
  INDONESIAN_MONTHS,
} from '../../utils/formatters';

type QuickPeriod = 'hari_ini' | 'minggu_ini' | 'bulan_ini' | 'arsip';

export const DepositHistoryPage: React.FC = () => {
  const devicePreset = usePwaDevicePreset();
  const deposits = useSmartWasteStore((s) => s.d2.waste_deposits);

  const [quickPeriod, setQuickPeriod] = useState<QuickPeriod>('bulan_ini');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('2026');
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | WasteCategory>('ALL');

  const todayRuntime = getJakartaTimestamp().slice(0, 10);

  const handleQuickPeriod = (p: QuickPeriod) => {
    setQuickPeriod(p);
    if (p === 'hari_ini' || p === 'minggu_ini') {
      setSelectedMonth('12');
      setSelectedYear('2026');
    } else if (p === 'bulan_ini') {
      setSelectedMonth('12');
      setSelectedYear('2026');
    } else {
      setSelectedMonth('ALL');
      setSelectedYear('2026');
    }
  };

  const filteredDeposits = useMemo(() => {
    return deposits.filter((dep) => {
      if (selectedCategory !== 'ALL' && dep.category !== selectedCategory) {
        return false;
      }

      const dateStr = dep.timestamp.slice(0, 10);
      const yearStr = dateStr.slice(0, 4);
      const monthNum = String(Number(dateStr.slice(5, 7)));

      if (quickPeriod === 'hari_ini') {
        return dateStr === '2026-12-03' || dateStr === todayRuntime;
      }
      if (quickPeriod === 'minggu_ini') {
        return dateStr >= '2026-11-27';
      }
      if (quickPeriod === 'bulan_ini') {
        return (yearStr === '2026' && monthNum === '12') || dateStr === todayRuntime;
      }

      // 'arsip' mode using dropdowns
      if (selectedYear !== 'ALL' && yearStr !== selectedYear) return false;
      if (selectedMonth !== 'ALL' && monthNum !== selectedMonth) return false;
      return true;
    });
  }, [deposits, quickPeriod, selectedMonth, selectedYear, selectedCategory, todayRuntime]);

  const summary = useMemo(() => {
    const byCat: Record<WasteCategory, number> = {
      organik: 0,
      anorganik: 0,
      b3: 0,
      residu: 0,
    };
    let totalKg = 0;
    let totalPoints = 0;

    filteredDeposits.forEach((d) => {
      byCat[d.category] += d.weight_kg;
      totalKg += d.weight_kg;
      totalPoints += d.points_earned;
    });

    return { byCat, totalKg, totalPoints };
  }, [filteredDeposits]);

  const donutData = useMemo(() => {
    const denom = summary.totalKg > 0 ? summary.totalKg : 1;
    return WASTE_CATEGORIES.map((cat) => {
      const kg = Number(summary.byCat[cat.key].toFixed(1));
      const pct = (kg / denom) * 100;
      return {
        key: cat.key,
        name: cat.key === 'b3' ? 'B3' : cat.label,
        kg,
        pct,
        color: cat.colorHex,
      };
    });
  }, [summary]);

  const barTrendData = useMemo(() => {
    const groupByMonth = quickPeriod === 'arsip' && selectedMonth === 'ALL';
    const bucketMap = new Map<
      string,
      {
        sortKey: string;
        label: string;
        Organik: number;
        Anorganik: number;
        B3: number;
        Residu: number;
      }
    >();

    filteredDeposits.forEach((dep) => {
      const dateStr = dep.timestamp.slice(0, 10);
      const yr = dateStr.slice(2, 4);
      const moIdx = Number(dateStr.slice(5, 7)) - 1;
      const moShort = INDONESIAN_MONTHS[moIdx]?.short || dateStr.slice(5, 7);

      const sortKey = groupByMonth ? dateStr.slice(0, 7) : dateStr;
      const label = groupByMonth
        ? `${moShort} '${yr}`
        : `${dateStr.slice(8, 10)}/${dateStr.slice(5, 7)}`;

      const cur = bucketMap.get(sortKey) || {
        sortKey,
        label,
        Organik: 0,
        Anorganik: 0,
        B3: 0,
        Residu: 0,
      };

      if (dep.category === 'organik') cur.Organik = Number((cur.Organik + dep.weight_kg).toFixed(1));
      if (dep.category === 'anorganik')
        cur.Anorganik = Number((cur.Anorganik + dep.weight_kg).toFixed(1));
      if (dep.category === 'b3') cur.B3 = Number((cur.B3 + dep.weight_kg).toFixed(1));
      if (dep.category === 'residu') cur.Residu = Number((cur.Residu + dep.weight_kg).toFixed(1));

      bucketMap.set(sortKey, cur);
    });

    return Array.from(bucketMap.values()).sort((a, b) => a.sortKey.localeCompare(b.sortKey));
  }, [filteredDeposits, quickPeriod, selectedMonth]);

  return (
    <div className="space-y-4">
      {/* Period & Category Filter Card */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Filter Riwayat Setoran</h2>

        {/* Quick Period Tabs */}
        <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
          {(
            [
              { id: 'hari_ini', label: 'Hari Ini' },
              { id: 'minggu_ini', label: 'Minggu Ini' },
              { id: 'bulan_ini', label: 'Bulan Ini' },
              { id: 'arsip', label: 'Arsip' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleQuickPeriod(tab.id)}
              className={`py-1.5 px-1 rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                quickPeriod === tab.id
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Month, Year & Category Dropdowns */}
        <div className="grid grid-cols-3 gap-2 text-xs">
          <div>
            <label htmlFor="dep-month" className="block text-[11px] text-slate-500 mb-1">
              Bulan
            </label>
            <select
              id="dep-month"
              aria-label="Pilih bulan arsip setoran"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setQuickPeriod('arsip');
              }}
              className="w-full px-2 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 cursor-pointer"
            >
              <option value="ALL">Semua Bulan</option>
              {INDONESIAN_MONTHS.map((m) => (
                <option key={m.value} value={String(m.value)}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dep-year" className="block text-[11px] text-slate-500 mb-1">
              Tahun
            </label>
            <select
              id="dep-year"
              aria-label="Pilih tahun arsip setoran"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setQuickPeriod('arsip');
              }}
              className="w-full px-2 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 cursor-pointer"
            >
              <option value="ALL">Semua Tahun</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>

          <div>
            <label htmlFor="dep-cat" className="block text-[11px] text-slate-500 mb-1">
              Kategori
            </label>
            <select
              id="dep-cat"
              aria-label="Filter kategori sampah setoran"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as 'ALL' | WasteCategory)}
              className="w-full px-2 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 cursor-pointer"
            >
              <option value="ALL">Semua</option>
              <option value="organik">Organik</option>
              <option value="anorganik">Anorganik</option>
              <option value="b3">B3</option>
              <option value="residu">Residu</option>
            </select>
          </div>
        </div>
      </div>

      {/* Period Summary Metrics */}
      <div className="grid grid-cols-2 gap-3 tabular-nums">
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Total Berat</span>
            <Scale className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          </div>
          <p className="text-xl font-bold text-slate-900">
            {formatDecimalId(summary.totalKg)}{' '}
            <span className="text-xs font-medium text-slate-500">kg</span>
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/80 p-4">
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span>Poin Diperoleh</span>
            <Coins className="w-4 h-4 text-amber-500" aria-hidden="true" />
          </div>
          <p className="text-xl font-bold text-emerald-700">
            +{formatIntegerId(summary.totalPoints)}{' '}
            <span className="text-xs font-medium text-slate-500">poin</span>
          </p>
        </div>
      </div>

      {/* Mini Dashboard Charts (Collapsible) */}
      <CollapsibleSection title="Ringkasan Grafik Setoran" defaultOpen>
        {filteredDeposits.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            Tidak ada data setoran pada filter periode ini.
          </p>
        ) : (
          <div
            className={`pt-2 gap-5 grid ${
              devicePreset === 'tablet' ? 'grid-cols-2 items-center' : 'grid-cols-1'
            }`}
          >
            {/* Donut Chart: Composition */}
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-slate-700">Komposisi Jenis Sampah</p>
              <div className="grid grid-cols-12 items-center gap-2">
                <div className="col-span-5 h-[140px]">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={donutData.filter((d) => d.kg > 0)}
                        dataKey="kg"
                        nameKey="name"
                        cx="50%"
                        cy="50%"
                        innerRadius={34}
                        outerRadius={56}
                        paddingAngle={2}
                      >
                        {donutData
                          .filter((d) => d.kg > 0)
                          .map((entry) => (
                            <Cell key={entry.key} fill={entry.color} stroke="none" />
                          ))}
                      </Pie>
                      <Tooltip
                        formatter={(val: number) => [`${formatDecimalId(val)} kg`, 'Berat']}
                        contentStyle={{
                          borderRadius: '10px',
                          border: '1px solid #E2E8F0',
                          fontSize: '11px',
                        }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="col-span-7 space-y-1.5 tabular-nums">
                  {donutData.map((d) => (
                    <div
                      key={d.key}
                      className="flex items-center justify-between text-[11px] px-2 py-1 rounded-lg bg-slate-50"
                    >
                      <span className="flex items-center gap-1.5 font-medium text-slate-700">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: d.color }}
                        />
                        {d.name}
                      </span>
                      <span className="font-semibold text-slate-900">
                        {formatDecimalId(d.kg)} kg ({formatDecimalId(d.pct, 0)}%)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Stacked Bar Chart: Trend */}
            <div className="space-y-2 pt-2 border-t border-slate-100 sm:border-t-0">
              <p className="text-xs font-semibold text-slate-700">Tren Berat Setoran (kg)</p>
              <div className="h-[175px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barTrendData} margin={{ top: 6, right: 4, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                    <XAxis
                      dataKey="label"
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      axisLine={{ stroke: '#CBD5E1' }}
                      tickLine={false}
                    />
                    <YAxis
                      tick={{ fontSize: 10, fill: '#64748B' }}
                      axisLine={false}
                      tickLine={false}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${formatDecimalId(val)} kg`]}
                      contentStyle={{
                        borderRadius: '10px',
                        border: '1px solid #E2E8F0',
                        fontSize: '11px',
                      }}
                    />
                    <Bar dataKey="Organik" stackId="a" fill="#10B981" />
                    <Bar dataKey="Anorganik" stackId="a" fill="#2563EB" />
                    <Bar dataKey="B3" stackId="a" fill="#DC2626" />
                    <Bar dataKey="Residu" stackId="a" fill="#64748B" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </CollapsibleSection>

      {/* Complete Filtered Deposit List (Collapsible) */}
      <CollapsibleSection
        title="Daftar Transaksi Setoran"
        badge={`${filteredDeposits.length}`}
        defaultOpen
      >
        {filteredDeposits.length === 0 ? (
          <p className="text-xs text-slate-400 py-4 text-center">
            Tidak ditemukan riwayat setoran sesuai filter.
          </p>
        ) : (
          <div className="space-y-2 pt-2">
            {filteredDeposits.map((dep) => {
              const cat = CATEGORY_MAP[dep.category];
              return (
                <div
                  key={dep.deposit_id}
                  className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50 flex items-center justify-between gap-2 text-xs tabular-nums"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${cat.badgeClass}`}
                      >
                        {cat.key === 'b3' ? 'B3' : cat.label}
                      </span>
                      <span className="font-bold text-slate-900">
                        {formatDecimalId(dep.weight_kg)} kg
                      </span>
                      <span className="text-[11px] font-mono text-slate-400">
                        • {dep.deposit_id}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 truncate">
                      {dep.bank_sampah_unit} • {dep.timestamp.slice(0, 10)}{' '}
                      {dep.timestamp.slice(11, 16)}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold shrink-0 ${
                      dep.points_earned > 0 ? 'text-emerald-700' : 'text-slate-500'
                    }`}
                  >
                    +{formatIntegerId(dep.points_earned)} poin
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </CollapsibleSection>
    </div>
  );
};
