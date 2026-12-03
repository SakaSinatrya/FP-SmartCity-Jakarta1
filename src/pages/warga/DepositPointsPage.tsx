import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronDown, PlusCircle, Recycle, TrendingUp } from 'lucide-react';
import { WargaPointSummaryCard } from '../../components/warga/WargaPointSummaryCard';
import { usePwaDevicePreset } from '../../components/layout/MobilePwaShell';
import { CATEGORY_MAP, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';
import { formatDecimalId, formatIntegerId } from '../../utils/formatters';

export const DepositPointsPage: React.FC = () => {
  const devicePreset = usePwaDevicePreset();
  const isTablet = devicePreset === 'tablet';
  const d1 = useSmartWasteStore((s) => s.d1);
  const d2 = useSmartWasteStore((s) => s.d2);
  const recordWasteDeposit = useSmartWasteStore((s) => s.recordWasteDeposit);

  const [category, setCategory] = useState<WasteCategory>('anorganik');
  const [weightInput, setWeightInput] = useState<string>('2.5');
  const [showRwTrend, setShowRwTrend] = useState<boolean>(false);

  const profile = d2.citizen_profile;

  const myRwStats = useMemo(
    () =>
      d1.rw_compliance.find(
        (r) => r.rw_label === profile.rw_code && r.kelurahan === profile.kelurahan
      ) || d1.rw_compliance[1],
    [d1.rw_compliance, profile.rw_code, profile.kelurahan]
  );

  const rwPctNum =
    myRwStats.total_rumah_rw > 0
      ? (myRwStats.jumlah_rumah_memilah / myRwStats.total_rumah_rw) * 100
      : 62.0;

  const parsedWeight = Math.max(0.1, Number(weightInput) || 0);
  const estimatedPoints = Math.round(parsedWeight * CATEGORY_MAP[category].pointsPerKg);

  const recentDeposits = useMemo(() => d2.waste_deposits.slice(0, 5), [d2.waste_deposits]);

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedWeight <= 0) return;

    const unitName =
      category === 'b3'
        ? 'Drop-Box B3 RW 04'
        : category === 'residu'
        ? 'Pos Pilah RW 04'
        : profile.bank_sampah_unit || 'BSU Cempaka Bersih RW 04';

    recordWasteDeposit({
      category,
      weight_kg: parsedWeight,
      bank_sampah_unit: unitName,
    });
  };

  return (
    <div className="space-y-4">
      <div className={`grid gap-4 ${isTablet ? 'grid-cols-2 items-start' : 'grid-cols-1'}`}>
        {/* Shared Point Summary Card */}
        <WargaPointSummaryCard showRedeemButton />

        {/* Kepatuhan Rumah Memilah Card (with collapsible monthly trend) */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-xs text-slate-500">Kepatuhan Rumah Memilah</p>
            <h3 className="text-sm font-bold text-slate-900">
              {myRwStats.rw_label} {myRwStats.kelurahan} • {formatDecimalId(rwPctNum)}%
            </h3>
          </div>
          <span className="text-xs font-semibold text-emerald-700 tabular-nums shrink-0">
            {myRwStats.jumlah_rumah_memilah}/{myRwStats.total_rumah_rw} KK
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all"
            style={{ width: `${Math.min(100, rwPctNum)}%` }}
          />
        </div>

        <button
          type="button"
          aria-expanded={showRwTrend}
          onClick={() => setShowRwTrend((v) => !v)}
          className="w-full pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600 hover:text-slate-900 cursor-pointer"
        >
          <span className="inline-flex items-center gap-1.5">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            <span>
              Kategori tertinggi:{' '}
              <strong className="text-[#0F766E]">
                {CATEGORY_MAP[myRwStats.best_category].label}
              </strong>
            </span>
          </span>
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-500">
            <span>Tren 5 bln</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${showRwTrend ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </span>
        </button>

        {showRwTrend && (
          <div className="grid grid-cols-5 gap-1.5 pt-1 tabular-nums">
            {myRwStats.monthly_trend.map((m) => (
              <div
                key={m.month}
                className="py-1.5 px-1 rounded-lg bg-slate-50 border border-slate-200/60 text-center"
              >
                <p className="text-[10px] text-slate-400">{m.month}</p>
                <p className="text-xs font-bold text-slate-800">{formatDecimalId(m.pct, 0)}%</p>
              </div>
            ))}
          </div>
        )}
        </div>
      </div>

      {/* Catat Setoran Terpilah — 2x2 Grid (4 Categories including Residu) */}
      <form
        onSubmit={handleDepositSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5"
      >
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <PlusCircle className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <span>Catat Setoran Terpilah</span>
        </h3>

        <div className="grid grid-cols-2 gap-2.5">
          {WASTE_CATEGORIES.map((meta) => {
            const active = category === meta.key;
            const displayLabel = meta.key === 'b3' ? 'B3' : meta.label;

            return (
              <button
                key={meta.key}
                type="button"
                onClick={() => setCategory(meta.key)}
                style={{
                  borderColor: active ? meta.colorHex : undefined,
                  backgroundColor: active ? `${meta.colorHex}12` : undefined,
                }}
                className={`min-h-[68px] p-3 rounded-xl border-2 text-left transition-colors flex flex-col justify-between cursor-pointer ${
                  active ? '' : 'border-slate-200 bg-white hover:bg-slate-50/60'
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-900">{displayLabel}</span>
                  <span
                    className="text-[11px] font-bold tabular-nums"
                    style={{ color: meta.colorHex }}
                  >
                    +{meta.pointsPerKg} /kg
                  </span>
                </div>
                <p className="text-[10px] text-slate-500 mt-1">
                  {meta.examples.split(',')[0]}
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-end">
          <div>
            <label
              htmlFor="deposit-weight"
              className="block text-xs font-medium text-slate-600 mb-1"
            >
              Berat (kg)
            </label>
            <input
              id="deposit-weight"
              aria-label="Berat setoran sampah dalam kilogram"
              type="number"
              step="0.1"
              min="0.2"
              max="100"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 font-bold text-sm text-slate-900 tabular-nums focus:outline-none focus:border-[#0F766E]"
            />
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-right tabular-nums">
            <p className="text-[10px] font-medium text-emerald-700">Estimasi Poin</p>
            <p className="text-base font-bold text-emerald-800">
              +{formatIntegerId(estimatedPoints)} poin
            </p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Recycle className="w-4 h-4" aria-hidden="true" />
          <span>Simpan Setoran</span>
        </button>
      </form>

      {/* Latest 5 Deposits + Lihat Semua -> */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Riwayat Setoran</h3>
          <Link
            to="/warga/riwayat-setoran"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className="space-y-2">
          {recentDeposits.map((dep) => {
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
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1 truncate">
                    {dep.bank_sampah_unit} • {dep.timestamp.slice(0, 10)}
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
      </div>
    </div>
  );
};
