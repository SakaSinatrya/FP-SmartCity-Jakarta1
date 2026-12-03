import React, { useState } from 'react';
import { WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { DensityFactors } from '../../types';
import { InfoTooltip } from '../common/InfoTooltip';

export const MasterRbacTab: React.FC = () => {
  const d1LogsCount = useSmartWasteStore((s) => s.d1.tps_weighing_logs.length);
  const d3 = useSmartWasteStore((s) => s.d3);
  const updateTpsMasterConfig = useSmartWasteStore((s) => s.updateTpsMasterConfig);
  const updateDensityFactors = useSmartWasteStore((s) => s.updateDensityFactors);
  const toggleRbacAccountActive = useSmartWasteStore((s) => s.toggleRbacAccountActive);

  const [editTpsId, setEditTpsId] = useState<string>('TPS-CPB-01');
  const selectedMasterTps =
    d3.master_tps.find((t) => t.tps_id === editTpsId) || d3.master_tps[0];

  const [warnPct, setWarnPct] = useState<number>(selectedMasterTps.warning_threshold_pct);
  const [critPct, setCritPct] = useState<number>(selectedMasterTps.critical_threshold_pct);
  const [slaMin, setSlaMin] = useState<number>(selectedMasterTps.pickup_sla_minutes);
  const [maxCapKg, setMaxCapKg] = useState<number>(selectedMasterTps.max_capacity_kg);
  const [densities, setDensities] = useState<DensityFactors>({ ...d3.density_factors });

  const handleSelectEditTps = (tpsId: string) => {
    setEditTpsId(tpsId);
    const found = d3.master_tps.find((t) => t.tps_id === tpsId);
    if (found) {
      setWarnPct(found.warning_threshold_pct);
      setCritPct(found.critical_threshold_pct);
      setSlaMin(found.pickup_sla_minutes);
      setMaxCapKg(found.max_capacity_kg);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* TPS Thresholds Form */}
        <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <h3 className="text-sm font-bold text-slate-900">Ambang Kapasitas & Jadwal TPS</h3>

          <div className="text-xs space-y-3">
            <div>
              <label htmlFor="master-tps-select" className="block font-medium text-slate-600 mb-1">
                Pilih TPS
              </label>
              <select
                id="master-tps-select"
                aria-label="Pilih TPS untuk konfigurasi ambang batas"
                value={editTpsId}
                onChange={(e) => handleSelectEditTps(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-900 cursor-pointer"
              >
                {d3.master_tps.map((t) => (
                  <option key={t.tps_id} value={t.tps_id}>
                    {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <label htmlFor="cfg-maxcap" className="block font-medium text-slate-600 mb-1">
                  Kapasitas Maks (kg)
                </label>
                <input
                  id="cfg-maxcap"
                  aria-label="Kapasitas maksimal TPS dalam kilogram"
                  type="number"
                  value={maxCapKg}
                  onChange={(e) => setMaxCapKg(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
              <div>
                <label htmlFor="cfg-sla" className="block font-medium text-slate-600 mb-1">
                  Batas Angkut (menit)
                </label>
                <input
                  id="cfg-sla"
                  aria-label="Batas toleransi keterlambatan angkut dalam menit"
                  type="number"
                  value={slaMin}
                  onChange={(e) => setSlaMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
              <div>
                <label htmlFor="cfg-warn" className="block font-medium text-amber-700 mb-1">
                  Ambang Waspada (%)
                </label>
                <input
                  id="cfg-warn"
                  aria-label="Ambang waspada dalam persen"
                  type="number"
                  min="50"
                  max="90"
                  value={warnPct}
                  onChange={(e) => setWarnPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-amber-200 font-semibold"
                />
              </div>
              <div>
                <label htmlFor="cfg-crit" className="block font-medium text-red-700 mb-1">
                  Ambang Kritis (%)
                </label>
                <input
                  id="cfg-crit"
                  aria-label="Ambang kritis dalam persen"
                  type="number"
                  min="85"
                  max="100"
                  value={critPct}
                  onChange={(e) => setCritPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-red-200 font-semibold"
                />
              </div>
            </div>

            <button
              type="button"
              onClick={() =>
                updateTpsMasterConfig(editTpsId, {
                  warning_threshold_pct: warnPct,
                  critical_threshold_pct: critPct,
                  pickup_sla_minutes: slaMin,
                  max_capacity_kg: maxCapKg,
                })
              }
              className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer"
            >
              Simpan Pengaturan TPS
            </button>
          </div>
        </div>

        {/* Waste Density Factors Calibration */}
        <div className="xl:col-span-6 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
          <div className="flex items-center gap-1.5">
            <h3 className="text-sm font-bold text-slate-900">Kalibrasi Massa Jenis</h3>
            <InfoTooltip
              align="left"
              label="Rumus konversi massa jenis ke volume"
              title="Konversi Berat ke Volume"
              content={
                <p>
                  Digunakan untuk menghitung estimasi volume otomatis dengan rumus: Volume (m³) =
                  Berat (kg) / Massa Jenis Kategori (kg/m³).
                </p>
              }
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
            {WASTE_CATEGORIES.map((cat) => (
              <div key={cat.key}>
                <label
                  htmlFor={`density-${cat.key}`}
                  className="block font-medium text-slate-600 mb-1"
                >
                  {cat.label} (kg/m³)
                </label>
                <input
                  id={`density-${cat.key}`}
                  aria-label={`Massa jenis ${cat.label} dalam kg per meter kubik`}
                  type="number"
                  min="50"
                  max="1000"
                  value={densities[cat.key]}
                  onChange={(e) =>
                    setDensities({ ...densities, [cat.key]: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => updateDensityFactors(densities)}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs cursor-pointer"
          >
            Simpan Kalibrasi
          </button>
        </div>
      </div>

      {/* RBAC Accounts Matrix Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex items-center gap-1.5 mb-4">
          <h3 className="text-sm font-bold text-slate-900">Manajemen Akun & Peran</h3>
          <InfoTooltip
            align="left"
            label="Info pemisahan hak akses akun"
            title="Prinsip Hak Akses Minimal"
            content={
              <p>
                Admin tidak memiliki hak ubah/hapus pada {d1LogsCount} catatan transaksi
                operasional lapangan dan tidak dapat mengakses data pribadi warga (UU PDP).
              </p>
            }
          />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 px-3">Pengguna</th>
                <th className="py-2.5 px-2">Peran</th>
                <th className="py-2.5 px-2">Data Operasional</th>
                <th className="py-2.5 px-2">Data Pribadi</th>
                <th className="py-2.5 px-2 text-center">OTP</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {d3.rbac_accounts.map((acc) => (
                <tr key={acc.account_id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-3">
                    <p className="font-semibold text-slate-900">{acc.name}</p>
                    <p className="text-[11px] text-slate-500">{acc.unit}</p>
                  </td>
                  <td className="py-3 px-2 capitalize font-semibold text-slate-800">{acc.role}</td>
                  <td className="py-3 px-2 text-slate-600">{acc.d1_access}</td>
                  <td className="py-3 px-2">
                    <span
                      className={`text-[11px] font-semibold ${
                        acc.d2_access.includes('NO ACCESS') ? 'text-red-600' : 'text-emerald-700'
                      }`}
                    >
                      {acc.d2_access.includes('NO ACCESS') ? 'Tidak ada akses' : 'Milik sendiri'}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    {acc.mfa_required ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-semibold">
                        Wajib
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Opsional</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleRbacAccountActive(acc.account_id)}
                      className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] cursor-pointer ${
                        acc.active
                          ? 'bg-emerald-50 text-emerald-700'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {acc.active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
