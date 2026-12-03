import React, { useState } from 'react';
import {
  AlertTriangle,
  RefreshCw,
  Send,
  ShieldAlert,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import {
  CATEGORY_MAP,
  convertKgToVolumeM3,
  WASTE_CATEGORIES,
} from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';
import { InfoTooltip } from '../common/InfoTooltip';

export const IoTSimulatorTab: React.FC = () => {
  const d3 = useSmartWasteStore((s) => s.d3);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const localBuffer = useSmartWasteStore((s) => s.localBuffer);
  const lastIngestResult = useSmartWasteStore((s) => s.lastIngestResult);

  const setOfflineMode = useSmartWasteStore((s) => s.setOfflineMode);
  const sendTelemetryPacket = useSmartWasteStore((s) => s.sendTelemetryPacket);
  const syncOfflineBuffer = useSmartWasteStore((s) => s.syncOfflineBuffer);

  const [simTpsId, setSimTpsId] = useState<string>('TPS-CPB-01');
  const [simVehicleRfid, setSimVehicleRfid] = useState<string>('GRB-CPB-04');
  const [simCategory, setSimCategory] = useState<WasteCategory>('organik');
  const [simWeightKg, setSimWeightKg] = useState<number>(145.5);

  const activeSimNode = d3.device_nodes.find((n) => n.tps_id === simTpsId);
  const previewVolumeM3 = convertKgToVolumeM3(simWeightKg, simCategory, d3.density_factors);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left: Weighing Station Simulator */}
      <div className="xl:col-span-7 bg-white rounded-2xl border border-slate-200/80 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-bold text-slate-900">Simulator Stasiun Timbang</h2>
            <InfoTooltip
              align="left"
              label="Info perangkat keras dan protokol pengiriman sensor"
              title="Spesifikasi Perangkat & Validasi"
              content={
                <>
                  <p>Perangkat: Load Cell C3 (0,5–500 kg), HX711, dan mikrokontroler ESP32-S3.</p>
                  <p>
                    Setiap paket dikirim melalui LoRaWAN AS923 dengan nomor urut frame anti-replay
                    dan konversi otomatis ke m³.
                  </p>
                </>
              }
            />
          </div>
          <span className="font-mono text-xs font-medium px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700">
            {activeSimNode?.device_id} • #{activeSimNode?.last_frame_counter}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label htmlFor="sim-tps" className="block font-medium text-slate-600 mb-1.5">
              Stasiun TPS
            </label>
            <select
              id="sim-tps"
              aria-label="Pilih Stasiun TPS"
              value={simTpsId}
              onChange={(e) => setSimTpsId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-900 cursor-pointer"
            >
              {d3.master_tps.map((t) => (
                <option key={t.tps_id} value={t.tps_id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="sim-vehicle" className="block font-medium text-slate-600 mb-1.5">
              Armada RFID / QR
            </label>
            <select
              id="sim-vehicle"
              aria-label="Pilih Armada RFID atau QR"
              value={simVehicleRfid}
              onChange={(e) => setSimVehicleRfid(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-900 cursor-pointer"
            >
              {d3.vehicles.map((v) => (
                <option key={v.rfid} value={v.rfid}>
                  {v.rfid} — {v.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4 Category Buttons */}
        <div>
          <div className="flex items-center gap-1.5 mb-2">
            <span className="text-xs font-medium text-slate-600">Kategori Sampah</span>
            <InfoTooltip
              align="left"
              label="Faktor massa jenis per kategori"
              title="Faktor Massa Jenis (ρ)"
              content={
                <p>
                  Organik {d3.density_factors.organik} kg/m³ • Anorganik{' '}
                  {d3.density_factors.anorganik} kg/m³ • B3 {d3.density_factors.b3} kg/m³ • Residu{' '}
                  {d3.density_factors.residu} kg/m³.
                </p>
              }
            />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {WASTE_CATEGORIES.map((cat) => {
              const selected = simCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setSimCategory(cat.key)}
                  style={{
                    borderColor: selected ? cat.colorHex : undefined,
                    backgroundColor: selected ? `${cat.colorHex}12` : undefined,
                  }}
                  className={`p-3 rounded-xl border-2 text-left transition-colors cursor-pointer ${
                    selected ? '' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: cat.colorHex }}
                  >
                    {cat.shortLabel}
                  </span>
                  <p className="text-xs font-bold text-slate-900 mt-1.5">{cat.label}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weight Slider & Input */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200/80 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-semibold text-slate-700">Berat Muatan (kg)</span>
              <InfoTooltip
                align="left"
                label="Info rentang kalibrasi timbangan"
                title="Rentang Kalibrasi Valid"
                content={
                  <p>
                    Batas pengukuran valid adalah 0,5 kg hingga 500,0 kg. Input di atas 500 kg akan
                    ditolak otomatis dan dicatat sebagai anomali.
                  </p>
                }
              />
            </div>
            <div className="text-right tabular-nums">
              <span
                className={`text-lg font-bold ${
                  simWeightKg < 0.5 || simWeightKg > 500 ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {simWeightKg.toFixed(1)} kg
              </span>
              <span className="text-xs text-teal-700 font-medium ml-2">
                ≈ {previewVolumeM3.toFixed(2)} m³
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              aria-label="Slider berat muatan dalam kilogram"
              type="range"
              min="0"
              max="600"
              step="0.5"
              value={simWeightKg}
              onChange={(e) => setSimWeightKg(Number(e.target.value))}
              className="flex-1 accent-[#0F766E] cursor-pointer"
            />
            <input
              aria-label="Input angka berat muatan dalam kilogram"
              type="number"
              step="0.5"
              min="0"
              max="999"
              value={simWeightKg}
              onChange={(e) => setSimWeightKg(Number(e.target.value))}
              className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-bold text-sm text-right tabular-nums"
            />
          </div>
        </div>

        {/* Transmit & Anomaly Test Buttons */}
        <div className="space-y-2.5">
          <button
            type="button"
            onClick={() =>
              sendTelemetryPacket({
                tps_id: simTpsId,
                vehicle_rfid: simVehicleRfid,
                category: simCategory,
                weight_kg: simWeightKg,
              })
            }
            className="w-full py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>
              {offlineMode ? 'Simpan ke Antrean Lokal (Offline)' : 'Kirim Data Timbangan'}
            </span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => {
                setSimWeightKg(545);
                sendTelemetryPacket({
                  tps_id: simTpsId,
                  vehicle_rfid: simVehicleRfid,
                  category: simCategory,
                  weight_kg: 545,
                });
              }}
              className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-red-50 hover:border-red-200 text-slate-700 hover:text-red-700 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" /> Uji &gt;500 kg
            </button>

            <button
              type="button"
              onClick={() =>
                sendTelemetryPacket({
                  tps_id: simTpsId,
                  vehicle_rfid: simVehicleRfid,
                  category: simCategory,
                  weight_kg: 120,
                  forceReplayCounter: activeSimNode?.last_frame_counter || 1000,
                })
              }
              className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-amber-50 hover:border-amber-200 text-slate-700 hover:text-amber-800 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <ShieldAlert className="w-3.5 h-3.5" aria-hidden="true" /> Uji Duplikat Frame
            </button>

            <button
              type="button"
              onClick={() =>
                sendTelemetryPacket({
                  tps_id: simTpsId,
                  vehicle_rfid: simVehicleRfid,
                  category: simCategory,
                  weight_kg: 210,
                  simulateSpike: true,
                })
              }
              className="py-2 px-3 rounded-xl border border-slate-200 hover:bg-purple-50 hover:border-purple-200 text-slate-700 hover:text-purple-800 font-medium text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5" aria-hidden="true" /> Uji Lonjakan Sinyal
            </button>
          </div>
        </div>
      </div>

      {/* Right: Offline Buffer & Latest Result */}
      <div className="xl:col-span-5 space-y-5">
        <div
          className={`rounded-2xl border p-5 space-y-4 transition-colors ${
            offlineMode
              ? 'bg-amber-50/60 border-amber-300'
              : 'bg-white border-slate-200/80'
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <h3 className="text-sm font-bold text-slate-900">Mode Offline & Buffer Lokal</h3>
              <InfoTooltip
                align="right"
                label="Info ketahanan buffer offline perangkat"
                title="Ketahanan Jaringan (Buffer ≥24 Jam)"
                content={
                  <p>
                    Saat jaringan terputus, data disimpan di memori lokal perangkat hingga ≥24 jam
                    dan disinkronkan berurutan saat jaringan pulih tanpa kehilangan rekaman.
                  </p>
                }
              />
            </div>

            <button
              type="button"
              onClick={() => setOfflineMode(!offlineMode)}
              className={`px-3 py-1.5 rounded-xl font-semibold text-xs flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer ${
                offlineMode
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {offlineMode ? (
                <>
                  <WifiOff className="w-3.5 h-3.5" aria-hidden="true" /> Offline Aktif
                </>
              ) : (
                <>
                  <Wifi className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" /> Putus Koneksi
                </>
              )}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200/80 space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Antrean Tertunda</span>
              <span className="font-mono font-semibold text-slate-600 tabular-nums">
                {localBuffer.length} paket
              </span>
            </div>

            {localBuffer.length === 0 ? (
              <p className="text-xs text-slate-400 py-2 text-center">Antrean kosong.</p>
            ) : (
              <div className="space-y-1.5 max-h-[150px] overflow-y-auto pr-1">
                {localBuffer.map((pkt) => (
                  <div
                    key={pkt.packet_id}
                    className="p-2 rounded-lg bg-amber-50 border border-amber-200/70 flex items-center justify-between text-[11px] tabular-nums"
                  >
                    <div>
                      <span className="font-mono font-semibold text-amber-900">
                        #{pkt.frame_counter}
                      </span>
                      <span className="text-slate-600 ml-1.5">
                        {pkt.tps_id} • {CATEGORY_MAP[pkt.category].label}
                      </span>
                    </div>
                    <strong className="text-slate-900">{pkt.weight_kg} kg</strong>
                  </div>
                ))}
              </div>
            )}

            <button
              type="button"
              disabled={!offlineMode && localBuffer.length === 0}
              onClick={syncOfflineBuffer}
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-100 disabled:text-slate-400 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pulihkan & Sinkronkan ({localBuffer.length})</span>
            </button>
          </div>
        </div>

        {/* Latest Ingest Result */}
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 space-y-3">
          <h3 className="text-xs font-semibold text-slate-400">Respons Validasi Terakhir</h3>

          {lastIngestResult ? (
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span
                  className={`font-mono font-semibold px-2 py-0.5 rounded ${
                    lastIngestResult.accepted
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-red-500/20 text-red-300'
                  }`}
                >
                  {lastIngestResult.status}
                </span>
                <span className="font-mono text-slate-400 tabular-nums">
                  #{lastIngestResult.frameCounter}
                </span>
              </div>
              <p className="p-3 rounded-xl bg-slate-800 text-slate-200 font-mono text-[11px] leading-relaxed">
                {lastIngestResult.message}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400">Belum ada paket uji yang dikirim.</p>
          )}
        </div>
      </div>
    </div>
  );
};
