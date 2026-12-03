import {
  AlertSeverity,
  AlertType,
  CitizenIssueType,
  CitizenReportStatus,
  ScheduleStatus,
  ValidationStatus,
  WasteCategory,
} from './common';

// ====================================================
// D1: DATA OPERASIONAL TPS ([INT] / BEBAS DATA PRIBADI)
// ====================================================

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
  date: string;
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
