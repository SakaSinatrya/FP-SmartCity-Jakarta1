import React, { useMemo, useState } from 'react';
import { Camera, CheckCircle2, MapPin, Send } from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenIssueType, CitizenReportStatus } from '../../types';

const LOCATION_OPTIONS = [
  {
    label: 'RW 04 Cempaka Putih Barat (TPS-CPB-01)',
    rw_code: 'RW 04',
    kelurahan: 'Cempaka Putih Barat',
    kecamatan: 'Cempaka Putih',
    tps_id: 'TPS-CPB-01',
  },
  {
    label: 'RW 02 Cempaka Putih Timur (TPS-CPT-02)',
    rw_code: 'RW 02',
    kelurahan: 'Cempaka Putih Timur',
    kecamatan: 'Cempaka Putih',
    tps_id: 'TPS-CPT-02',
  },
  {
    label: 'RW 06 Serdang Kemayoran (TPS-KMY-01)',
    rw_code: 'RW 06',
    kelurahan: 'Serdang',
    kecamatan: 'Kemayoran',
    tps_id: 'TPS-KMY-01',
  },
];

const STEPS_ORDER: { key: CitizenReportStatus; label: string }[] = [
  { key: 'terkirim', label: 'Terkirim' },
  { key: 'diverifikasi', label: 'Diverifikasi' },
  { key: 'diproses', label: 'Diproses' },
  { key: 'selesai', label: 'Selesai' },
];

export const CitizenReportPage: React.FC = () => {
  const d1 = useSmartWasteStore((s) => s.d1);
  const d2 = useSmartWasteStore((s) => s.d2);
  const submitCitizenReport = useSmartWasteStore((s) => s.submitCitizenReport);

  const [issueType, setIssueType] = useState<CitizenIssueType>('tumpukan_sampah');
  const [locIdx, setLocIdx] = useState<number>(0);
  const [description, setDescription] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('foto_kondisi_tps.jpg');

  const myReports = useMemo(() => {
    const myIds = new Set(d2.my_report_links.map((l) => l.report_id));
    return d1.citizen_reports_anonymized.filter((r) => myIds.has(r.report_id));
  }, [d1.citizen_reports_anonymized, d2.my_report_links]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPhotoName(file.name);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const loc = LOCATION_OPTIONS[locIdx];
    const descText =
      description.trim() ||
      'Terdapat tumpukan sampah di area gerobak RW yang memerlukan pengangkutan segera.';

    submitCitizenReport({
      tps_id: loc.tps_id,
      rw_code: loc.rw_code,
      kelurahan: loc.kelurahan,
      kecamatan: loc.kecamatan,
      issue_type: issueType,
      description: descText,
      photo_name: photoName,
    });

    setDescription('');
  };

  const issueLabels: Record<CitizenIssueType, string> = {
    tumpukan_sampah: 'Tumpukan Sampah di TPS',
    buang_liar: 'Pembuangan Sampah Liar',
    telat_angkut: 'Keterlambatan Pengangkutan',
  };

  return (
    <div className="space-y-4">
      {/* Quick Report Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3.5"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Buat Laporan Kejadian</h2>
          <InfoTooltip
            align="right"
            label="Informasi privasi pelaporan warga"
            title="Privasi Pelapor (UU PDP)"
            content={
              <p>
                Identitas Anda ({d2.citizen_profile.display_name}) disimpan terpisah hanya untuk
                pembaruan status. Tiket yang diterima petugas dan pimpinan bersifat anonim.
              </p>
            }
          />
        </div>

        <div className="grid grid-cols-1 gap-2">
          {(
            [
              { id: 'tumpukan_sampah', label: 'Tumpukan Sampah di TPS' },
              { id: 'buang_liar', label: 'Pembuangan Sampah Liar' },
              { id: 'telat_angkut', label: 'Keterlambatan Pengangkutan' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setIssueType(opt.id)}
              className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-semibold transition-colors flex items-center justify-between cursor-pointer ${
                issueType === opt.id
                  ? 'border-[#0F766E] bg-teal-50/70 text-[#0F766E]'
                  : 'border-slate-200 bg-white text-slate-700'
              }`}
            >
              <span>{opt.label}</span>
              {issueType === opt.id && (
                <CheckCircle2 className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
              )}
            </button>
          ))}
        </div>

        <div>
          <label htmlFor="report-loc" className="block text-xs font-medium text-slate-600 mb-1">
            Lokasi
          </label>
          <select
            id="report-loc"
            aria-label="Pilih lokasi RW atau TPS"
            value={locIdx}
            onChange={(e) => setLocIdx(Number(e.target.value))}
            className="w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 cursor-pointer"
          >
            {LOCATION_OPTIONS.map((loc, idx) => (
              <option key={loc.tps_id} value={idx}>
                {loc.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-desc" className="block text-xs font-medium text-slate-600 mb-1">
            Keterangan
          </label>
          <textarea
            id="report-desc"
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Jelaskan kondisi singkat di lokasi..."
            className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Camera className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-600 truncate">{photoName}</span>
          </div>
          <label className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-[11px] text-slate-700 cursor-pointer shrink-0 hover:bg-slate-50">
            Unggah Foto
            <input
              aria-label="Unggah foto bukti kejadian"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>Kirim Laporan</span>
        </button>
      </form>

      {/* Laporan Saya */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-slate-900">Laporan Saya</h3>
          <span className="text-xs text-slate-500 tabular-nums">{myReports.length} tiket</span>
        </div>

        <div className="space-y-3">
          {myReports.map((rep) => {
            const currentIdx = STEPS_ORDER.findIndex((s) => s.key === rep.status);

            return (
              <div
                key={rep.report_id}
                className="p-3.5 rounded-xl border border-slate-200/70 bg-slate-50/50 space-y-2.5"
              >
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-mono font-semibold text-slate-700">{rep.report_id}</span>
                  <span className="text-slate-500 tabular-nums">
                    {rep.created_at.slice(0, 10)} • {rep.created_at.slice(11, 16)}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-bold text-slate-900">{issueLabels[rep.issue_type]}</p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" aria-hidden="true" /> {rep.rw_code} • {rep.kelurahan}
                  </p>
                  <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">"{rep.description}"</p>
                </div>

                <div className="grid grid-cols-4 gap-1 pt-1">
                  {STEPS_ORDER.map((st, idx) => {
                    const reached = idx <= currentIdx;
                    return (
                      <div key={st.key} className="text-center">
                        <div
                          className={`h-1.5 rounded-full mb-1 ${
                            reached ? 'bg-[#0F766E]' : 'bg-slate-200'
                          }`}
                        />
                        <span
                          className={`text-[10px] font-medium block ${
                            reached ? 'text-[#0F766E]' : 'text-slate-400'
                          }`}
                        >
                          {st.label}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
