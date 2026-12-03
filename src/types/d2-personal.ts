import { WasteCategory } from './common';

// ==============================================================
// D2: DATA PRIBADI WARGA & SETORAN ([PRB] / TERPISAH — UU PDP)
// ==============================================================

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
