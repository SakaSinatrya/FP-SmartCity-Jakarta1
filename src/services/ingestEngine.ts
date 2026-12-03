import { convertKgToVolumeM3 } from '../data/wasteMapping';
import {
  D3MasterStore,
  TpsWeighingLog,
  ValidationStatus,
  WasteCategory,
} from '../types/smartWaste';

export interface TelemetryPacketInput {
  tps_id: string;
  device_id: string;
  frame_counter: number;
  vehicle_rfid: string;
  category: WasteCategory;
  weight_kg: number;
  timestamp_device?: string;
  was_buffered?: boolean;
  simulate_spike?: boolean;
}

export interface IngestValidationResult {
  accepted: boolean;
  status: ValidationStatus;
  reason?: string;
  logEntry: TpsWeighingLog;
}

/**
 * Proses 1.0 — Layanan Ingest & Validasi Telemetri LoRaWAN
 * Memeriksa:
 * 1. Registrasi ID perangkat pada D3
 * 2. Anti-replay frame_counter (> nilai sebelumnya)
 * 3. Rentang berat wajar Load Cell C3 (0.5 kg <= berat <= 500 kg) & deteksi lonjakan ekstrem
 * 4. Konversi otomatis berat (kg) -> volume (m3) sesuai faktor massa jenis kategori di D3
 */
export function processTelemetryIngest(
  packet: TelemetryPacketInput,
  d3: D3MasterStore,
  seqIndex: number
): IngestValidationResult {
  const nowIso = new Date().toISOString();
  const tsDevice = packet.timestamp_device || nowIso;
  const logId = `WGH-${nowIso.slice(0, 10).replace(/-/g, '')}-${String(seqIndex).padStart(3, '0')}`;

  const node = d3.device_nodes.find(
    (n) => n.device_id === packet.device_id && n.tps_id === packet.tps_id
  );

  if (!node) {
    return {
      accepted: false,
      status: 'rejected_device',
      reason: `Perangkat ${packet.device_id} tidak terdaftar untuk ${packet.tps_id} pada Master D3`,
      logEntry: {
        id: logId,
        tps_id: packet.tps_id,
        device_id: packet.device_id,
        frame_counter: packet.frame_counter,
        vehicle_rfid: packet.vehicle_rfid,
        category: packet.category,
        weight_kg: packet.weight_kg,
        volume_m3: 0,
        timestamp_device: tsDevice,
        timestamp_ingested: nowIso,
        was_buffered: Boolean(packet.was_buffered),
        validation_status: 'rejected_device',
        rejection_reason: 'ID perangkat tidak terdaftar pada D3',
        settled_in_rit: true,
      },
    };
  }

  // Anti-replay check
  if (packet.frame_counter <= node.last_frame_counter) {
    const reason = `Anti-Replay: frame_counter #${packet.frame_counter} <= frame terakhir #${node.last_frame_counter}`;
    return {
      accepted: false,
      status: 'rejected_replay',
      reason,
      logEntry: {
        id: logId,
        tps_id: packet.tps_id,
        device_id: packet.device_id,
        frame_counter: packet.frame_counter,
        vehicle_rfid: packet.vehicle_rfid,
        category: packet.category,
        weight_kg: packet.weight_kg,
        volume_m3: 0,
        timestamp_device: tsDevice,
        timestamp_ingested: nowIso,
        was_buffered: Boolean(packet.was_buffered),
        validation_status: 'rejected_replay',
        rejection_reason: reason,
        settled_in_rit: true,
      },
    };
  }

  // Range check (0.5 kg - 500 kg)
  if (packet.weight_kg < 0.5 || packet.weight_kg > 500) {
    const reason = `Berat ${packet.weight_kg.toFixed(1)} kg di luar rentang kalibrasi Load Cell C3 (0.5 – 500.0 kg)`;
    return {
      accepted: false,
      status: 'rejected_range',
      reason,
      logEntry: {
        id: logId,
        tps_id: packet.tps_id,
        device_id: packet.device_id,
        frame_counter: packet.frame_counter,
        vehicle_rfid: packet.vehicle_rfid,
        category: packet.category,
        weight_kg: packet.weight_kg,
        volume_m3: 0,
        timestamp_device: tsDevice,
        timestamp_ingested: nowIso,
        was_buffered: Boolean(packet.was_buffered),
        validation_status: 'rejected_range',
        rejection_reason: reason,
        settled_in_rit: true,
      },
    };
  }

  // Extreme spike check
  if (packet.simulate_spike) {
    const reason = `Deteksi lonjakan impuls tidak wajar (spike >350% delta/detik pada HX711)`;
    return {
      accepted: false,
      status: 'rejected_spike',
      reason,
      logEntry: {
        id: logId,
        tps_id: packet.tps_id,
        device_id: packet.device_id,
        frame_counter: packet.frame_counter,
        vehicle_rfid: packet.vehicle_rfid,
        category: packet.category,
        weight_kg: packet.weight_kg,
        volume_m3: 0,
        timestamp_device: tsDevice,
        timestamp_ingested: nowIso,
        was_buffered: Boolean(packet.was_buffered),
        validation_status: 'rejected_spike',
        rejection_reason: reason,
        settled_in_rit: true,
      },
    };
  }

  const volume_m3 = convertKgToVolumeM3(packet.weight_kg, packet.category, d3.density_factors);

  return {
    accepted: true,
    status: 'valid',
    logEntry: {
      id: logId,
      tps_id: packet.tps_id,
      device_id: packet.device_id,
      frame_counter: packet.frame_counter,
      vehicle_rfid: packet.vehicle_rfid,
      category: packet.category,
      weight_kg: Number(packet.weight_kg.toFixed(1)),
      volume_m3,
      timestamp_device: tsDevice,
      timestamp_ingested: nowIso,
      was_buffered: Boolean(packet.was_buffered),
      validation_status: 'valid',
      settled_in_rit: false,
    },
  };
}
