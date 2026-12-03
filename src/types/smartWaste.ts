export type WasteCategory = 'organik' | 'anorganik' | 'b3' | 'residu';

export type UserRole = 'pimpinan' | 'petugas' | 'warga' | 'admin';

export type ValidationStatus =
  | 'valid'
  | 'rejected_range'
  | 'rejected_spike'
  | 'rejected_replay'
  | 'rejected_device';

export type CitizenIssueType = 'tumpukan_sampah' | 'buang_liar' | 'telat_angkut';

export type CitizenReportStatus = 'terkirim' | 'diverifikasi' | 'diproses' | 'selesai';

export type AlertSeverity = 'critical' | 'warning' | 'info';

export type AlertType =
  | 'capacity_critical'
  | 'capacity_warning'
  | 'pickup_late'
  | 'mixing_suspected'
  | 'citizen_report'
  | 'ingest_anomaly';

export type ScheduleStatus = 'terjadwal' | 'sedang_diangkut' | 'selesai' | 'terlambat';

// ==========================================
// D1: DATA OPERASIONAL TPS ([INT] / ANONIM)
// ==========================================
export interface TpsWeighingLog {
  id: string;
  tps_id: string;
  device_id: string;
  frame_counter: number;
  vehicle_rfid: string;
  category: WasteCategory;
  weight_kg: number;
  volume_m3: number;
  timestamp_device: string;
  timestamp_ingested: string;
  was_buffered: boolean;
  validation_status: ValidationStatus;
  rejection_reason?: string;
  settled_in_rit?: boolean;
}

export interface RitHandover {
  id: string;
  tps_id: string;
  truck_rfid: string;
  officer_role_id: string;
  category: WasteCategory;
  target_category_loaded: WasteCategory;
  expected_weight_kg: number;
  handover_weight_kg: number;
  variance_pct: number;
  mixing_suspected: boolean;
  mismatch_reason?: string;
  status: 'verified' | 'mismatch_flagged';
  timestamp: string;
}

export interface CitizenReportAnonymized {
  report_id: string;
  tps_id: string;
  kecamatan: string;
  kelurahan: string;
  rw_code: string;
  issue_type: CitizenIssueType;
  description: string;
  photo_name?: string;
  status: CitizenReportStatus;
  created_at: string;
  updated_at: string;
}

export interface DailyWasteHistory {
  date: string; // YYYY-MM-DD
  tps_id: string;
  organik_kg: number;
  anorganik_kg: number;
  b3_kg: number;
  residu_kg: number;
  verified_rits: number;
}

export interface RwComplianceAggregate {
  rw_id: string;
  rw_label: string;
  kelurahan: string;
  kecamatan: string;
  tps_id: string;
  jumlah_rumah_memilah: number;
  total_rumah_rw: number;
  monthly_trend: { month: string; pct: number }[];
  best_category: WasteCategory;
}

export interface PickupSchedule {
  schedule_id: string;
  tps_id: string;
  target_time: string;
  truck_rfid: string;
  driver_name: string;
  estimated_kg: number;
  categories: WasteCategory[];
  status: ScheduleStatus;
  delay_minutes?: number;
}

export interface SystemAlert {
  alert_id: string;
  tps_id: string;
  severity: AlertSeverity;
  type: AlertType;
  title: string;
  message: string;
  created_at: string;
  acknowledged: boolean;
  acknowledged_by?: string;
  wa_recipient?: string;
  wa_preview?: string;
}

export interface D1OperationalStore {
  tps_weighing_logs: TpsWeighingLog[];
  rit_handovers: RitHandover[];
  citizen_reports_anonymized: CitizenReportAnonymized[];
  daily_history: DailyWasteHistory[];
  rw_compliance: RwComplianceAggregate[];
  pickup_schedules: PickupSchedule[];
  alerts: SystemAlert[];
  current_tps_weights: Record<string, Record<WasteCategory, number>>;
}

// ==========================================
// D2: DATA PRIBADI WARGA & SETORAN ([PRB])
// ==========================================
export interface CitizenProfile {
  citizen_uid: string;
  display_name: string;
  rw_code: string;
  kelurahan: string;
  kecamatan: string;
  tps_terdekat: string;
  phone_masked: string;
  consent_uu_pdp: boolean;
  retention_expiry: string;
  points_balance: number;
}

export interface WasteDeposit {
  deposit_id: string;
  citizen_uid: string;
  category: Exclude<WasteCategory, 'residu'>;
  weight_kg: number;
  points_earned: number;
  bank_sampah_unit: string;
  timestamp: string;
}

export interface CitizenReportLink {
  report_id: string;
  citizen_uid: string;
}

export interface D2PersonalStore {
  citizen_profile: CitizenProfile;
  waste_deposits: WasteDeposit[];
  my_report_links: CitizenReportLink[];
}

// ==========================================
// D3: MASTER DATA, RBAC & AUDIT LOG ([INT])
// ==========================================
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

export type DensityFactors = Record<WasteCategory, number>;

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

// ==========================================
// EDGE BUFFER (ESP32-S3 LOCAL BUFFER >= 24H)
// ==========================================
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

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  variant: 'success' | 'warning' | 'error' | 'info';
  channel?: 'System' | 'WhatsApp Push' | 'LoRaWAN Ingest';
  createdAt: string;
}
