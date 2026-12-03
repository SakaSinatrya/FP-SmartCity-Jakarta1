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

export type DensityFactors = Record<WasteCategory, number>;

export interface ToastNotification {
  id: string;
  title: string;
  message: string;
  variant: 'success' | 'warning' | 'error' | 'info';
  channel?: 'System' | 'WhatsApp Push' | 'LoRaWAN Ingest';
  createdAt: string;
}
