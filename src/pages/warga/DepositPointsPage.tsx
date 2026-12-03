import React, { useMemo, useState } from 'react';
import { Award, Coins, Gift, PlusCircle, Recycle, TrendingUp } from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import { BANK_SAMPAH_CATALOG, CATEGORY_MAP } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';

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
      {/* Bank Sampah Balance Card */}
      <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5">
              <p className="text-xs text-slate-400">Bank Sampah RW</p>
              <InfoTooltip
                tone="dark"
                align="left"
                label="Info perlindungan data tabungan Bank Sampah"
                title="Privasi Akun Warga"
                content={
                  <p>
                    Data profil dan saldo poin hanya dapat dilihat oleh pemilik akun dan disimpan
                    terpisah dari data pemantauan wilayah sesuai UU PDP.
                  </p>
                }
              />
            </div>
            <h2 className="text-base font-bold mt-0.5">{profile.display_name}</h2>
            <p className="text-xs text-slate-400">
              {profile.rw_code} {profile.kelurahan} • {profile.phone_masked}
            </p>
          </div>
          <Award className="w-5 h-5 text-amber-300" aria-hidden="true" />
        </div>

        <div className="grid grid-cols-2 gap-3 tabular-nums">
          <div className="p-3 rounded-xl bg-white/10">
            <p className="text-[11px] text-slate-300">Saldo Poin</p>
            <p className="text-2xl font-bold text-amber-300 flex items-center gap-1.5 mt-0.5">
              <Coins className="w-4 h-4" aria-hidden="true" />
              {profile.points_balance.toLocaleString('id-ID')}
            </p>
          </div>
          <div className="p-3 rounded-xl bg-white/10">
            <p className="text-[11px] text-slate-300">Total Setoran</p>
            <p className="text-2xl font-bold text-white mt-0.5">
              {totalDepositedKg.toFixed(1)} <span className="text-xs font-medium">kg</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowCatalog((v) => !v)}
          className="w-full py-2.5 px-3 rounded-xl bg-white text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Gift className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <span>{showCatalog ? 'Tutup Katalog' : 'Tukar Poin'}</span>
        </button>
      </div>

      {/* Reward Catalog */}
      {showCatalog && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
          <h3 className="text-xs font-bold text-slate-700">Katalog Penukaran</h3>
          {BANK_SAMPAH_CATALOG.map((item) => (
            <div
              key={item.id}
              className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50 flex items-center justify-between gap-2 text-xs"
            >
              <div>
                <p className="font-semibold text-slate-900">{item.title}</p>
                <p className="text-[11px] text-slate-500">{item.provider}</p>
              </div>
              <button
                type="button"
                onClick={() => redeemPoints(item.title, item.pointsCost)}
                className="px-3 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs shrink-0 tabular-nums cursor-pointer"
              >
                {item.pointsCost} poin
              </button>
            </div>
          ))}
        </div>
      )}

      {/* RW Sorting Compliance Summary */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-500">Kepatuhan Rumah Memilah</p>
            <h3 className="text-sm font-bold text-slate-900">
              {myRwStats.rw_label} {myRwStats.kelurahan} • {rwPct}%
            </h3>
          </div>
          <span className="text-xs font-semibold text-emerald-700 tabular-nums">
            {myRwStats.jumlah_rumah_memilah}/{myRwStats.total_rumah_rw} KK
          </span>
        </div>

        <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
          <div
            className="h-full bg-emerald-500 rounded-full"
            style={{ width: `${Math.min(100, Number(rwPct))}%` }}
          />
        </div>

        <div className="grid grid-cols-5 gap-1.5 tabular-nums">
          {myRwStats.monthly_trend.map((m) => (
            <div
              key={m.month}
              className="py-1.5 px-1 rounded-lg bg-slate-50 border border-slate-200/60 text-center"
            >
              <p className="text-[10px] text-slate-400">{m.month}</p>
              <p className="text-xs font-bold text-slate-800">{m.pct}%</p>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between text-xs text-slate-500 pt-2 border-t border-slate-100">
          <span className="flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
            Kategori tertinggi
          </span>
          <strong className="text-[#0F766E]">{CATEGORY_MAP[myRwStats.best_category].label}</strong>
        </div>
      </div>

      {/* Record New Deposit */}
      <form
        onSubmit={handleDepositSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3"
      >
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
          <PlusCircle className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <span>Catat Setoran Terpilah</span>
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
                  backgroundColor: active ? `${meta.colorHex}14` : undefined,
                }}
                className={`min-h-[56px] p-2 rounded-xl border-2 text-center transition-colors cursor-pointer ${
                  active ? '' : 'border-slate-200 bg-white'
                }`}
              >
                <p className="text-xs font-bold text-slate-900">{meta.label.split(' ')[0]}</p>
                <p className="text-[10px] font-semibold" style={{ color: meta.colorHex }}>
                  +{meta.pointsPerKg}/kg
                </p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5 items-end">
          <div>
            <label htmlFor="deposit-weight" className="block text-xs font-medium text-slate-600 mb-1">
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
              className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 font-bold text-sm text-slate-900 tabular-nums"
            />
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-50 text-right tabular-nums">
            <p className="text-[10px] font-medium text-emerald-700">Estimasi</p>
            <p className="text-base font-bold text-emerald-800">+{estimatedPoints} poin</p>
          </div>
        </div>

        <button
          type="submit"
          className="w-full min-h-[46px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Recycle className="w-4 h-4" aria-hidden="true" />
          <span>Simpan Setoran</span>
        </button>
      </form>

      {/* Deposit History */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
        <h3 className="text-xs font-bold text-slate-700">Riwayat Setoran</h3>
        <div className="space-y-2">
          {d2.waste_deposits.slice(0, 6).map((dep) => {
            const cat = CATEGORY_MAP[dep.category];
            return (
              <div
                key={dep.deposit_id}
                className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50 flex items-center justify-between text-xs tabular-nums"
              >
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded border ${cat.badgeClass}`}
                    >
                      {cat.label}
                    </span>
                    <span className="font-bold text-slate-900">{dep.weight_kg} kg</span>
                  </div>
                  <p className="text-[11px] text-slate-500 mt-1">
                    {dep.bank_sampah_unit} • {dep.timestamp.slice(0, 10)}
                  </p>
                </div>
                <span className="text-xs font-bold text-emerald-700">+{dep.points_earned} poin</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
