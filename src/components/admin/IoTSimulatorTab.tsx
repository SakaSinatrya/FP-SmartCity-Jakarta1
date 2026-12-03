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
import { CATEGORY_MAP, convertKgToVolumeM3, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { WasteCategory } from '../../types';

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
      {/* Left: Weighing Station Hardware Control Simulator */}
      <div className="xl:col-span-7 bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-extrabold text-slate-900">
              Simulator Stasiun Timbang TPS (E1 — Load Cell C3 + ESP32-S3)
            </h2>
            <p className="text-xs text-slate-500">
              Kirim paket uplink LoRaWAN AS923 ke Layanan Ingest (Proses 1.0)
            </p>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-slate-900 text-teal-300">
            {activeSimNode?.device_id} • Frame #{activeSimNode?.last_frame_counter}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Pilih Stasiun TPS Uji Coba
            </label>
            <select
              aria-label="Pilih Stasiun TPS Uji Coba"
              value={simTpsId}
              onChange={(e) => setSimTpsId(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-slate-900"
            >
              {d3.master_tps.map((t) => (
                <option key={t.tps_id} value={t.tps_id}>
                  {t.tps_id} — {t.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1.5">
              Tag RFID / QR Gerobak atau Truk
            </label>
            <select
              aria-label="Tag RFID atau QR Gerobak dan Truk"
              value={simVehicleRfid}
              onChange={(e) => setSimVehicleRfid(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-slate-900"
            >
              {d3.vehicles.map((v) => (
                <option key={v.rfid} value={v.rfid}>
                  {v.rfid} ({v.label})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* 4 Physical Category Buttons */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            4 Tombol Fisik Kategori Sampah (IP65 Push-Button Panel)
          </label>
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
                    backgroundColor: selected ? `${cat.colorHex}15` : undefined,
                  }}
                  className={`p-3 rounded-xl border-2 text-left transition-all ${
                    selected ? 'shadow-sm' : 'border-slate-200 hover:border-slate-300'
                  }`}
                >
                  <span
                    className="inline-block text-[10px] font-extrabold uppercase px-2 py-0.5 rounded text-white"
                    style={{ backgroundColor: cat.colorHex }}
                  >
                    {cat.shortLabel}
                  </span>
                  <p className="text-xs font-extrabold text-slate-900 mt-1.5">{cat.label}</p>
                  <p className="text-[10px] text-slate-500">
                    ρ = {d3.density_factors[cat.key]} kg/m³
                  </p>
                </button>
              );
            })}
          </div>
        </div>

        {/* Weight Slider & Input */}
        <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <label className="text-xs font-extrabold text-slate-800">
                Beban Terukur Load Cell C3 + HX711 (0 – 600 kg)
              </label>
              <p className="text-[11px] text-slate-500">
                Rentang valid kalibrasi: <strong>0.5 kg – 500.0 kg</strong> (nilai &gt;500 kg akan
                menguji penolakan anomali)
              </p>
            </div>
            <div className="text-right tabular-nums">
              <span
                className={`text-xl font-extrabold ${
                  simWeightKg < 0.5 || simWeightKg > 500 ? 'text-red-600' : 'text-slate-900'
                }`}
              >
                {simWeightKg.toFixed(1)} kg
              </span>
              <p className="text-[11px] font-bold text-teal-700">
                Konversi ≈ {previewVolumeM3.toFixed(3)} m³
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <input
              aria-label="Slider beban terukur Load Cell C3 dalam kilogram"
              type="range"
              min="0"
              max="600"
              step="0.5"
              value={simWeightKg}
              onChange={(e) => setSimWeightKg(Number(e.target.value))}
              className="flex-1 accent-[#0F766E]"
            />
            <input
              aria-label="Input angka beban terukur dalam kilogram"
              type="number"
              step="0.5"
              min="0"
              max="999"
              value={simWeightKg}
              onChange={(e) => setSimWeightKg(Number(e.target.value))}
              className="w-24 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-extrabold text-sm text-right tabular-nums"
            />
          </div>
        </div>

        {/* Transmit + Anomaly Injection Buttons */}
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
            className="w-full py-3.5 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
          >
            <Send className="w-4 h-4" />
            <span>
              {offlineMode
                ? 'Simpan Paket ke Local Buffer ESP32-S3 (Mode Offline)'
                : 'Kirim Paket Uplink LoRaWAN ke Layanan Ingest'}
            </span>
          </button>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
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
              className="py-2 px-3 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-800 font-bold text-[11px] flex items-center justify-center gap-1"
            >
              <AlertTriangle className="w-3.5 h-3.5" /> Uji Overload 545 kg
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
              className="py-2 px-3 rounded-xl border border-amber-200 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-[11px] flex items-center justify-center gap-1"
            >
              <ShieldAlert className="w-3.5 h-3.5" /> Uji Anti-Replay Frame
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
              className="py-2 px-3 rounded-xl border border-purple-200 bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-[11px] flex items-center justify-center gap-1"
            >
              <Zap className="w-3.5 h-3.5" /> Uji Lonjakan Spike HX711
            </button>
          </div>
        </div>
      </div>

      {/* Right: Offline Resilience Local Buffer >=24h & Ingest Output */}
      <div className="xl:col-span-5 space-y-5">
        <div
          className={`rounded-2xl border p-5 shadow-sm space-y-4 transition-all ${
            offlineMode
              ? 'bg-amber-50/70 border-amber-300 ring-1 ring-amber-200'
              : 'bg-white border-[#E2E8F0]'
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-900 text-white">
                Ketahanan Jaringan (NFR Offline ≥24 Jam)
              </span>
              <h3 className="text-base font-extrabold text-slate-900 mt-1.5">
                Simulasi Putus Jaringan & Local Buffer ESP32-S3
              </h3>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Saat koneksi LoRaWAN terputus, rekaman timbangan disimpan di <em>flash buffer</em>{' '}
                lokal dan dikirim berurutan saat jaringan pulih (<em>Zero Data Loss</em>).
              </p>
            </div>

            <button
              type="button"
              onClick={() => setOfflineMode(!offlineMode)}
              className={`px-3.5 py-2 rounded-xl font-extrabold text-xs flex items-center gap-1.5 shrink-0 shadow-sm transition-colors ${
                offlineMode
                  ? 'bg-amber-600 hover:bg-amber-700 text-white'
                  : 'bg-slate-900 hover:bg-slate-800 text-white'
              }`}
            >
              {offlineMode ? (
                <>
                  <WifiOff className="w-4 h-4" /> Mode Offline AKTIF
                </>
              ) : (
                <>
                  <Wifi className="w-4 h-4 text-emerald-400" /> Matikan Jaringan
                </>
              )}
            </button>
          </div>

          <div className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-slate-800">
                Antrean Flash Local Buffer ESP32-S3:
              </span>
              <span className="font-mono font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-800 tabular-nums">
                {localBuffer.length} Paket Tertunda
              </span>
            </div>

            {localBuffer.length === 0 ? (
              <p className="text-xs text-slate-400 py-3 text-center">
                Buffer kosong — seluruh paket telah tersinkronisasi ke server D1.
              </p>
            ) : (
              <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-1">
                {localBuffer.map((pkt) => (
                  <div
                    key={pkt.packet_id}
                    className="p-2 rounded-lg bg-amber-50 border border-amber-200 flex items-center justify-between text-[11px] tabular-nums"
                  >
                    <div>
                      <span className="font-mono font-extrabold text-amber-900">
                        {pkt.packet_id} (#{pkt.frame_counter})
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
              className="w-full py-2.5 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:bg-slate-200 disabled:text-slate-400 text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Pulihkan Jaringan & Sinkronisasi Buffer ({localBuffer.length} Paket)</span>
            </button>
          </div>
        </div>

        {/* Latest Ingest Result Inspector */}
        <div className="bg-slate-900 text-slate-100 rounded-2xl p-5 shadow-sm space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-extrabold uppercase tracking-wider text-teal-400">
              Output Mesin Validasi Ingest (Proses 1.0)
            </h3>
            <span className="text-[11px] font-mono text-slate-400">ChirpStack → MQTT</span>
          </div>

          {lastIngestResult ? (
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="text-slate-400">Status Validasi:</span>
                <span
                  className={`font-mono font-extrabold px-2 py-0.5 rounded ${
                    lastIngestResult.accepted
                      ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                      : 'bg-red-500/20 text-red-300 border border-red-500/40'
                  }`}
                >
                  {lastIngestResult.status}
                </span>
              </div>
              <div className="flex items-center justify-between tabular-nums">
                <span className="text-slate-400">ID Rekaman & Frame:</span>
                <span className="font-mono text-white">
                  {lastIngestResult.logId} (Frame #{lastIngestResult.frameCounter})
                </span>
              </div>
              <p className="p-3 rounded-xl bg-slate-800 text-slate-200 font-mono text-[11px] leading-relaxed">
                {lastIngestResult.message}
              </p>
            </div>
          ) : (
            <p className="text-xs text-slate-400 leading-relaxed">
              Belum ada paket simulasi baru yang dikirim pada sesi ini. Gunakan panel di sebelah
              kiri untuk menguji pengiriman telemetri LoRaWAN atau anomali berat.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
