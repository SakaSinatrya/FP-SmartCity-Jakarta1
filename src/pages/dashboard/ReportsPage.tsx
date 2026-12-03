import React, { useMemo, useState } from 'react';
import {
  Building2,
  CheckCircle2,
  Download,
  FileCode2,
  FileSpreadsheet,
  Lock,
  MessageSquareWarning,
  ShieldCheck,
} from 'lucide-react';
import {
  buildFormat6Rows,
  downloadFormat6File,
  ExportPeriod,
  generateFormat6Csv,
  TargetExternalSystem,
} from '../../services/format6Exporter';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenReportStatus } from '../../types/smartWaste';

export const ReportsPage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d3 = useSmartWasteStore((s) => s.d3);
  const logFormat6Export = useSmartWasteStore((s) => s.logFormat6Export);
  const updateCitizenReportStatus = useSmartWasteStore((s) => s.updateCitizenReportStatus);

  const [aggregationLevel, setAggregationLevel] = useState<'rw' | 'tps' | 'kelurahan'>('rw');
  const [period, setPeriod] = useState<ExportPeriod>('harian');
  const [targetSystem, setTargetSystem] = useState<TargetExternalSystem>('SIPSN');
  const [kecamatanFilter, setKecamatanFilter] = useState<string>('ALL');
  const [showCsvPreview, setShowCsvPreview] = useState(false);

  const format6Rows = useMemo(
    () => buildFormat6Rows(d1, d3, period, kecamatanFilter),
    [d1, d3, period, kecamatanFilter]
  );

  // Higher-level grouped views (Per TPS or Per Kelurahan) derived from RW rows
  const groupedSummaryRows = useMemo(() => {
    if (aggregationLevel === 'rw') return null;

    const map = new Map<
      string,
      {
        groupKey: string;
        subLabel: string;
        rumahMemilah: number;
        totalRumah: number;
        organik: number;
        anorganik: number;
        b3: number;
        residu: number;
        totalKg: number;
        totalM3: number;
        rits: number;
      }
    >();

    format6Rows.forEach((r) => {
      const key = aggregationLevel === 'tps' ? r.tps_id : `Kel. ${r.kelurahan}`;
      const subLabel =
        aggregationLevel === 'tps'
          ? d3.master_tps.find((t) => t.tps_id === r.tps_id)?.name || r.kelurahan
          : `Kec. ${r.kecamatan}`;

      const prev = map.get(key) || {
        groupKey: key,
        subLabel,
        rumahMemilah: 0,
        totalRumah: 0,
        organik: 0,
        anorganik: 0,
        b3: 0,
        residu: 0,
        totalKg: 0,
        totalM3: 0,
        rits: 0,
      };

      prev.rumahMemilah += typeof r.jumlah_rumah_memilah === 'number' ? r.jumlah_rumah_memilah : 0;
      prev.totalRumah += typeof r.total_rumah_rw === 'number' ? r.total_rumah_rw : 0;
      prev.organik += r.organik_kg;
      prev.anorganik += r.anorganik_kg;
      prev.b3 += r.b3_kg;
      prev.residu += r.residu_kg;
      prev.totalKg += r.total_berat_kg;
      prev.totalM3 += r.total_volume_m3;
      prev.rits = Math.max(prev.rits, r.jumlah_rit_terverifikasi);
      map.set(key, prev);
    });

    return Array.from(map.values());
  }, [aggregationLevel, format6Rows, d3.master_tps]);

  const handleExport = (format: 'csv' | 'json') => {
    downloadFormat6File(
      format6Rows,
      format,
      period,
      targetSystem,
      d3.min_households_anonymity
    );
    logFormat6Export(format, period, targetSystem, format6Rows.length);
  };

  const csvPreviewText = useMemo(() => generateFormat6Csv(format6Rows), [format6Rows]);

  const issueLabelMap: Record<string, string> = {
    tumpukan_sampah: 'Tumpukan Sampah di TPS',
    buang_liar: 'Pembuangan Sampah Liar',
    telat_angkut: 'Keterlambatan Angkut',
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-teal-50 text-teal-800 border border-teal-200 mb-1.5">
            <ShieldCheck className="w-3.5 h-3.5" /> Pelaporan Berjenjang Pergub DKI No. 77 Tahun 2020
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
            Rekapitulasi Wilayah, Ekspor Format 6 & Laporan Warga Anonim
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Integrasi berkas standar ke BPS-RW, Pesapa Kawan, dan SIPSN KLH dengan jaminan
            anonimisasi UU No. 27/2022 (UU PDP)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={kecamatanFilter}
            onChange={(e) => setKecamatanFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-slate-50 text-xs font-bold text-slate-700"
          >
            <option value="ALL">Semua Kecamatan Pilot</option>
            <option value="Cempaka Putih">Kec. Cempaka Putih</option>
            <option value="Kemayoran">Kec. Kemayoran</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-slate-50 text-xs">
            {(
              [
                { id: 'rw', label: 'Tingkat RW' },
                { id: 'tps', label: 'Tingkat TPS' },
                { id: 'kelurahan', label: 'Tingkat Kelurahan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => setAggregationLevel(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-colors ${
                  aggregationLevel === tab.id
                    ? 'bg-[#0F766E] text-white shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Format 6 Export Control & Privacy Notice Panel */}
      <div className="bg-gradient-to-br from-white to-teal-50/40 rounded-2xl border border-teal-200/80 p-5 shadow-sm">
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-center">
          <div className="xl:col-span-7 space-y-2.5">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-[#0F766E]" />
              <h2 className="text-base font-extrabold text-slate-900">
                Generator Ekspor Berkas Format 6 (E5 — CSV & JSON)
              </h2>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Menghasilkan berkas rekapitulasi terstruktur yang memuat kepatuhan "Rumah Memilah",
              berat (kg), volume terkonversi (m³), persentase terpilah, dan jumlah rit
              terverifikasi untuk pelaporan berjenjang kelurahan hingga provinsi.
            </p>

            {/* UU PDP Privacy Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-semibold">
              <Lock className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>
                Data agregat anonim dari <strong>D1</strong> — memenuhi ambang minimum ≥
                {d3.min_households_anonymity} rumah tangga per RW & tanpa akses identitas pribadi{' '}
                <strong>D2</strong> (UU PDP).
              </span>
            </div>
          </div>

          <div className="xl:col-span-5 bg-white p-4 rounded-xl border border-slate-200 space-y-3">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-bold text-slate-600 mb-1">Periode Laporan</label>
                <select
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as ExportPeriod)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-800 bg-white"
                >
                  <option value="harian">Harian (Hari Ini)</option>
                  <option value="mingguan">Mingguan (7 Hari)</option>
                  <option value="bulanan">Bulanan (14 Hari Simulasi)</option>
                </select>
              </div>
              <div>
                <label className="block font-bold text-slate-600 mb-1">Sistem Tujuan (E5)</label>
                <select
                  value={targetSystem}
                  onChange={(e) => setTargetSystem(e.target.value as TargetExternalSystem)}
                  className="w-full px-3 py-2 rounded-lg border border-slate-300 font-semibold text-slate-800 bg-white"
                >
                  <option value="BPS-RW">BPS-RW DKI Jakarta</option>
                  <option value="Pesapa Kawan">Pesapa Kawan DLH</option>
                  <option value="SIPSN">SIPSN Kementerian LH</option>
                </select>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <button
                onClick={() => handleExport('csv')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-bold text-xs shadow-sm transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Unduh CSV (Format 6)</span>
              </button>
              <button
                onClick={() => handleExport('json')}
                className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#1E3A8A] hover:bg-blue-900 text-white font-bold text-xs shadow-sm transition-colors"
              >
                <FileCode2 className="w-4 h-4" />
                <span>Unduh JSON (Format 6)</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => setShowCsvPreview((v) => !v)}
              className="w-full text-center text-[11px] font-semibold text-teal-700 hover:underline"
            >
              {showCsvPreview
                ? 'Sembunyikan Pratinjau Struktur CSV Format 6'
                : 'Lihat Pratinjau Struktur Kolom CSV Format 6'}
            </button>
          </div>
        </div>

        {showCsvPreview && (
          <div className="mt-4 p-3.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto">
            <pre>{csvPreviewText}</pre>
          </div>
        )}
      </div>

      {/* Multi-Level Recapitulation Table (F5 & F9) */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#0F766E]" />
              <span>
                Tabel Rekapitulasi Berjenjang (
                {aggregationLevel === 'rw'
                  ? 'Per RW'
                  : aggregationLevel === 'tps'
                  ? 'Per Stasiun TPS'
                  : 'Per Kelurahan'}
                )
              </span>
            </h3>
            <p className="text-xs text-slate-500">
              Menampilkan berat per kategori, volume terkonversi (m³), proporsi terpilah,
              dan tingkat kepatuhan "Rumah Memilah"
            </p>
          </div>
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            Periode: {period.toUpperCase()}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
                <th className="py-3 px-3">Wilayah / Unit</th>
                <th className="py-3 px-2 text-right">Rumah Memilah</th>
                <th className="py-3 px-2 text-right text-emerald-700">Organik (kg)</th>
                <th className="py-3 px-2 text-right text-blue-700">Anorganik (kg)</th>
                <th className="py-3 px-2 text-right text-red-700">B3 (kg)</th>
                <th className="py-3 px-2 text-right text-slate-600">Residu (kg)</th>
                <th className="py-3 px-2 text-right">Total Berat</th>
                <th className="py-3 px-2 text-right">Volume (m³)</th>
                <th className="py-3 px-2 text-right">% Terpilah</th>
                <th className="py-3 px-3 text-center">Kepatuhan RW</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {aggregationLevel === 'rw'
                ? format6Rows.map((row) => {
                    const compliantBadge =
                      row.persen_kepatuhan_rw >= 60
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : row.persen_kepatuhan_rw >= 45
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-red-50 text-red-700 border-red-200';

                    return (
                      <tr key={`${row.kelurahan}-${row.rw}`} className="hover:bg-slate-50">
                        <td className="py-3 px-3">
                          <p className="font-extrabold text-slate-900">
                            {row.rw} — Kel. {row.kelurahan}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            Kec. {row.kecamatan} • Induk: <span className="font-mono">{row.tps_id}</span>
                          </p>
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-slate-700">
                          {row.jumlah_rumah_memilah} / {row.total_rumah_rw} KK
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-emerald-700">
                          {row.organik_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-blue-700">
                          {row.anorganik_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-red-700">
                          {row.b3_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-slate-600">
                          {row.residu_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right font-extrabold text-slate-900">
                          {row.total_berat_kg.toLocaleString('id-ID')} kg
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-teal-800">
                          {row.total_volume_m3.toFixed(2)} m³
                        </td>
                        <td className="py-3 px-2 text-right font-extrabold text-emerald-700">
                          {row.persen_terpilah.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${compliantBadge}`}
                          >
                            {row.persen_kepatuhan_rw.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })
                : groupedSummaryRows?.map((g) => {
                    const sortedPct =
                      g.totalKg > 0 ? ((g.organik + g.anorganik + g.b3) / g.totalKg) * 100 : 0;
                    const kepatuhanPct =
                      g.totalRumah > 0 ? (g.rumahMemilah / g.totalRumah) * 100 : 0;

                    return (
                      <tr key={g.groupKey} className="hover:bg-slate-50">
                        <td className="py-3 px-3">
                          <p className="font-extrabold text-slate-900">{g.groupKey}</p>
                          <p className="text-[11px] text-slate-500">{g.subLabel}</p>
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-slate-700">
                          {g.rumahMemilah} / {g.totalRumah} KK
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-emerald-700">
                          {g.organik.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-blue-700">
                          {g.anorganik.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-red-700">
                          {g.b3.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-slate-600">
                          {g.residu.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right font-extrabold text-slate-900">
                          {g.totalKg.toFixed(1)} kg
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-teal-800">
                          {g.totalM3.toFixed(2)} m³
                        </td>
                        <td className="py-3 px-2 text-right font-extrabold text-emerald-700">
                          {sortedPct.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border bg-teal-50 text-teal-800 border-teal-200">
                            {kepatuhanPct.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    );
                  })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Anonymous Citizen Reports Monitoring Tab (F7 / D1 Anonim) */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
              <MessageSquareWarning className="w-4 h-4 text-amber-600" />
              <span>Pemantauan Tiket Laporan Kejadian Warga (D1 — Tanpa Identitas Pribadi)</span>
            </h3>
            <p className="text-xs text-slate-500">
              Nama, NIK, dan nomor telepon pelapor disembunyikan penuh sesuai pemisahan skema D1 vs
              D2 (UU PDP)
            </p>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> PII Pelapor Terisolasi di D2
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {d1.citizen_reports_anonymized.map((rep) => {
            const statusColors: Record<CitizenReportStatus, string> = {
              terkirim: 'bg-slate-100 text-slate-700 border-slate-300',
              diverifikasi: 'bg-blue-50 text-blue-700 border-blue-200',
              diproses: 'bg-amber-50 text-amber-800 border-amber-200',
              selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
            };

            return (
              <div
                key={rep.report_id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/60 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-slate-900">
                      {rep.report_id}
                    </span>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full border ${
                        statusColors[rep.status]
                      }`}
                    >
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-[#0F766E]">
                    {issueLabelMap[rep.issue_type] || rep.issue_type}
                  </p>
                  <p className="text-[11px] font-semibold text-slate-600">
                    {rep.rw_code} • Kel. {rep.kelurahan} ({rep.tps_id})
                  </p>
                  <p className="text-xs text-slate-700 leading-relaxed bg-white p-2.5 rounded-lg border border-slate-200/80">
                    "{rep.description}"
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-200 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[11px] text-slate-400">Ubah Status:</span>
                  <select
                    value={rep.status}
                    onChange={(e) =>
                      updateCitizenReportStatus(
                        rep.report_id,
                        e.target.value as CitizenReportStatus,
                        'pimpinan'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white font-bold text-slate-800 text-xs"
                  >
                    <option value="terkirim">1. Terkirim</option>
                    <option value="diverifikasi">2. Diverifikasi</option>
                    <option value="diproses">3. Dalam Penanganan</option>
                    <option value="selesai">4. Selesai</option>
                  </select>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
