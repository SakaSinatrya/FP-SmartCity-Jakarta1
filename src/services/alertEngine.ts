import { MasterTps, SystemAlert, WasteCategory } from '../types/smartWaste';

/**
 * Proses 3.0 — Mesin Evaluasi Ambang Kapasitas & Deteksi Pencampuran
 */
export function evaluateCapacityAlert(
  tps: MasterTps,
  weightsByCat: Record<WasteCategory, number>,
  existingAlerts: SystemAlert[],
  nextSeq: number
): SystemAlert | null {
  const totalKg =
    weightsByCat.organik + weightsByCat.anorganik + weightsByCat.b3 + weightsByCat.residu;
  const pct = (totalKg / tps.max_capacity_kg) * 100;
  const nowIso = new Date().toISOString();

  if (pct >= tps.critical_threshold_pct) {
    const alreadyActive = existingAlerts.some(
      (a) => a.tps_id === tps.tps_id && a.type === 'capacity_critical' && !a.acknowledged
    );
    if (alreadyActive) return null;

    return {
      alert_id: `ALT-2026-${String(nextSeq).padStart(3, '0')}`,
      tps_id: tps.tps_id,
      severity: 'critical',
      type: 'capacity_critical',
      title: `Kapasitas Kritis ${pct.toFixed(1)}% (≥${tps.critical_threshold_pct}%)`,
      message: `${tps.name} mencapai ${totalKg.toFixed(1)} / ${tps.max_capacity_kg} kg (${pct.toFixed(1)}%). Segera kerahkan armada compactor.`,
      created_at: nowIso,
      acknowledged: false,
      wa_recipient: `Petugas & Kasatpel LH ${tps.kecamatan}`,
      wa_preview: `[SIPILAH KRITIS] ${tps.name} mencapai ${pct.toFixed(1)}% (${totalKg.toFixed(0)} kg). Mohon segera lakukan pengangkutan prioritas.`,
    };
  }

  if (pct >= tps.warning_threshold_pct) {
    const alreadyActive = existingAlerts.some(
      (a) =>
        a.tps_id === tps.tps_id &&
        (a.type === 'capacity_warning' || a.type === 'capacity_critical') &&
        !a.acknowledged
    );
    if (alreadyActive) return null;

    return {
      alert_id: `ALT-2026-${String(nextSeq).padStart(3, '0')}`,
      tps_id: tps.tps_id,
      severity: 'warning',
      type: 'capacity_warning',
      title: `Ambang Waspada Kapasitas ${pct.toFixed(1)}% (≥${tps.warning_threshold_pct}%)`,
      message: `${tps.name} mencapai ${totalKg.toFixed(1)} / ${tps.max_capacity_kg} kg (${pct.toFixed(1)}%). Persiapkan jadwal rit berikutnya.`,
      created_at: nowIso,
      acknowledged: false,
      wa_recipient: `Koordinator Petugas ${tps.name}`,
      wa_preview: `[SIPILAH WASPADA] ${tps.name} mencapai ${pct.toFixed(1)}% (${totalKg.toFixed(0)} kg). Siapkan pemuatan armada.`,
    };
  }

  return null;
}

export function evaluateHandoverMismatch(params: {
  sourceCategory: WasteCategory;
  loadedCategory: WasteCategory;
  expectedWeightKg: number;
  handoverWeightKg: number;
}): {
  variancePct: number;
  mixingSuspected: boolean;
  reasonSummary: string;
} {
  const { sourceCategory, loadedCategory, expectedWeightKg, handoverWeightKg } = params;
  const base = expectedWeightKg > 0 ? expectedWeightKg : 1;
  const variancePct = Number((((handoverWeightKg - expectedWeightKg) / base) * 100).toFixed(2));

  const categoryMixedToResidu = sourceCategory !== 'residu' && loadedCategory === 'residu';
  const categoryChanged = sourceCategory !== loadedCategory;
  const weightOutOfTolerance = Math.abs(variancePct) > 5;

  const mixingSuspected = categoryMixedToResidu || categoryChanged || weightOutOfTolerance;

  const reasons: string[] = [];
  if (categoryMixedToResidu) {
    reasons.push(`Kategori terpilah (${sourceCategory.toUpperCase()}) digabung ke muatan RESIDU`);
  } else if (categoryChanged) {
    reasons.push(
      `Ketidaksesuaian kategori (${sourceCategory.toUpperCase()} dimuat sebagai ${loadedCategory.toUpperCase()})`
    );
  }
  if (weightOutOfTolerance) {
    reasons.push(`Selisih berat ${variancePct > 0 ? '+' : ''}${variancePct}% melebihi toleransi ±5%`);
  }

  return {
    variancePct,
    mixingSuspected,
    reasonSummary: reasons.join(' • ') || 'Sesuai toleransi serah-terima (±5%) dan kategori cocok',
  };
}
