import { D2PersonalStore } from '../types';

export function createD2Seed(): D2PersonalStore {
  return {
    citizen_profile: {
      citizen_uid: 'USR-WRG-088',
      display_name: 'Budi Santoso',
      rw_code: 'RW 04',
      kelurahan: 'Cempaka Putih Barat',
      kecamatan: 'Cempaka Putih',
      tps_terdekat: 'TPS-CPB-01',
      phone_masked: '+62812****890',
      consent_uu_pdp: true,
      retention_expiry: '2027-12-03',
      points_balance: 2450,
    },
    my_report_links: [
      { report_id: 'LPR-2026-042', citizen_uid: 'USR-WRG-088' },
      { report_id: 'LPR-2026-041', citizen_uid: 'USR-WRG-088' },
      { report_id: 'LPR-2026-040', citizen_uid: 'USR-WRG-088' },
    ],
    waste_deposits: [
      {
        deposit_id: 'DEP-2026-112',
        citizen_uid: 'USR-WRG-088',
        category: 'anorganik',
        weight_kg: 4.2,
        points_earned: 420,
        bank_sampah_unit: 'BSU Cempaka Bersih RW 04',
        timestamp: '2026-12-02T16:10:00+07:00',
      },
      {
        deposit_id: 'DEP-2026-108',
        citizen_uid: 'USR-WRG-088',
        category: 'organik',
        weight_kg: 6.5,
        points_earned: 325,
        bank_sampah_unit: 'BSU Cempaka Bersih RW 04',
        timestamp: '2026-11-29T09:20:00+07:00',
      },
      {
        deposit_id: 'DEP-2026-101',
        citizen_uid: 'USR-WRG-088',
        category: 'b3',
        weight_kg: 1.4,
        points_earned: 210,
        bank_sampah_unit: 'Drop-Box B3 Sudin LH RW 04',
        timestamp: '2026-11-25T15:45:00+07:00',
      },
      {
        deposit_id: 'DEP-2026-094',
        citizen_uid: 'USR-WRG-088',
        category: 'anorganik',
        weight_kg: 8.5,
        points_earned: 850,
        bank_sampah_unit: 'BSU Cempaka Bersih RW 04',
        timestamp: '2026-11-19T10:05:00+07:00',
      },
      {
        deposit_id: 'DEP-2026-087',
        citizen_uid: 'USR-WRG-088',
        category: 'organik',
        weight_kg: 12.9,
        points_earned: 645,
        bank_sampah_unit: 'BSU Cempaka Bersih RW 04',
        timestamp: '2026-11-12T08:50:00+07:00',
      },
    ],
  };
}
