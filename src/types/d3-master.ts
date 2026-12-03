import { DensityFactors, UserRole, WasteCategory } from './common';

// ==============================================================
// D3: MASTER DATA, RBAC & IMMUTABLE AUDIT LOG ([INT]) + EDGE BUF
// ==============================================================

export interface MasterTps {
  tps_id: string;
  name: string;
  kelurahan: string;
  kecamatan: 'Cempaka Putih' | 'Kemayoran';
  address: string;
  rw_coverage: string[];
  max_capacity_kg: number;
  warning_threshold_pct: number;
  critical_threshold_pct: number;
  pickup_sla_minutes: number;
  device_id: string;
  gateway_id: string;
  last_pickup_at: string;
  last_weighed_at: string;
}

export interface VehicleMaster {
  rfid: string;
  type: 'gerobak' | 'truk_compactor';
  label: string;
  assigned_area: string;
  max_load_kg: number;
}

export interface DeviceNodeStatus {
  device_id: string;
  tps_id: string;
  mcu_model: string;
  sensor_spec: string;
  last_frame_counter: number;
  rssi_dbm: number;
  snr_db: number;
  battery_pct: number;
  solar_charging: boolean;
  tamper_seal: 'AMAN (TERSEGEL)' | 'PERINGATAN TAMPER';
  last_heartbeat: string;
  status: 'online' | 'buffering';
}

export interface GatewayStatus {
  gateway_id: string;
  model: string;
  frequency_plan: string;
  backhaul_primary: 'Connected (Ethernet/PoE)' | 'Disconnected';
  backhaul_lte: 'Standby (LTE Cat 4)' | 'Active Failover (LTE Cat 4)';
  lns_server: string;
  hosting_region: string;
  uptime_30d_pct: number;
  tls_version: string;
}

export interface RbacAccount {
  account_id: string;
  name: string;
  title: string;
  role: UserRole;
  unit: string;
  mfa_required: boolean;
  d1_access: string;
  d2_access: string;
  d3_access: string;
  active: boolean;
}

export interface AuditLogEntry {
  log_id: string;
  actor_id: string;
  actor_role: UserRole | 'system_ingest';
  action: string;
  target: string;
  detail: string;
  timestamp: string;
}

export interface D3MasterStore {
  master_tps: MasterTps[];
  density_factors: DensityFactors;
  min_households_anonymity: number;
  vehicles: VehicleMaster[];
  device_nodes: DeviceNodeStatus[];
  gateway: GatewayStatus;
  rbac_accounts: RbacAccount[];
  audit_logs: AuditLogEntry[];
}

export interface BufferedLoRaPacket {
  packet_id: string;
  tps_id: string;
  device_id: string;
  frame_counter: number;
  vehicle_rfid: string;
  category: WasteCategory;
  weight_kg: number;
  timestamp_device: string;
}
