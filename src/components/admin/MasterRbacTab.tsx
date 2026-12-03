import React, { useState } from 'react';
import { Database } from 'lucide-react';
import { WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { DensityFactors } from '../../types';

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
      {/* Segregation of Duties Banner */}
      <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 flex items-start gap-3 text-xs text-amber-950">
        <Database className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
        <div>
          <p className="font-extrabold">
            Kontrol Keamanan <em>Segregation of Duties</em> (Mitigasi Risiko 3.1 & UU PDP):
          </p>
          <p className="mt-0.5 leading-relaxed">
            Administrator Sistem hanya dapat mengonfigurasi Master Data & Ambang Batas pada{' '}
            <strong>D3</strong>. Admin <strong>tidak memiliki akses ubah/hapus</strong> pada catatan
            penimbangan maupun serah-terima operasional di <strong>D1</strong> ({d1LogsCount} rekaman
            terkunci Read-Only) dan <strong>tanpa akses</strong> ke data pribadi warga{' '}
            <strong>D2</strong>.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        {/* TPS Thresholds Form */}
        <div className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-extrabold text-slate-900">
            Pengaturan Ambang Kapasitas & SLA TPS (D3.master_tps)
          </h3>

          <div className="text-xs space-y-3">
            <div>
              <label className="block font-bold text-slate-600 mb-1">Pilih TPS</label>
              <select
                value={editTpsId}
                onChange={(e) => handleSelectEditTps(e.target.value)}
                className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-slate-900"
              >
                {d3.master_tps.map((t) => (
                  <option key={t.tps_id} value={t.tps_id}>
                    {t.tps_id} — {t.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3 tabular-nums">
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Kapasitas Maksimal (kg)
                </label>
                <input
                  type="number"
                  value={maxCapKg}
                  onChange={(e) => setMaxCapKg(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">
                  Batas Toleransi SLA (menit)
                </label>
                <input
                  type="number"
                  value={slaMin}
                  onChange={(e) => setSlaMin(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-amber-700 mb-1">Ambang Waspada (%)</label>
                <input
                  type="number"
                  min="50"
                  max="90"
                  value={warnPct}
                  onChange={(e) => setWarnPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-amber-300 font-bold"
                />
              </div>
              <div>
                <label className="block font-bold text-red-700 mb-1">
                  Ambang Kritis / Penuh (%)
                </label>
                <input
                  type="number"
                  min="85"
                  max="100"
                  value={critPct}
                  onChange={(e) => setCritPct(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-red-300 font-bold"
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
              className="w-full py-2.5 px-4 rounded-xl bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold text-xs"
            >
              Simpan Parameter TPS & Catat di Audit Log
            </button>
          </div>
        </div>

        {/* Waste Density Factors Calibration */}
        <div className="xl:col-span-6 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900">
              Kalibrasi Faktor Massa Jenis Konversi Volume (kg/m³)
            </h3>
            <p className="text-xs text-slate-500">
              Digunakan untuk rumus Volume (m³) = Berat (kg) / Massa Jenis Kategori
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs tabular-nums">
            {WASTE_CATEGORIES.map((cat) => (
              <div key={cat.key}>
                <label className="block font-bold text-slate-700 mb-1">
                  {cat.label} (kg/m³)
                </label>
                <input
                  type="number"
                  min="50"
                  max="1000"
                  value={densities[cat.key]}
                  onChange={(e) =>
                    setDensities({ ...densities, [cat.key]: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 font-bold"
                />
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => updateDensityFactors(densities)}
            className="w-full py-2.5 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-bold text-xs"
          >
            Simpan Kalibrasi Massa Jenis ke Master D3
          </button>
        </div>
      </div>

      {/* RBAC Accounts Matrix Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
        <h3 className="text-sm font-extrabold text-slate-900 mb-3">
          Manajemen Akun & Matriks Hak Akses RBAC (<em>Least Privilege</em>)
        </h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-2.5 px-3">ID & Nama Pejabat/Pengguna</th>
                <th className="py-2.5 px-2">Peran</th>
                <th className="py-2.5 px-2">Hak Akses D1 (Operasional)</th>
                <th className="py-2.5 px-2">Hak Akses D2 (Pribadi)</th>
                <th className="py-2.5 px-2 text-center">MFA</th>
                <th className="py-2.5 px-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {d3.rbac_accounts.map((acc) => (
                <tr key={acc.account_id} className="hover:bg-slate-50">
                  <td className="py-3 px-3">
                    <p className="font-extrabold text-slate-900">{acc.name}</p>
                    <p className="text-[11px] text-slate-500">
                      {acc.account_id} • {acc.unit}
                    </p>
                  </td>
                  <td className="py-3 px-2 uppercase font-extrabold text-[#1E3A8A]">{acc.role}</td>
                  <td className="py-3 px-2 text-slate-700 font-medium">{acc.d1_access}</td>
                  <td className="py-3 px-2">
                    <span
                      className={`text-[11px] font-bold ${
                        acc.d2_access.includes('NO ACCESS') ? 'text-red-600' : 'text-emerald-700'
                      }`}
                    >
                      {acc.d2_access}
                    </span>
                  </td>
                  <td className="py-3 px-2 text-center">
                    {acc.mfa_required ? (
                      <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold">
                        WAJIB OTP
                      </span>
                    ) : (
                      <span className="text-slate-400 text-[11px]">Opsional</span>
                    )}
                  </td>
                  <td className="py-3 px-3 text-right">
                    <button
                      type="button"
                      onClick={() => toggleRbacAccountActive(acc.account_id)}
                      className={`px-2.5 py-1 rounded-lg font-bold text-[11px] ${
                        acc.active
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {acc.active ? 'AKTIF' : 'NONAKTIF'}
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
