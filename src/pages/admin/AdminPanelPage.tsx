import React, { useState } from 'react';
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Database,
  FileLock2,
  Lock,
  Radio,
  RefreshCw,
  Send,
  Server,
  ShieldAlert,
  Sliders,
  Wifi,
  WifiOff,
  Zap,
} from 'lucide-react';
import { CATEGORY_MAP, convertKgToVolumeM3, WASTE_CATEGORIES } from '../../data/wasteMapping';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { DensityFactors, WasteCategory } from '../../types/smartWaste';

type AdminTab = 'simulator' | 'heartbeat' | 'master_rbac' | 'audit_log';

export const AdminPanelPage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const offlineMode = useSmartWasteStore((s) => s.offlineMode);
  const localBuffer = useSmartWasteStore((s) => s.localBuffer);
  const lastIngestResult = useSmartWasteStore((s) => s.lastIngestResult);

  const setOfflineMode = useSmartWasteStore((s) => s.setOfflineMode);
  const sendTelemetryPacket = useSmartWasteStore((s) => s.sendTelemetryPacket);
  const syncOfflineBuffer = useSmartWasteStore((s) => s.syncOfflineBuffer);
  const updateTpsMasterConfig = useSmartWasteStore((s) => s.updateTpsMasterConfig);
  const updateDensityFactors = useSmartWasteStore((s) => s.updateDensityFactors);
  const toggleRbacAccountActive = useSmartWasteStore((s) => s.toggleRbacAccountActive);

  const [activeTab, setActiveTab] = useState<AdminTab>('simulator');

  // Tab 1: IoT Simulator State
  const [simTpsId, setSimTpsId] = useState<string>('TPS-CPB-01');
  const [simVehicleRfid, setSimVehicleRfid] = useState<string>('GRB-CPB-04');
  const [simCategory, setSimCategory] = useState<WasteCategory>('organik');
  const [simWeightKg, setSimWeightKg] = useState<number>(145.5);

  // Tab 3: Master Config State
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

  const activeSimNode = d3.device_nodes.find((n) => n.tps_id === simTpsId);
  const previewVolumeM3 = convertKgToVolumeM3(simWeightKg, simCategory, d3.density_factors);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col xl:flex-row xl:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-[#1E3A8A] border border-blue-200">
              <Cpu className="w-3.5 h-3.5" /> Portal Administrasi Sistem & Edge Simulator (E6)
            </span>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              <Lock className="w-3.5 h-3.5" /> Segregation of Duties: Read-Only pada Transaksi D1
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Administrasi Sistem, Heartbeat LoRaWAN & Simulator Stasiun Timbang
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Uji pengiriman paket sensor Load Cell C3 + ESP32-S3, ketahanan Local Buffer ≥24 jam,
            manajemen Master D3, dan <em>Immutable Audit Log</em>
          </p>
        </div>

        {/* 4 Navigation Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs">
          {(
            [
              { id: 'simulator', label: '1. Simulator IoT & Buffer', icon: Radio },
              { id: 'heartbeat', label: '2. Heartbeat & Gateway', icon: Activity },
              { id: 'master_rbac', label: '3. Master D3 & RBAC', icon: Sliders },
              { id: 'audit_log', label: '4. Immutable Audit Log', icon: FileLock2 },
            ] as const
          ).map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg font-bold transition-all ${
                  active
                    ? 'bg-[#1E3A8A] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: IOT STASIUN TIMBANG & LORAWAN BUFFER SIMULATOR     */}
      {/* ========================================================= */}
      {activeTab === 'simulator' && (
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

            {/* 4 Physical Category Buttons on TPS Station */}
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

            {/* Weight Slider & Input (0 - 600 kg to test >500 kg rejection!) */}
            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <label className="text-xs font-extrabold text-slate-800">
                    Beban Terukur Load Cell C3 + HX711 (0 – 600 kg)
                  </label>
                  <p className="text-[11px] text-slate-500">
                    Rentang valid kalibrasi: <strong>0.5 kg – 500.0 kg</strong> (nilai &gt;500 kg
                    akan menguji penolakan anomali)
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
                  type="range"
                  min="0"
                  max="600"
                  step="0.5"
                  value={simWeightKg}
                  onChange={(e) => setSimWeightKg(Number(e.target.value))}
                  className="flex-1 accent-[#0F766E]"
                />
                <input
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

            {/* Primary Transmit + Anomaly Injection Buttons */}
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
            {/* Offline Mode Toggle & Local Buffer Queue */}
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
                    Saat koneksi LoRaWAN terputus, rekaman timbangan disimpan di <em>flash buffer</em>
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

              {/* Local Buffer Queue Box */}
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
                  <span>
                    Pulihkan Jaringan & Sinkronisasi Buffer ({localBuffer.length} Paket)
                  </span>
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
      )}

      {/* ========================================================= */}
      {/* TAB 2: HEARTBEAT PERANGKAT & GATEWAY RAK7289V2            */}
      {/* ========================================================= */}
      {activeTab === 'heartbeat' && (
        <div className="space-y-5">
          {/* Gateway Card */}
          <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-12 h-12 rounded-2xl bg-teal-50 text-[#0F766E] border border-teal-200 flex items-center justify-center shrink-0">
                  <Server className="w-6 h-6" />
                </div>
                <div>
                  <span className="text-[11px] font-mono font-bold text-slate-500">
                    {d3.gateway.gateway_id}
                  </span>
                  <h2 className="text-base font-extrabold text-slate-900">{d3.gateway.model}</h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {d3.gateway.frequency_plan} • {d3.gateway.lns_server}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs tabular-nums">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Backhaul Utama</p>
                  <p className="font-extrabold text-slate-900 mt-0.5">
                    {d3.gateway.backhaul_primary}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Cadangan Seluler</p>
                  <p className="font-extrabold text-teal-800 mt-0.5">{d3.gateway.backhaul_lte}</p>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <p className="text-[10px] font-bold uppercase text-slate-400">Kedaulatan Server</p>
                  <p className="font-extrabold text-slate-900 mt-0.5">
                    {d3.gateway.hosting_region}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200">
                  <p className="text-[10px] font-bold uppercase text-emerald-700">Uptime 30 Hari</p>
                  <p className="font-extrabold text-emerald-800 text-sm mt-0.5">
                    {d3.gateway.uptime_30d_pct}% (≥99%)
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* 3 ESP32-S3 Edge Nodes */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            {d3.device_nodes.map((node) => {
              const tps = d3.master_tps.find((t) => t.tps_id === node.tps_id);
              const isBuffering = node.status === 'buffering' || offlineMode;

              return (
                <div
                  key={node.device_id}
                  className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-4"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="font-mono text-xs font-extrabold text-[#1E3A8A]">
                        {node.device_id}
                      </span>
                      <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">
                        {tps?.name || node.tps_id}
                      </h3>
                      <p className="text-[11px] text-slate-500">{node.sensor_spec}</p>
                    </div>
                    <span
                      className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                        isBuffering
                          ? 'bg-amber-100 text-amber-800 border border-amber-300'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                      }`}
                    >
                      {isBuffering ? 'BUFFERING' : 'HEARTBEAT OK'}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 text-xs tabular-nums">
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-[10px] text-slate-400 font-bold">Kualitas Radio LoRa</p>
                      <p className="font-extrabold text-slate-900 mt-0.5">
                        {node.rssi_dbm} dBm / SNR {node.snr_db} dB
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-[10px] text-slate-400 font-bold">Daya & Panel Surya</p>
                      <p className="font-extrabold text-emerald-700 flex items-center gap-1 mt-0.5">
                        <BatteryCharging className="w-3.5 h-3.5" /> {node.battery_pct}% (Charging)
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-[10px] text-slate-400 font-bold">Frame Counter</p>
                      <p className="font-mono font-extrabold text-slate-900 mt-0.5">
                        #{node.last_frame_counter}
                      </p>
                    </div>
                    <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="text-[10px] text-slate-400 font-bold">Segel Selungkup IP65</p>
                      <p className="font-extrabold text-emerald-700 mt-0.5">{node.tamper_seal}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500 tabular-nums">
                    <span>MCU: {node.mcu_model}</span>
                    <span>Heartbeat: {node.last_heartbeat.slice(11, 19)}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 3: MASTER DATA, AMBANG BATAS & RBAC (D3)              */}
      {/* ========================================================= */}
      {activeTab === 'master_rbac' && (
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
                <strong>D3</strong>. Admin <strong>tidak memiliki akses ubah/hapus</strong> pada
                catatan penimbangan maupun serah-terima operasional di <strong>D1</strong> ({d1.tps_weighing_logs.length}{' '}
                rekaman terkunci Read-Only) dan <strong>tanpa akses</strong> ke data pribadi warga{' '}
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
                    <label className="block font-bold text-amber-700 mb-1">
                      Ambang Waspada (%)
                    </label>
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
                      <td className="py-3 px-2 uppercase font-extrabold text-[#1E3A8A]">
                        {acc.role}
                      </td>
                      <td className="py-3 px-2 text-slate-700 font-medium">{acc.d1_access}</td>
                      <td className="py-3 px-2">
                        <span
                          className={`text-[11px] font-bold ${
                            acc.d2_access.includes('NO ACCESS')
                              ? 'text-red-600'
                              : 'text-emerald-700'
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
      )}

      {/* ========================================================= */}
      {/* TAB 4: IMMUTABLE AUDIT LOG (D3 APPEND-ONLY)               */}
      {/* ========================================================= */}
      {activeTab === 'audit_log' && (
        <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                <FileLock2 className="w-5 h-5 text-[#1E3A8A]" />
                <span>Immutable Audit Log Sistem (D3.audit_logs)</span>
              </h2>
              <p className="text-xs text-slate-500">
                Bersifat <em>append-only</em> (tanpa fitur edit atau hapus bagi seluruh peran termasuk
                Admin) untuk akuntabilitas penuh
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
              <CheckCircle2 className="w-3.5 h-3.5" /> Integritas Log Terkunci ({d3.audit_logs.length}{' '}
              Entri)
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                  <th className="py-2.5 px-3">ID Log</th>
                  <th className="py-2.5 px-2">Waktu (ISO)</th>
                  <th className="py-2.5 px-2">Aktor & Peran</th>
                  <th className="py-2.5 px-2">Aksi</th>
                  <th className="py-2.5 px-2">Target</th>
                  <th className="py-2.5 px-3">Rincian Jejak Audit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 tabular-nums">
                {d3.audit_logs.map((log) => (
                  <tr key={log.log_id} className="hover:bg-slate-50">
                    <td className="py-2.5 px-3 font-mono font-bold text-slate-800">
                      {log.log_id}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                      {log.timestamp.slice(0, 19).replace('T', ' ')}
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <span className="font-bold text-slate-800">{log.actor_id}</span>{' '}
                      <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                        {log.actor_role}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 whitespace-nowrap">
                      <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#1E3A8A] border border-blue-200">
                        {log.action}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 font-mono font-semibold text-slate-700">
                      {log.target}
                    </td>
                    <td className="py-2.5 px-3 text-slate-600">{log.detail}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
