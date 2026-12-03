import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertOctagon,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Link2,
  QrCode,
  Scale,
  ShieldAlert,
  Truck,
  X,
} from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import { usePwaDevicePreset } from '../../components/layout/MobilePwaShell';
import { CATEGORY_MAP, convertKgToVolumeM3, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { evaluateHandoverMismatch } from '../../services/alertEngine';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';
import { formatDecimalId } from '../../utils/formatters';

type QuickFilter = 'all' | 'Cempaka Putih' | 'Kemayoran' | 'mine';

const SHORT_TRUCK_LABELS: Record<string, string> = {
  'TRK-JP-01': 'TRK-JP-01 — Rahmat',
  'TRK-JP-02': 'TRK-JP-02 — Dedi',
  'TRK-JP-03': 'TRK-JP-03 — Suryadi',
};

const MY_ASSIGNED_TRUCKS = new Set(['TRK-JP-01', 'TRK-JP-02']);

const MISMATCH_REASONS = [
  'Sebagian muatan menyusut karena air lindi di TPS',
  'Muatan terpilah terkontaminasi sampah residu',
  'Pengangkutan parsial (kapasitas truk hampir penuh)',
  'Koreksi timbangan ulang bersama pengawas RW',
];

export const HandoverPage: React.FC = () => {
  const devicePreset = usePwaDevicePreset();
  const isTablet = devicePreset === 'tablet';

  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const handoverPrefill = useSmartWasteStore((s) => s.handoverPrefill);
  const clearHandoverPrefill = useSmartWasteStore((s) => s.clearHandoverPrefill);
  const recordRitHandover = useSmartWasteStore((s) => s.recordRitHandover);

  const [quickFilter, setQuickFilter] = useState<QuickFilter>('all');
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [linkedScheduleId, setLinkedScheduleId] = useState<string | null>(null);
  const [selectedTpsId, setSelectedTpsId] = useState<string>('TPS-CPB-01');
  const [selectedTruckRfid, setSelectedTruckRfid] = useState<string>('TRK-JP-01');
  const [scanningSim, setScanningSim] = useState(false);

  const [selectedCategory, setSelectedCategory] = useState<WasteCategory>('organik');
  const [loadedAsCategory, setLoadedAsCategory] = useState<WasteCategory>('organik');
  const [handoverKgInput, setHandoverKgInput] = useState<string>('415');
  const [selectedReason, setSelectedReason] = useState<string>(MISMATCH_REASONS[0]);

  // Apply prefill automatically when navigating from Jadwal ("Lanjut Serah-Terima ->")
  useEffect(() => {
    if (!handoverPrefill) return;
    setLinkedScheduleId(handoverPrefill.scheduleId);
    setSelectedTpsId(handoverPrefill.tpsId);
    setSelectedTruckRfid(handoverPrefill.truckRfid);
    setSelectedCategory(handoverPrefill.category);
    setLoadedAsCategory(handoverPrefill.category);

    const readyKg = Math.min(
      2100,
      d1.current_tps_weights[handoverPrefill.tpsId]?.[handoverPrefill.category] ?? 350
    );
    setHandoverKgInput(String(readyKg > 0 ? readyKg : 150));
    setStep(2);
  }, [handoverPrefill, d1.current_tps_weights]);

  const filteredTpsList = useMemo(() => {
    return d3.master_tps.filter((t) => {
      if (quickFilter === 'Cempaka Putih') return t.kecamatan === 'Cempaka Putih';
      if (quickFilter === 'Kemayoran') return t.kecamatan === 'Kemayoran';
      if (quickFilter === 'mine') return t.kecamatan === 'Cempaka Putih';
      return true;
    });
  }, [d3.master_tps, quickFilter]);

  const trucks = useMemo(() => {
    const allTrucks = d3.vehicles.filter((v) => v.type === 'truk_compactor');
    if (quickFilter === 'mine') {
      return allTrucks.filter((t) => MY_ASSIGNED_TRUCKS.has(t.rfid));
    }
    return allTrucks;
  }, [d3.vehicles, quickFilter]);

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
    }, 400);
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
      schedule_id: linkedScheduleId || undefined,
    });
    setLinkedScheduleId(null);
    setStep(1);
  };

  const activeTpsMeta = d3.master_tps.find((t) => t.tps_id === selectedTpsId);

  return (
    <div className="space-y-4">
      {/* Linked Schedule Prefill Banner */}
      {linkedScheduleId && (
        <div className="px-3.5 py-2.5 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-between gap-2 text-xs text-teal-900">
          <span className="inline-flex items-center gap-1.5 font-semibold truncate">
            <Link2 className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
            <span className="truncate">
              Terhubung Jadwal {linkedScheduleId} • {selectedTruckRfid}
            </span>
          </span>
          <button
            type="button"
            aria-label="Lepas tautan jadwal"
            onClick={() => {
              setLinkedScheduleId(null);
              clearHandoverPrefill();
            }}
            className="text-teal-700 hover:text-teal-950 p-0.5 cursor-pointer"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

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
              className={`min-h-[42px] rounded-xl px-2 py-2 text-xs font-semibold border transition-colors cursor-pointer ${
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

      {/* STEP 1: Filter Cepat, Pilih TPS & Armada */}
      {step === 1 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          {/* Quick Filter Chips */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
            {(
              [
                { id: 'all', label: 'Semua TPS' },
                { id: 'Cempaka Putih', label: 'Cempaka Putih' },
                { id: 'Kemayoran', label: 'Kemayoran' },
                { id: 'mine', label: 'Armada Saya' },
              ] as const
            ).map((chip) => (
              <button
                key={chip.id}
                type="button"
                onClick={() => setQuickFilter(chip.id)}
                className={`px-2.5 py-1.5 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  quickFilter === chip.id
                    ? 'bg-slate-900 text-white'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>

          <div className={`grid gap-2.5 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
            {filteredTpsList.map((tps) => {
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
                  className={`w-full p-3.5 rounded-xl border text-left space-y-2.5 transition-colors cursor-pointer ${
                    selected
                      ? 'border-[#0F766E] bg-teal-50/50 ring-1 ring-[#0F766E]'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">{tps.name}</p>
                      <p className="text-xs text-slate-500 tabular-nums">
                        Siap angkut: {formatDecimalId(totalKg, 0)} kg
                      </p>
                    </div>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full tabular-nums shrink-0 ${
                        pct >= 95
                          ? 'bg-red-600 text-white'
                          : pct >= 80
                          ? 'bg-amber-500 text-white'
                          : 'bg-emerald-600 text-white'
                      }`}
                    >
                      {pct.toFixed(0)}%
                    </span>
                  </div>

                  {/* 4-Category Ready Weight Badges */}
                  <div className="grid grid-cols-4 gap-1 text-center tabular-nums">
                    {WASTE_CATEGORIES.map((cat) => (
                      <div
                        key={cat.key}
                        className="py-1 px-1 rounded-lg bg-slate-50 border border-slate-200/60"
                      >
                        <p className="text-[9px] font-bold" style={{ color: cat.colorHex }}>
                          {cat.shortLabel}
                        </p>
                        <p className="text-[11px] font-bold text-slate-800">{w[cat.key]}</p>
                      </div>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          <div className={`grid gap-3 ${isTablet ? 'grid-cols-2 items-end' : 'grid-cols-1'}`}>
            <button
              type="button"
              onClick={handleSimulateRfidScan}
              disabled={scanningSim}
              className="w-full min-h-[48px] rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <QrCode className="w-4 h-4 text-teal-400" aria-hidden="true" />
              <span>{scanningSim ? 'Memindai armada...' : 'Pindai RFID / QR Armada'}</span>
            </button>

            <div>
              <label htmlFor="truck-select" className="block text-xs font-medium text-slate-500 mb-1">
                Armada Pengangkut
              </label>
              <select
                id="truck-select"
                aria-label="Pilih armada truk pengangkut"
                value={selectedTruckRfid}
                onChange={(e) => setSelectedTruckRfid(e.target.value)}
                className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 cursor-pointer"
              >
                {trucks.map((tr) => (
                  <option key={tr.rfid} value={tr.rfid}>
                    {SHORT_TRUCK_LABELS[tr.rfid] || `${tr.rfid} — ${tr.label}`}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              const readyKg = Math.min(2100, currentTpsWeights[selectedCategory] || 350);
              setHandoverKgInput(String(readyKg));
              setStep(2);
            }}
            className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Lanjut Pilih Muatan</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* STEP 2: Pilih Kategori & Konfirmasi Berat */}
      {step === 2 && (
        <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4">
          <div className="flex items-center justify-between bg-slate-50 px-3 py-2 rounded-xl border border-slate-200/70 text-xs">
            <span className="font-semibold text-slate-700 truncate">
              {activeTpsMeta?.name || selectedTpsId}
            </span>
            <span className="font-mono font-bold text-[#0F766E] flex items-center gap-1 shrink-0 ml-2">
              <Truck className="w-3.5 h-3.5" aria-hidden="true" />
              {SHORT_TRUCK_LABELS[selectedTruckRfid] || selectedTruckRfid}
            </span>
          </div>

          <div className={`grid gap-2.5 ${isTablet ? 'grid-cols-4' : 'grid-cols-2'}`}>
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
                  className={`min-h-[76px] p-3 rounded-xl border-2 text-left transition-colors flex flex-col justify-between cursor-pointer ${
                    active ? '' : 'border-slate-200 bg-white'
                  }`}
                >
                  <span
                    className="inline-block w-fit text-[10px] font-semibold px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: cat.colorHex }}
                  >
                    {cat.key === 'b3' ? 'B3' : cat.label}
                  </span>
                  <div className="mt-2 tabular-nums">
                    <p className="text-base font-bold text-slate-900">
                      {formatDecimalId(availKg, 0)} kg
                    </p>
                    <p className="text-[11px] text-slate-500">{formatDecimalId(availM3, 2)} m³</p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className={`grid gap-3 ${isTablet ? 'grid-cols-2 items-end' : 'grid-cols-1'}`}>
            <div>
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="handover-weight" className="text-xs font-semibold text-slate-700">
                  Berat Serah-Terima (kg)
                </label>
                <span className="text-xs text-slate-500 tabular-nums">
                  TPS: <strong>{formatDecimalId(expectedCategoryWeight, 0)} kg</strong>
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
                className="w-full min-h-[46px] px-3.5 rounded-xl border border-slate-300 text-base font-bold text-slate-900 focus:border-[#0F766E] focus:outline-none tabular-nums"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1">
                <label htmlFor="truck-compartment" className="text-xs font-medium text-slate-600">
                  Kompartemen Muat Armada
                </label>
                <InfoTooltip
                  align="left"
                  label="Info deteksi pencampuran sampah"
                  title="Deteksi Pencampuran Kembali"
                  content={
                    <p>
                      Jika sampah terpilah dimuat ke truk residu atau selisih berat melebihi ±5%,
                      sistem menandai rit sebagai anomali untuk pengawasan wilayah.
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
              className="w-1/3 min-h-[48px] rounded-xl border border-slate-200 font-semibold text-xs text-slate-700 cursor-pointer"
            >
              Kembali
            </button>
            <button
              type="button"
              onClick={() => setStep(3)}
              className="flex-1 min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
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
            <div className="flex justify-between gap-2">
              <span className="text-slate-500">TPS & Armada</span>
              <strong className="text-slate-900 text-right">
                {selectedTpsId} • {SHORT_TRUCK_LABELS[selectedTruckRfid] || selectedTruckRfid}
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
              <strong className="text-slate-900">
                {formatDecimalId(expectedCategoryWeight)} kg
              </strong>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Berat Serah-Terima</span>
              <strong className="text-slate-900">
                {formatDecimalId(parsedHandoverKg)} kg (
                {verificationPreview.variancePct > 0 ? '+' : ''}
                {formatDecimalId(verificationPreview.variancePct, 2)}%)
              </strong>
            </div>
          </div>

          {!verificationPreview.mixingSuspected ? (
            <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 flex items-start gap-2.5">
              <CheckCircle2
                className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <div>
                <p className="text-xs font-bold text-emerald-900">Kategori & Berat Cocok</p>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Selisih {formatDecimalId(verificationPreview.variancePct, 2)}% berada dalam batas
                  toleransi ±5%.
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3.5 rounded-xl bg-red-50 border border-red-200 space-y-3">
              <div className="flex items-start gap-2.5">
                <AlertOctagon className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold text-red-900">Indikasi Pencampuran / Selisih</p>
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
                  className="w-full min-h-[42px] px-3 rounded-lg border border-red-200 bg-white text-xs font-medium text-slate-800 cursor-pointer"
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
              className="w-1/3 min-h-[48px] rounded-xl border border-slate-200 font-semibold text-xs text-slate-700 cursor-pointer"
            >
              Ubah
            </button>
            <button
              type="button"
              onClick={handleConfirmHandover}
              className={`flex-1 min-h-[48px] rounded-xl text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer ${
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

      {/* Compact Recent Rit Preview + Link to Riwayat Rit */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
            <Scale className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
            <span>Rit Terbaru</span>
          </h2>
          <Link
            to="/petugas/riwayat"
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </Link>
        </div>

        <div className={`grid gap-2 ${isTablet ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {d1.rit_handovers.slice(0, 2).map((rit) => {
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
                    {formatDecimalId(rit.handover_weight_kg)} kg (
                    {rit.variance_pct > 0 ? '+' : ''}
                    {formatDecimalId(rit.variance_pct, 1)}%)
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
