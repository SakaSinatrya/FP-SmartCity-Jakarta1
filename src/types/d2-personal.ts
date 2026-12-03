import { WasteCategory } from './common';

export interface CitizenProfile {
  citizen_uid: string;
  member_id: string;
  display_name: string;
  nik_masked: string;
  rt_code: string;
  rw_code: string;
  kelurahan: string;
  kecamatan: string;
  address_line: string;
  bank_sampah_unit: string;
  tps_terdekat: string;
  phone_masked: string;
  consent_uu_pdp: boolean;
  retention_expiry: string;
  points_balance: number;
  account_deleted?: boolean;
}

export interface WasteDeposit {
  deposit_id: string;
  citizen_uid: string;
  category: WasteCategory;
  weight_kg: number;
  points_earned: number;
  bank_sampah_unit: string;
  timestamp: string;
}

export interface RewardRedemption {
  redemption_id: string;
  citizen_uid: string;
  reward_id: string;
  reward_title: string;
  points_spent: number;
  voucher_code: string;
  timestamp: string;
}

export interface CitizenReportLink {
  report_id: string;
  citizen_uid: string;
}

export interface D2PersonalStore {
  citizen_profile: CitizenProfile;
  waste_deposits: WasteDeposit[];
  reward_redemptions: RewardRedemption[];
  my_report_links: CitizenReportLink[];
}
