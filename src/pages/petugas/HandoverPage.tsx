import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ChevronRight,
  QrCode,
  Scale,
  ShieldAlert,
  Truck,
} from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import { CATEGORY_MAP, convertKgToVolumeM3, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { evaluateHandoverMismatch } from '../../services/alertEngine';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';

const MISMATCH_REASONS = [
  'Sebagian muatan menyusut karena air lindi di TPS',
  'Muatan terpilah terkontaminasi sampah residu',
  'Pengangkutan parsial (kapasitas truk hampir penuh)',
  'Koreksi timbangan ulang bersama pengawas RW',
];

export const HandoverPage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const recordRitHandover = useSmartWasteStore((s) => s.recordRitHandover);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedTpsId, setSelectedTpsId] = useState<string>('TPS-CPB-01');
  const [selectedTruckRfid, setSelectedTruckRfid] = useState<string>('TRK-JP-01');
  const [scanningSim, setScanningSim] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<WasteCategory>('organik');
  const [loadedAsCategory, setLoadedAsCategory] = useState<WasteCategory>('organik');
  const [handoverKgInput, setHandoverKgInput] = useState<string>('415');
  const [selectedReason, setSelectedReason] = useState<string>(MISMATCH_REASONS[0]);

  const trucks = useMemo(
    () => d3.vehicles.filter((v) => v.type === 'truk_compactor'),
    [d3.vehicles]
  );

  const currentTpsWeights = d1.current_tps_weights[selectedTpsId] || {
    organik: 0,
    anorganik: 0,
    b3: 0,
    residu: 0,
  };

  const expectedCategoryWeight = Math.min(2100, currentTpsWeights[selectedCategory] || 0);

  const handleSelectCategory = (cat: WasteCategory) => {
    setSelectedCategory(cat);
    setLoadedAsCategory(cat);
    const readyKg = Math.min(2100, currentTpsWeights[cat] || 0);
    setHandoverKgInput(readyKg > 0 ? String(readyKg) : '150');
  };

  const handleSimulateRfidScan = () => {
    setScanningSim(true);
    setTimeout(() => {
      const nextTruck =
        selectedTpsId === 'TPS-KMY-01'
          ? 'TRK-JP-03'
          : selectedCategory === 'anorganik'
          ? 'TRK-JP-02'
          : 'TRK-JP-01';
      setSelectedTruckRfid(nextTruck);
      setScanningSim(false);
      const readyKg = Math.min(2100, d1.current_tps_weights[selectedTpsId]?.[selectedCategory] ?? 350);
      setHandoverKgInput(String(readyKg));
      setStep(2);
    }, 450);
  };

  const parsedHandoverKg = Math.max(0, Number(handoverKgInput) || 0);

  const verificationPreview = useMemo(
    () =>
      evaluateHandoverMismatch({
        sourceCategory: selectedCategory,
        loadedCategory: loadedAsCategory,
        expectedWeightKg: expectedCategoryWeight,
        handoverWeightKg: parsedHandoverKg,
      }),
    [selectedCategory, loadedAsCategory, expectedCategoryWeight, parsedHandoverKg]
  );

  const handleConfirmHandover = () => {
    recordRitHandover({
      tps_id: selectedTpsId,
      truck_rfid: selectedTruckRfid,
      category: selectedCategory,
      target_category_loaded: loadedAsCategory,
      expected_weight_kg: expectedCategoryWeight,
      handover_weight_kg: parsedHandoverKg,
      mismatch_reason: verificationPreview.mixingSuspected ? selectedReason : undefined,
    });
    setStep(1);
  };

  return (
    <div className="space-y-4">
      {/* Compact 3-Step Indicator */}
      <div className="grid grid-cols-3 gap-2">
        {[
          { num: 1, label: '1. TPS & Armada' },
          { num: 2, label: '2. Muatan' },
          { num: 3, label: '3. Verifikasi' },
        ].map((s) => {
          const active = step === s.num;
          const done = step > s.num;
          return (
            <button
              key={s.num}
              type="button"
              onClick={() => setStep(s.num as 1 | 2 | 3)}
              className={`min-h-[44px] rounded-xl px-2 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
                active
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : done
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                  : 'bg-white text-slate-500 border-slate-200'
              }`}
            >
              {s.label}
            </button>
          );
        })}
      </div>

      {/* STEP 1: Pilih TPS & Pindai RFID/QR Armada */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600">Pilih Lokasi TPS</p>
            {d3.master_tps.map((tps) => {
              const w = d1.current_tps_weights[tps.tps_id] || {
                organik: 0,
                anorganik: 0,
                b3: 0,
                residu: 0,
              };
              const totalKg = w.organik + w.anorganik + w.b3 + w.residu;
              const pct = (totalKg / tps.max_capacity_kg) * 100;
              const selected = selectedTpsId === tps.tps_id;

              return (
                <button
                  key={tps.tps_id}
                  type="button"
                  onClick={() => setSelectedTpsId(tps.tps_id)}
                  className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#0F766E] bg-teal-50/60 ring-1 ring-[#0F766E]'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{tps.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      Siap angkut: {totalKg.toLocaleString('id-ID')} kg
                    </p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full tabular-nums ${
                      pct >= 95
                        ? 'bg-red-600 text-white'
                        : pct >= 80
                        ? 'bg-amber-500 text-white'
                        : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {pct.toFixed(0)}%
                  </span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={handleSimulateRfidScan}
            disabled={scanningSim}
            className="w-full min-h-[54px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <QrCode className="w-5 h-5 text-teal-400" aria-hidden="true" />
            <span>{scanningSim ? 'Memindai armada...' : 'Pindai RFID / QR Armada'}</span>
          </button>

          <div>
            <label htmlFor="truck-select" className="block text-xs font-medium text-slate-500 mb-1">
              Atau pilih armada
            </label>
            <select
              id="truck-select"
              aria-label="Pilih armada truk pengangkut"
              value={selectedTruckRfid}
              onChange={(e) => setSelectedTruckRfid(e.target.value)}
              className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-900 cursor-pointer"
            >
              {trucks.map((tr) => (
                <option key={tr.rfid} value={tr.rfid}>
                  {tr.rfid} — {tr.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() => {
              const readyKg = Math.min(2100, currentTpsWeights[selectedCategory] || 350);
              setHandoverKgInput(String(readyKg));
              setStep(2);
            }}
            className="w-full min-h-[50px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Lanjut</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* STEP 2: Pilih Kategori & Konfirmasi Berat Muat */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70 text-xs">
            <span className="font-semibold text-slate-700">{selectedTpsId}</span>
            <span className="font-mono font-bold text-[#0F766E] flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" aria-hidden="true" /> {selectedTruckRfid}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {WASTE_CATEGORIES.map((cat) => {
              const availKg = currentTpsWeights[cat.key] || 0;
              const availM3 = convertKgToVolumeM3(availKg, cat.key, d3.density_factors);
              const active = selectedCategory === cat.key;

              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => handleSelectCategory(cat.key)}
                  style={{
                    borderColor: active ? cat.colorHex : undefined,
                    backgroundColor: active ? `${cat.colorHex}12` : undefined,
                  }}
                  className={`min-h-[80px] p-3 rounded-xl border-2 text-left transition-colors flex flex-col justify-between cursor-pointer ${
                    active ? '' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span
                    className="inline-block w-fit text-[11px] font-semibold px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: cat.colorHex }}
                  >
                    {cat.label}
                  </span>
                  <div className="mt-2 tabular-nums">
                    <p className="text-base font-bold text-slate-900">
                      {availKg.toLocaleString('id-ID')} kg
                    </p>
                    <p className="text-[11px] text-slate-500">{availM3.toFixed(2)} m³</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-3">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label
                  htmlFor="handover-weight"
                  className="text-xs font-semibold text-slate-700"
                >
                  Berat Serah-Terima (kg)
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  Timbangan TPS: <strong>{expectedCategoryWeight} kg</strong>
                </span>
              </div>
              <input
                id="handover-weight"
                aria-label="Berat serah terima aktual dalam kilogram"
                type="number"
                step="0.5"
                min="1"
                max="3000"
                value={handoverKgInput}
                onChange={(e) => setHandoverKgInput(e.target.value)}
                className="w-full min-h-[50px] px-4 rounded-xl border border-slate-300 text-lg font-bold text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <label
                  htmlFor="truck-compartment"
                  className="text-xs font-medium text-slate-600"
                >
                  Kompartemen Muat Armada
                </label>
                <InfoTooltip
                  align="left"
                  label="Info deteksi pencampuran sampah"
                  title="Deteksi Pencampuran Kembali"
                  content={
                    <p>
                      Jika sampah terpilah dimuat ke truk residu atau selisih berat melebihi ±5%,
                      sistem akan menandai rit sebagai anomali untuk pengawasan wilayah.
                    </p>
                  }
                />
              </div>
              <select
                id="truck-compartment"
                aria-label="Kompartemen muat armada"
                value={loadedAsCategory}
                onChange={(e) => setLoadedAsCategory(e.target.value as WasteCategory)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
              >
                <option value={selectedCategory}>
                  Sesuai kategori ({CATEGORY_MAP[selectedCategory].label})
                </option>
                {selectedCategory !== 'residu' && (
                  <option value="residu">Digabung ke muatan Residu</option>
                )}
              </select>
            </div>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-1/3 min-h-[50px] rounded-xl border border-slate-200 font-semibold text-xs text-slate-700 cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 min-h-[50px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Periksa Kecocokan</span>
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Verifikasi & Simpan */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/70 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">TPS & Armada</span>
              <strong className="text-slate-900">
                {selectedTpsId} • {selectedTruckRfid}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kategori</span>
              <strong className="text-slate-900 capitalize">
                {selectedCategory} → {loadedAsCategory}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Timbangan TPS</span>
              <strong className="text-slate-900">{expectedCategoryWeight.toFixed(1)} kg</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Berat Serah-Terima</span>
              <strong className="text-slate-900">
                {parsedHandoverKg.toFixed(1)} kg ({verificationPreview.variancePct > 0 ? '+' : ''}
                {verificationPreview.variancePct}%)
              </strong>
            </div>
          </div>

          {!verificationPreview.mixingSuspected ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-3">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <p className="text-sm font-bold text-emerald-900">Kategori & Berat Cocok</p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Selisih {verificationPreview.variancePct}% berada dalam batas toleransi ±5%.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-red-50 border border-red-200 space-y-3">
              <div className="flex items-start gap-3">
                <AlertOctagon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-sm font-bold text-red-900">Indikasi Pencampuran / Selisih</p>
                  <p className="text-xs text-red-800 mt-0.5">{verificationPreview.reasonSummary}</p>
                </div>
              </div>

              <div>
                <label
                  htmlFor="mismatch-reason"
                  className="block text-xs font-semibold text-red-900 mb-1"
                >
                  Alasan lapangan
                </label>
                <select
                  id="mismatch-reason"
                  aria-label="Alasan ketidaksesuaian muatan"
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="w-full min-h-[44px] px-3 rounded-lg border border-red-200 bg-white text-xs font-medium text-slate-800 cursor-pointer"
                >
                  {MISMATCH_REASONS.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="w-1/3 min-h-[52px] rounded-xl border border-slate-200 font-semibold text-xs text-slate-700 cursor-pointer"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={handleConfirmHandover}
              className={`flex-1 min-h-[52px] rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer ${
                verificationPreview.mixingSuspected
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-[#0F766E] hover:bg-teal-800'
              }`}
            >
              {verificationPreview.mixingSuspected ? (
                <>
                  <ShieldAlert className="w-4 h-4" aria-hidden="true" />
                  <span>Simpan & Laporkan</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  <span>Konfirmasi Serah-Terima</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Riwayat Rit Hari Ini */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Riwayat Rit Hari Ini</span>
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">{d1.rit_handovers.length} rit</span>
        </div>

        <div className="space-y-2">
          {d1.rit_handovers.slice(0, 5).map((rit) => {
            const cat = CATEGORY_MAP[rit.category];
            const flagged = rit.status === 'mismatch_flagged';
            return (
              <div
                key={rit.id}
                className={`p-3 rounded-xl border text-xs ${
                  flagged ? 'bg-red-50/40 border-red-200' : 'bg-slate-50/60 border-slate-200/70'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-semibold text-slate-900">
                    {rit.truck_rfid} • {rit.tps_id}
                  </span>
                  <span
                    className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      flagged ? 'bg-red-100 text-red-700' : 'bg-emerald-100 text-emerald-700'
                    }`}
                  >
                    {flagged ? 'Anomali' : 'Terverifikasi'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600 tabular-nums">
                  <span className="font-medium" style={{ color: cat.colorHex }}>
                    {cat.label}
                  </span>
                  <span className="font-semibold text-slate-900">
                    {rit.handover_weight_kg} kg ({rit.variance_pct > 0 ? '+' : ''}
                    {rit.variance_pct}%)
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
