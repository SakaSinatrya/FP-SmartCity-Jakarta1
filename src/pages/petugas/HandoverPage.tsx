import React, { useMemo, useState } from 'react';
import {
  AlertOctagon,
  CheckCircle2,
  ChevronRight,
  QrCode,
  Scale,
  ShieldAlert,
  Sparkles,
  Truck,
} from 'lucide-react';
import { CATEGORY_MAP, convertKgToVolumeM3, WASTE_CATEGORIES } from '../../data/wasteMapping';
import { evaluateHandoverMismatch } from '../../services/alertEngine';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types/smartWaste';

const MISMATCH_REASONS = [
  'Sebagian muatan basah/menyusut karena air lindi di bak TPS',
  'Muatan terpilah terkontaminasi limbah residu warga (>30%)',
  'Pengangkutan parsial (kapasitas truk compactor hampir penuh)',
  'Koreksi timbangan ulang di lapangan bersama pengawas RW',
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

  // Expected load ready for pickup (cap at truck max load 2100 kg for realistic single rit)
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
      const readyKg = Math.min(
        2100,
        (d1.current_tps_weights[selectedTpsId]?.[selectedCategory] ?? 350)
      );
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
      {/* 3-Step Usability Indicator (Target <= 3 Langkah) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-3.5 shadow-sm">
        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 mb-2">
          <span>ALUR CEPAT LAPANGAN (TARGET ≤ 3 LANGKAH)</span>
          <span className="text-[#0F766E]">Langkah {step} / 3</span>
        </div>
        <div className="grid grid-cols-3 gap-2">
          {[
            { num: 1, label: '1. TPS & RFID' },
            { num: 2, label: '2. Kategori & Berat' },
            { num: 3, label: '3. Verifikasi Rit' },
          ].map((s) => {
            const active = step === s.num;
            const done = step > s.num;
            return (
              <button
                key={s.num}
                type="button"
                onClick={() => setStep(s.num as 1 | 2 | 3)}
                className={`min-h-[44px] rounded-xl px-2 py-2 text-xs font-extrabold border transition-all ${
                  active
                    ? 'bg-[#0F766E] text-white border-[#0F766E] shadow-sm'
                    : done
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : 'bg-slate-50 text-slate-500 border-slate-200'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* STEP 1: Pilih TPS & Pindai RFID/QR Armada */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-2">
              Lokasi Stasiun Timbang TPS Aktif
            </label>
            <div className="space-y-2">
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
                    className={`w-full min-h-[56px] p-3.5 rounded-xl border text-left flex items-center justify-between transition-all ${
                      selected
                        ? 'border-[#0F766E] bg-teal-50/80 ring-2 ring-teal-600/20'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div>
                      <p className="text-sm font-extrabold text-slate-900">{tps.name}</p>
                      <p className="text-xs text-slate-500">
                        {tps.tps_id} • Muatan Siap Angkut:{' '}
                        <strong className="text-slate-800">{totalKg.toLocaleString('id-ID')} kg</strong>
                      </p>
                    </div>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-1 rounded-full tabular-nums ${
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
          </div>

          {/* Big High-Contrast RFID/QR Scan Button (>= 56px) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={handleSimulateRfidScan}
              disabled={scanningSim}
              className="w-full min-h-[58px] rounded-2xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-sm flex items-center justify-center gap-2.5 shadow-md active:scale-[0.99] transition-all"
            >
              <QrCode className="w-5 h-5 text-teal-400" />
              <span>
                {scanningSim
                  ? 'Memindai Tag RFID / QR Armada...'
                  : 'Pindai RFID / QR Armada Truk (1-Klik)'}
              </span>
            </button>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 mb-1.5">
              Atau Pilih Manual Armada Terdaftar:
            </label>
            <select
              value={selectedTruckRfid}
              onChange={(e) => setSelectedTruckRfid(e.target.value)}
              className="w-full min-h-[48px] px-3.5 rounded-xl border border-slate-300 bg-slate-50 text-sm font-bold text-slate-900"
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
            className="w-full min-h-[52px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-sm flex items-center justify-center gap-2"
          >
            <span>Lanjut Pilih Kategori & Berat</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* STEP 2: Pilih 1 dari 4 Kategori & Konfirmasi Berat Muat */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
          <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl border border-slate-200 text-xs">
            <span className="font-bold text-slate-700">{selectedTpsId}</span>
            <span className="font-mono font-extrabold text-[#0F766E] flex items-center gap-1">
              <Truck className="w-3.5 h-3.5" /> {selectedTruckRfid}
            </span>
          </div>

          <div>
            <label className="block text-xs font-extrabold uppercase tracking-wide text-slate-600 mb-2">
              Pilih Kategori Timbangan TPS yang Diangkut (≥48px)
            </label>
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
                      backgroundColor: active ? `${cat.colorHex}14` : undefined,
                    }}
                    className={`min-h-[82px] p-3 rounded-xl border-2 text-left transition-all flex flex-col justify-between ${
                      active ? 'shadow-sm' : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs font-extrabold uppercase px-2 py-0.5 rounded text-white"
                        style={{ backgroundColor: cat.colorHex }}
                      >
                        {cat.label}
                      </span>
                    </div>
                    <div className="mt-2 tabular-nums">
                      <p className="text-base font-extrabold text-slate-900">
                        {availKg.toLocaleString('id-ID')} kg
                      </p>
                      <p className="text-[11px] text-slate-500">≈ {availM3.toFixed(2)} m³ di TPS</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Handover Weight Input */}
          <div className="space-y-3 pt-1">
            <div>
              <div className="flex items-center justify-between mb-1">
                <label className="text-xs font-extrabold text-slate-700">
                  Berat Serah-Terima Aktual (kg)
                </label>
                <span className="text-[11px] text-slate-500 tabular-nums">
                  Acuan D1: <strong>{expectedCategoryWeight} kg</strong>
                </span>
              </div>
              <input
                type="number"
                step="0.5"
                min="1"
                max="3000"
                value={handoverKgInput}
                onChange={(e) => setHandoverKgInput(e.target.value)}
                className="w-full min-h-[52px] px-4 rounded-xl border-2 border-slate-300 text-lg font-extrabold text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </div>

            {/* Category Loaded Into Truck (Allows testing Mixing Detection!) */}
            <div>
              <label className="block text-xs font-bold text-slate-600 mb-1">
                Kompartemen / Kategori Muat di Armada (Uji Deteksi Pencampuran):
              </label>
              <select
                value={loadedAsCategory}
                onChange={(e) => setLoadedAsCategory(e.target.value as WasteCategory)}
                className="w-full min-h-[48px] px-3 rounded-xl border border-slate-300 bg-slate-50 text-xs font-bold text-slate-800"
              >
                <option value={selectedCategory}>
                  Sesuai Kategori Terpilah ({CATEGORY_MAP[selectedCategory].label})
                </option>
                {selectedCategory !== 'residu' && (
                  <option value="residu">
                    ⚠️ Digabung ke Truk RESIDU (Simulasi Pencampuran Kembali)
                  </option>
                )}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="w-1/3 min-h-[52px] rounded-xl border border-slate-300 font-bold text-xs text-slate-700"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 min-h-[52px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-sm flex items-center justify-center gap-1.5"
            >
              <span>Cek Kecocokan & Verifikasi</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* STEP 3: Verifikasi Kecocokan & Simpan Serah-Terima */}
      {step === 3 && (
        <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-4">
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs tabular-nums">
            <div className="flex justify-between">
              <span className="text-slate-500">TPS & Armada:</span>
              <strong className="text-slate-900">
                {selectedTpsId} → {selectedTruckRfid}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Kategori Timbang → Muat:</span>
              <strong className="text-slate-900 uppercase">
                {selectedCategory} → {loadedAsCategory}
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Berat Catatan TPS (D1):</span>
              <strong className="text-slate-900">{expectedCategoryWeight.toFixed(1)} kg</strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Berat Serah-Terima Petugas:</span>
              <strong className="text-slate-900">
                {parsedHandoverKg.toFixed(1)} kg (
                {verificationPreview.variancePct > 0 ? '+' : ''}
                {verificationPreview.variancePct}%)
              </strong>
            </div>
          </div>

          {/* Automatic Verification Banner (Green Match vs Red Mixing Alert) */}
          {!verificationPreview.mixingSuspected ? (
            <div className="p-4 rounded-xl bg-emerald-50 border-2 border-emerald-400 flex items-start gap-3">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-extrabold text-emerald-900">
                  COCOK — Verifikasi Kategori & Berat Valid
                </p>
                <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                  Selisih berat ({verificationPreview.variancePct}%) berada dalam batas toleransi
                  ±5% dan tidak ditemukan indikasi pencampuran kembali.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-xl bg-red-50 border-2 border-red-500 space-y-3">
              <div className="flex items-start gap-3">
                <AlertOctagon className="w-6 h-6 text-red-600 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-extrabold text-red-900">
                    PERINGATAN: Indikasi Pencampuran Kembali / Selisih Berat!
                  </p>
                  <p className="text-xs text-red-800 mt-0.5 leading-relaxed">
                    {verificationPreview.reasonSummary}. Sistem akan mengirim notifikasi anomali ke
                    Dashboard Lurah & Sudin LH.
                  </p>
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-red-900 mb-1">
                  Wajib Pilih Alasan Lapangan Sebelum Menyimpan:
                </label>
                <select
                  value={selectedReason}
                  onChange={(e) => setSelectedReason(e.target.value)}
                  className="w-full min-h-[46px] px-3 rounded-lg border border-red-300 bg-white text-xs font-bold text-slate-800"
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
              className="w-1/3 min-h-[54px] rounded-xl border border-slate-300 font-bold text-xs text-slate-700"
            >
              Ubah Input
            </button>
            <button
              type="button"
              onClick={handleConfirmHandover}
              className={`flex-1 min-h-[54px] rounded-xl text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-md ${
                verificationPreview.mixingSuspected
                  ? 'bg-red-600 hover:bg-red-700'
                  : 'bg-[#16A34A] hover:bg-emerald-700'
              }`}
            >
              {verificationPreview.mixingSuspected ? (
                <>
                  <ShieldAlert className="w-5 h-5" />
                  <span>Simpan & Laporkan Anomali</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>Konfirmasi Serah-Terima Rit</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* Riwayat Rit Hari Ini */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-600 flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-[#0F766E]" /> Riwayat Rit Shift Hari Ini
          </h3>
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            {d1.rit_handovers.length} Transaksi
          </span>
        </div>

        <div className="space-y-2.5">
          {d1.rit_handovers.slice(0, 5).map((rit) => {
            const cat = CATEGORY_MAP[rit.category];
            const flagged = rit.status === 'mismatch_flagged';
            return (
              <div
                key={rit.id}
                className={`p-3 rounded-xl border text-xs ${
                  flagged ? 'bg-red-50/50 border-red-200' : 'bg-slate-50 border-slate-200'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-mono font-extrabold text-slate-900">
                    {rit.id} • {rit.truck_rfid}
                  </span>
                  <span
                    className={`text-[10px] font-extrabold px-2 py-0.5 rounded-full ${
                      flagged ? 'bg-red-600 text-white' : 'bg-emerald-600 text-white'
                    }`}
                  >
                    {flagged ? 'INDIKASI CAMPUR / SELISIH' : 'TERVERIFIKASI'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600 tabular-nums">
                  <span>
                    {rit.tps_id} • <strong style={{ color: cat.colorHex }}>{cat.label}</strong>
                  </span>
                  <span className="font-bold text-slate-900">
                    {rit.handover_weight_kg} kg ({rit.variance_pct > 0 ? '+' : ''}
                    {rit.variance_pct}%)
                  </span>
                </div>
                {flagged && rit.mismatch_reason && (
                  <p className="text-[11px] text-red-700 mt-1 font-medium">
                    Catatan: {rit.mismatch_reason}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
