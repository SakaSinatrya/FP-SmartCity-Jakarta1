import React, { useMemo, useState } from 'react';
import {
  Award,
  Building,
  Coins,
  Gift,
  PlusCircle,
  Recycle,
  TrendingUp,
} from 'lucide-react';
import { BANK_SAMPAH_CATALOG, CATEGORY_MAP } from '../../data/wasteMapping';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types/smartWaste';

export const DepositPointsPage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d2 = useSmartWasteStore((s) => s.d2);
  const recordWasteDeposit = useSmartWasteStore((s) => s.recordWasteDeposit);
  const redeemPoints = useSmartWasteStore((s) => s.redeemPoints);

  const [category, setCategory] = useState<Exclude<WasteCategory, 'residu'>>('anorganik');
  const [weightInput, setWeightInput] = useState<string>('3.5');
  const [showCatalog, setShowCatalog] = useState<boolean>(false);

  const profile = d2.citizen_profile;

  const totalDepositedKg = useMemo(
    () => d2.waste_deposits.reduce((sum, dep) => sum + dep.weight_kg, 0),
    [d2.waste_deposits]
  );

  const myRwStats = useMemo(
    () =>
      d1.rw_compliance.find(
        (r) => r.rw_label === profile.rw_code && r.kelurahan === profile.kelurahan
      ) || d1.rw_compliance[1],
    [d1.rw_compliance, profile.rw_code, profile.kelurahan]
  );

  const rwPct =
    myRwStats.total_rumah_rw > 0
      ? ((myRwStats.jumlah_rumah_memilah / myRwStats.total_rumah_rw) * 100).toFixed(1)
      : '62.0';

  const parsedWeight = Math.max(0.1, Number(weightInput) || 0);
  const estimatedPoints = Math.round(parsedWeight * CATEGORY_MAP[category].pointsPerKg);

  const handleDepositSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parsedWeight <= 0) return;
    recordWasteDeposit({
      category,
      weight_kg: parsedWeight,
      bank_sampah_unit:
        category === 'b3' ? 'Drop-Box B3 Sudin LH RW 04' : 'BSU Cempaka Bersih RW 04',
    });
  };

  return (
    <div className="space-y-4">
      {/* Bank Sampah Balance Card (D2 Personal Store) */}
      <div className="rounded-2xl bg-gradient-to-br from-[#0F766E] to-[#1E3A8A] text-white p-5 shadow-md space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider font-bold text-teal-200">
              Buku Tabungan Bank Sampah [D2 — PRB]
            </p>
            <h2 className="text-base font-extrabold mt-0.5">{profile.display_name}</h2>
            <p className="text-xs text-teal-100">
              {profile.rw_code} Kel. {profile.kelurahan} • {profile.phone_masked}
            </p>
          </div>
          <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center">
            <Award className="w-5 h-5 text-amber-300" />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-1 tabular-nums">
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <p className="text-[11px] text-teal-100">Saldo Poin Insentif</p>
            <p className="text-2xl font-extrabold text-amber-300 flex items-center gap-1.5 mt-0.5">
              <Coins className="w-5 h-5" />
              {profile.points_balance.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white/10 border border-white/15">
            <p className="text-[11px] text-teal-100">Total Sampah Disetor</p>
            <p className="text-2xl font-extrabold text-white mt-0.5">
              {totalDepositedKg.toFixed(1)} <span className="text-sm font-bold">kg</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCatalog((v) => !v)}
          className="w-full py-2.5 px-3 rounded-xl bg-white text-[#0F766E] font-extrabold text-xs flex items-center justify-center gap-1.5 shadow-sm"
        >
          <Gift className="w-4 h-4" />
          <span>
            {showCatalog ? 'Tutup Katalog Penukaran Poin' : 'Tukar Poin Insentif Bank Sampah'}
          </span>
        </button>
      </div>

      {/* Collapsible Reward Catalog */}
      {showCatalog && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
            Katalog Insentif Warga Memilah (Smart Economy)
          </h3>
          {BANK_SAMPAH_CATALOG.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-extrabold text-slate-900">{item.title}</p>
                <p className="text-[11px] text-slate-500">{item.provider}</p>
              </div>
              <button
                type="button"
                onClick={() => redeemPoints(item.title, item.pointsCost)}
                className="px-3 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-xs shrink-0 tabular-nums"
              >
                {item.pointsCost} Poin
              </button>
            </div>
          ))}
        </div>
      )}

      {/* RW Sorting Compliance Summary Card (F9 — Rumah Memilah) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
              Kepatuhan Pemilahan RW (F9)
            </span>
            <h3 className="text-sm font-extrabold text-slate-900 mt-1 flex items-center gap-1.5">
              <Building className="w-4 h-4 text-[#0F766E]" />
              <span>
                {myRwStats.rw_label} {myRwStats.kelurahan} — {rwPct}% Rumah Memilah
              </span>
            </h3>
          </div>
          <span className="text-xs font-extrabold text-emerald-700 tabular-nums">
            {myRwStats.jumlah_rumah_memilah}/{myRwStats.total_rumah_rw} KK
          </span>
        </div>

        {/* Progress Bar */}
        <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full transition-all"
            style={{ width: `${Math.min(100, Number(rwPct))}%` }}
          />
        </div>

        {/* Mini Monthly Compliance Trend Bars */}
        <div className="grid grid-cols-5 gap-2 pt-1 tabular-nums">
          {myRwStats.monthly_trend.map((m) => (
            <div
              key={m.month}
              className="p-2 rounded-lg bg-slate-50 border border-slate-200/80 text-center"
            >
              <p className="text-[10px] font-bold text-slate-400">{m.month}</p>
              <p className="text-xs font-extrabold text-slate-800">{m.pct}%</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-100">
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" /> Kategori Terbaik RW:
          </span>
          <strong className="uppercase text-[#0F766E]">
            {CATEGORY_MAP[myRwStats.best_category].label}
          </strong>
        </div>
      </div>

      {/* Record New Sorted Waste Deposit Form (F8) */}
      <form
        onSubmit={handleDepositSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3"
      >
        <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-1.5">
          <PlusCircle className="w-4 h-4 text-[#0F766E]" /> Catat Setoran Sampah Terpilah Baru
        </h3>

        <div className="grid grid-cols-3 gap-2">
          {(['organik', 'anorganik', 'b3'] as const).map((catKey) => {
            const meta = CATEGORY_MAP[catKey];
            const active = category === catKey;
            return (
              <button
                key={catKey}
                type="button"
                onClick={() => setCategory(catKey)}
                style={{
                  borderColor: active ? meta.colorHex : undefined,
                  backgroundColor: active ? `${meta.colorHex}15` : undefined,
                }}
                className={`min-h-[58px] p-2 rounded-xl border-2 text-center transition-all ${
                  active ? 'font-extrabold' : 'border-slate-200 bg-slate-50'
                }`}
              >
                <p className="text-xs font-extrabold text-slate-900">{meta.label.split(' ')[0]}</p>
                <p className="text-[10px] font-bold" style={{ color: meta.colorHex }}>
                  +{meta.pointsPerKg} poin/kg
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-end">
          <div>
            <label className="block text-xs font-bold text-slate-600 mb-1">Berat Setoran (kg)</label>
            <input
              type="number"
              step="0.1"
              min="0.2"
              max="100"
              value={weightInput}
              onChange={(e) => setWeightInput(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-300 font-extrabold text-sm text-slate-900 tabular-nums"
            />
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-right tabular-nums">
            <p className="text-[10px] font-bold text-emerald-700 uppercase">Estimasi Poin</p>
            <p className="text-base font-extrabold text-emerald-800">+{estimatedPoints} Poin</p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-xs flex items-center justify-center gap-1.5"
        >
          <Recycle className="w-4 h-4" />
          <span>Simpan Setoran ke Bank Sampah RW</span>
        </button>
      </form>

      {/* Deposit History List */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-2.5">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600">
          Riwayat Setoran Terpilah Saya ({d2.waste_deposits.length})
        </h3>
        <div className="space-y-2">
          {d2.waste_deposits.slice(0, 6).map((dep) => {
            const cat = CATEGORY_MAP[dep.category];
            return (
              <div
                key={dep.deposit_id}
                className="p-3 rounded-xl border border-slate-200 bg-slate-50/70 flex items-center justify-between text-xs tabular-nums"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-extrabold px-2 py-0.5 rounded border ${cat.badgeClass}`}
                    >
                      {cat.label}
                    </span>
                    <span className="font-extrabold text-slate-900">{dep.weight_kg} kg</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {dep.bank_sampah_unit} • {dep.timestamp.slice(0, 10)}
                  </p>
                </div>
                <span className="text-sm font-extrabold text-emerald-700">
                  +{dep.points_earned} poin
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
