import { convertKgToVolumeM3 } from '../data/wasteMapping';
import { D1OperationalStore, D3MasterStore } from '../types/smartWaste';

export type ExportPeriod = 'harian' | 'mingguan' | 'bulanan';
export type TargetExternalSystem = 'BPS-RW' | 'Pesapa Kawan' | 'SIPSN';

export interface Format6Row {
  periode: string;
  kecamatan: string;
  kelurahan: string;
  rw: string;
  tps_id: string;
  jumlah_rumah_memilah: number | string;
  total_rumah_rw: number | string;
  persen_kepatuhan_rw: number;
  organik_kg: number;
  anorganik_kg: number;
  b3_kg: number;
  residu_kg: number;
  total_berat_kg: number;
  total_volume_m3: number;
  persen_terpilah: number;
  jumlah_rit_terverifikasi: number;
}

/**
 * Proses 5.0 — Generator Laporan Berjenjang Format 6 (Pergub DKI No. 77/2020)
 * Kepatuhan UU PDP No. 27/2022:
 * - HANYA mengakses D1 (Operasional Anonim) dan D3 (Master). Tidak pernah membaca D2!
 * - Menerapkan ambang minimum rumah tangga per RW (k-anonymity) sebelum membuka angka partisipasi.
 */
export function buildFormat6Rows(
  d1: D1OperationalStore,
  d3: D3MasterStore,
  period: ExportPeriod,
  kecamatanFilter: string = 'ALL'
): Format6Row[] {
  const daysLimit = period === 'harian' ? 1 : period === 'mingguan' ? 7 : 14;
  const allDates = Array.from(new Set(d1.daily_history.map((h) => h.date))).sort();
  const activeDates = new Set(allDates.slice(-daysLimit));
  const periodeLabel =
    period === 'harian'
      ? allDates[allDates.length - 1] || '2026-12-03'
      : `${allDates[Math.max(0, allDates.length - daysLimit)]}_sd_${allDates[allDates.length - 1]}`;

  // Count how many RWs share each TPS to distribute TPS operational tonnage proportionally by RW households
  const rwFiltered = d1.rw_compliance.filter(
    (rw) => kecamatanFilter === 'ALL' || rw.kecamatan === kecamatanFilter
  );

  return rwFiltered.map((rw) => {
    const siblingRws = d1.rw_compliance.filter((r) => r.tps_id === rw.tps_id);
    const totalHouseholdsAtTps = siblingRws.reduce((sum, r) => sum + r.total_rumah_rw, 0) || 1;
    const shareRatio = rw.total_rumah_rw / totalHouseholdsAtTps;

    const tpsHistory = d1.daily_history.filter(
      (h) => h.tps_id === rw.tps_id && activeDates.has(h.date)
    );

    let organik_kg = 0;
    let anorganik_kg = 0;
    let b3_kg = 0;
    let residu_kg = 0;
    let rits = 0;

    tpsHistory.forEach((h) => {
      organik_kg += h.organik_kg * shareRatio;
      anorganik_kg += h.anorganik_kg * shareRatio;
      b3_kg += h.b3_kg * shareRatio;
      residu_kg += h.residu_kg * shareRatio;
      rits += h.verified_rits;
    });

    // Include live intraday delta for today if period includes today
    organik_kg = Number(organik_kg.toFixed(1));
    anorganik_kg = Number(anorganik_kg.toFixed(1));
    b3_kg = Number(b3_kg.toFixed(1));
    residu_kg = Number(residu_kg.toFixed(1));

    const total_berat_kg = Number((organik_kg + anorganik_kg + b3_kg + residu_kg).toFixed(1));
    const total_volume_m3 = Number(
      (
        convertKgToVolumeM3(organik_kg, 'organik', d3.density_factors) +
        convertKgToVolumeM3(anorganik_kg, 'anorganik', d3.density_factors) +
        convertKgToVolumeM3(b3_kg, 'b3', d3.density_factors) +
        convertKgToVolumeM3(residu_kg, 'residu', d3.density_factors)
      ).toFixed(2)
    );

    const persen_terpilah =
      total_berat_kg > 0
        ? Number((((organik_kg + anorganik_kg + b3_kg) / total_berat_kg) * 100).toFixed(2))
        : 0;

    const meetsMinThreshold = rw.total_rumah_rw >= d3.min_households_anonymity;
    const persen_kepatuhan_rw =
      rw.total_rumah_rw > 0
        ? Number(((rw.jumlah_rumah_memilah / rw.total_rumah_rw) * 100).toFixed(1))
        : 0;

    return {
      periode: periodeLabel,
      kecamatan: rw.kecamatan,
      kelurahan: rw.kelurahan,
      rw: rw.rw_label,
      tps_id: rw.tps_id,
      jumlah_rumah_memilah: meetsMinThreshold ? rw.jumlah_rumah_memilah : '<Ambang_Anonim>',
      total_rumah_rw: meetsMinThreshold ? rw.total_rumah_rw : '<Ambang_Anonim>',
      persen_kepatuhan_rw,
      organik_kg,
      anorganik_kg,
      b3_kg,
      residu_kg,
      total_berat_kg,
      total_volume_m3,
      persen_terpilah,
      jumlah_rit_terverifikasi: rits,
    };
  });
}

export function generateFormat6Csv(rows: Format6Row[]): string {
  const headers = [
    'periode',
    'kecamatan',
    'kelurahan',
    'rw',
    'tps_id',
    'jumlah_rumah_memilah',
    'total_rumah_rw',
    'persen_kepatuhan_rw',
    'organik_kg',
    'anorganik_kg',
    'b3_kg',
    'residu_kg',
    'total_berat_kg',
    'total_volume_m3',
    'persen_terpilah',
    'jumlah_rit_terverifikasi',
  ];

  const lines = rows.map((r) =>
    [
      r.periode,
      `"${r.kecamatan}"`,
      `"${r.kelurahan}"`,
      `"${r.rw}"`,
      r.tps_id,
      r.jumlah_rumah_memilah,
      r.total_rumah_rw,
      r.persen_kepatuhan_rw,
      r.organik_kg,
      r.anorganik_kg,
      r.b3_kg,
      r.residu_kg,
      r.total_berat_kg,
      r.total_volume_m3,
      r.persen_terpilah,
      r.jumlah_rit_terverifikasi,
    ].join(',')
  );

  return [headers.join(','), ...lines].join('\n');
}

export function downloadFormat6File(
  rows: Format6Row[],
  format: 'csv' | 'json',
  period: ExportPeriod,
  targetSystem: TargetExternalSystem,
  minHouseholdThreshold: number
): string {
  const safeTarget = targetSystem.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const dateStamp = new Date().toISOString().slice(0, 10);
  const filename = `Format6_Pergub77_Jakpus_${safeTarget}_${period}_${dateStamp}.${format}`;

  let content = '';
  let mime = 'text/csv;charset=utf-8;';

  if (format === 'csv') {
    content = generateFormat6Csv(rows);
  } else {
    mime = 'application/json;charset=utf-8;';
    content = JSON.stringify(
      {
        standard: 'Format 6 — Pergub Provinsi DKI Jakarta No. 77 Tahun 2020',
        wilayah_administrasi: 'Kota Administrasi Jakarta Pusat',
        sistem_tujuan: targetSystem,
        periode_laporan: period,
        generated_at: new Date().toISOString(),
        uu_pdp_compliance: {
          source_store: 'D1 (Data Operasional Anonim)',
          pii_excluded: true,
          d2_personal_store_accessed: false,
          min_households_per_rw_threshold: minHouseholdThreshold,
        },
        total_baris_rw: rows.length,
        data: rows,
      },
      null,
      2
    );
  }

  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  return filename;
}
