import React, { useMemo, useState } from 'react';
import { Download, FileCode2 } from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import {
  buildFormat6Rows,
  downloadFormat6File,
  ExportPeriod,
  generateFormat6Csv,
  TargetExternalSystem,
} from '../../services/format6Exporter';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenReportStatus } from '../../types';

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
    downloadFormat6File(format6Rows, format, period, targetSystem, d3.min_households_anonymity);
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
      {/* Clean Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            Rekap Wilayah & Ekspor Format 6
          </h1>
          <InfoTooltip
            align="left"
            size="md"
            label="Info standar Pergub 77/2020 dan kepatuhan privasi ekspor"
            title="Standar Laporan & Privasi"
            content={
              <>
                <p>
                  Mengikuti struktur Format 6 Pergub DKI No. 77/2020 untuk pelaporan ke BPS-RW,
                  Pesapa Kawan, dan SIPSN.
                </p>
                <p>
                  Berkas hanya berisi data agregat anonim (ambang minimum ≥
                  {d3.min_households_anonymity} KK per RW) tanpa data pribadi warga sesuai UU PDP.
                </p>
              </>
            }
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            aria-label="Filter Kecamatan"
            value={kecamatanFilter}
            onChange={(e) => setKecamatanFilter(e.target.value)}
            className="px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="ALL">Semua Kecamatan</option>
            <option value="Cempaka Putih">Cempaka Putih</option>
            <option value="Kemayoran">Kemayoran</option>
          </select>

          <div className="inline-flex rounded-xl border border-slate-200 p-0.5 bg-white text-xs">
            {(
              [
                { id: 'rw', label: 'Per RW' },
                { id: 'tps', label: 'Per TPS' },
                { id: 'kelurahan', label: 'Per Kelurahan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAggregationLevel(tab.id)}
                className={`px-3 py-1.5 rounded-lg font-semibold transition-colors cursor-pointer ${
                  aggregationLevel === tab.id
                    ? 'bg-[#0F766E] text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Compact Export Bar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-4">
          <div className="flex flex-wrap items-end gap-3 text-xs">
            <div>
              <label
                htmlFor="export-period"
                className="block font-medium text-slate-500 mb-1"
              >
                Periode
              </label>
              <select
                id="export-period"
                aria-label="Periode Laporan Format 6"
                value={period}
                onChange={(e) => setPeriod(e.target.value as ExportPeriod)}
                className="px-3 py-2 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-slate-50 cursor-pointer"
              >
                <option value="harian">Harian (Hari Ini)</option>
                <option value="mingguan">Mingguan (7 Hari)</option>
                <option value="bulanan">Bulanan (14 Hari)</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="export-target"
                className="block font-medium text-slate-500 mb-1"
              >
                Tujuan Pelaporan
              </label>
              <select
                id="export-target"
                aria-label="Sistem Tujuan Pelaporan"
                value={targetSystem}
                onChange={(e) => setTargetSystem(e.target.value as TargetExternalSystem)}
                className="px-3 py-2 rounded-xl border border-slate-200 font-semibold text-slate-800 bg-slate-50 cursor-pointer"
              >
                <option value="BPS-RW">BPS-RW DKI Jakarta</option>
                <option value="Pesapa Kawan">Pesapa Kawan DLH</option>
                <option value="SIPSN">SIPSN Kementerian LH</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => setShowCsvPreview((v) => !v)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium cursor-pointer"
            >
              {showCsvPreview ? 'Tutup Pratinjau' : 'Pratinjau CSV'}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => handleExport('csv')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Unduh CSV</span>
            </button>
            <button
              type="button"
              onClick={() => handleExport('json')}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs transition-colors cursor-pointer"
            >
              <FileCode2 className="w-4 h-4" aria-hidden="true" />
              <span>Unduh JSON</span>
            </button>
          </div>
        </div>

        {showCsvPreview && (
          <div className="p-3.5 rounded-xl bg-slate-900 text-emerald-300 font-mono text-[11px] overflow-x-auto">
            <pre>{csvPreviewText}</pre>
          </div>
        )}
      </div>

      {/* Multi-Level Recapitulation Table */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-bold text-slate-900">
            Tabel Rekapitulasi (
            {aggregationLevel === 'rw'
              ? 'Tingkat RW'
              : aggregationLevel === 'tps'
              ? 'Tingkat TPS'
              : 'Tingkat Kelurahan'}
            )
          </h2>
          <span className="text-xs text-slate-500 capitalize">Periode {period}</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
                <th className="py-2.5 px-3">Wilayah</th>
                <th className="py-2.5 px-2 text-right">Rumah Memilah</th>
                <th className="py-2.5 px-2 text-right text-emerald-700">Organik</th>
                <th className="py-2.5 px-2 text-right text-blue-700">Anorganik</th>
                <th className="py-2.5 px-2 text-right text-red-700">B3</th>
                <th className="py-2.5 px-2 text-right text-slate-600">Residu</th>
                <th className="py-2.5 px-2 text-right">Total (kg)</th>
                <th className="py-2.5 px-2 text-right">Volume</th>
                <th className="py-2.5 px-2 text-right">Terpilah</th>
                <th className="py-2.5 px-3 text-center">Kepatuhan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 tabular-nums">
              {aggregationLevel === 'rw'
                ? format6Rows.map((row) => {
                    const compliantBadge =
                      row.persen_kepatuhan_rw >= 60
                        ? 'bg-emerald-50 text-emerald-700'
                        : row.persen_kepatuhan_rw >= 45
                        ? 'bg-amber-50 text-amber-800'
                        : 'bg-red-50 text-red-700';

                    return (
                      <tr key={`${row.kelurahan}-${row.rw}`} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3">
                          <p className="font-semibold text-slate-900">
                            {row.rw} — {row.kelurahan}
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {row.kecamatan} • {row.tps_id}
                          </p>
                        </td>
                        <td className="py-3 px-2 text-right text-slate-700">
                          {row.jumlah_rumah_memilah}/{row.total_rumah_rw} KK
                        </td>
                        <td className="py-3 px-2 text-right text-emerald-700 font-medium">
                          {row.organik_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right text-blue-700 font-medium">
                          {row.anorganik_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right text-red-700 font-medium">
                          {row.b3_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right text-slate-600">
                          {row.residu_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-slate-900">
                          {row.total_berat_kg.toLocaleString('id-ID')}
                        </td>
                        <td className="py-3 px-2 text-right text-teal-800 font-medium">
                          {row.total_volume_m3.toFixed(2)} m³
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-emerald-700">
                          {row.persen_terpilah.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span
                            className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${compliantBadge}`}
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
                      <tr key={g.groupKey} className="hover:bg-slate-50/70">
                        <td className="py-3 px-3">
                          <p className="font-semibold text-slate-900">{g.groupKey}</p>
                          <p className="text-[11px] text-slate-500">{g.subLabel}</p>
                        </td>
                        <td className="py-3 px-2 text-right text-slate-700">
                          {g.rumahMemilah}/{g.totalRumah} KK
                        </td>
                        <td className="py-3 px-2 text-right text-emerald-700 font-medium">
                          {g.organik.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right text-blue-700 font-medium">
                          {g.anorganik.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right text-red-700 font-medium">
                          {g.b3.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right text-slate-600">
                          {g.residu.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right font-bold text-slate-900">
                          {g.totalKg.toFixed(1)}
                        </td>
                        <td className="py-3 px-2 text-right text-teal-800 font-medium">
                          {g.totalM3.toFixed(2)} m³
                        </td>
                        <td className="py-3 px-2 text-right font-semibold text-emerald-700">
                          {sortedPct.toFixed(1)}%
                        </td>
                        <td className="py-3 px-3 text-center">
                          <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-teal-50 text-teal-800">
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

      {/* Citizen Reports Section */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-1.5">
            <h2 className="text-sm font-bold text-slate-900">Laporan Kejadian Warga</h2>
            <InfoTooltip
              align="left"
              label="Info anonimisasi laporan warga"
              title="Privasi Pelapor"
              content={
                <p>
                  Identitas pelapor (nama, NIK, nomor telepon) tidak ditampilkan pada panel
                  pemantauan operasional sesuai UU PDP.
                </p>
              }
            />
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            {d1.citizen_reports_anonymized.length} Tiket
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {d1.citizen_reports_anonymized.map((rep) => {
            const statusColors: Record<CitizenReportStatus, string> = {
              terkirim: 'bg-slate-100 text-slate-700',
              diverifikasi: 'bg-blue-50 text-blue-700',
              diproses: 'bg-amber-50 text-amber-800',
              selesai: 'bg-emerald-50 text-emerald-700',
            };

            return (
              <div
                key={rep.report_id}
                className="p-4 rounded-xl border border-slate-200/80 bg-slate-50/40 flex flex-col justify-between gap-3"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-semibold text-slate-700">
                      {rep.report_id}
                    </span>
                    <span
                      className={`text-[11px] font-semibold capitalize px-2 py-0.5 rounded-full ${
                        statusColors[rep.status]
                      }`}
                    >
                      {rep.status}
                    </span>
                  </div>
                  <p className="text-xs font-bold text-slate-900">
                    {issueLabelMap[rep.issue_type] || rep.issue_type}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {rep.rw_code} • {rep.kelurahan}
                  </p>
                  <p className="text-xs text-slate-600 leading-relaxed pt-1">"{rep.description}"</p>
                </div>

                <div className="pt-3 border-t border-slate-200/70 flex items-center justify-between gap-2 text-xs">
                  <span className="text-slate-500">Status</span>
                  <select
                    aria-label={`Ubah status tiket ${rep.report_id}`}
                    value={rep.status}
                    onChange={(e) =>
                      updateCitizenReportStatus(
                        rep.report_id,
                        e.target.value as CitizenReportStatus,
                        'pimpinan'
                      )
                    }
                    className="px-2.5 py-1 rounded-lg border border-slate-200 bg-white font-semibold text-slate-800 text-xs cursor-pointer"
                  >
                    <option value="terkirim">Terkirim</option>
                    <option value="diverifikasi">Diverifikasi</option>
                    <option value="diproses">Diproses</option>
                    <option value="selesai">Selesai</option>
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
