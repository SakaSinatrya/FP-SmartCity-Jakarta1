import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenIssueType, CitizenReportStatus } from '../../types/smartWaste';

const LOCATION_OPTIONS = [
  {
    label: 'RW 04 Kel. Cempaka Putih Barat (TPS-CPB-01)',
    rw_code: 'RW 04',
    kelurahan: 'Cempaka Putih Barat',
    kecamatan: 'Cempaka Putih',
    tps_id: 'TPS-CPB-01',
  },
  {
    label: 'RW 02 Kel. Cempaka Putih Timur (TPS-CPT-02)',
    rw_code: 'RW 02',
    kelurahan: 'Cempaka Putih Timur',
    kecamatan: 'Cempaka Putih',
    tps_id: 'TPS-CPT-02',
  },
  {
    label: 'RW 06 Kel. Serdang Kemayoran (TPS-KMY-01)',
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
  const [photoName, setPhotoName] = useState<string>('foto_kondisi_tps_pagi.jpg');

  const myReports = useMemo(() => {
    const myIds = new Set(d2.my_report_links.map((l) => l.report_id));
    return d1.citizen_reports_anonymized.filter((r) => myIds.has(r.report_id));
  }, [d1.citizen_reports_anonymized, d2.my_report_links]);

  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setPhotoName(file.name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const loc = LOCATION_OPTIONS[locIdx];
    const descText =
      description.trim() ||
      'Terdapat tumpukan karung sampah di depan area gerobak RW yang memerlukan pengangkutan segera.';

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
      {/* Transparent UU PDP Privacy Notice */}
      <div className="p-3.5 rounded-2xl bg-teal-50 border border-teal-200 flex items-start gap-2.5 text-xs text-teal-950">
        <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
        <p className="leading-relaxed">
          <strong>Pelindungan Privasi UU PDP:</strong> Identitas Anda ({d2.citizen_profile.display_name})
          hanya disimpan di <code className="font-bold">D2</code> untuk pembaruan status, sedangkan
          tiket laporan masuk ke <code className="font-bold">D1</code> secara <strong>anonim</strong>.
        </p>
      </div>

      {/* Quick Report Form (F7) */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3.5"
      >
        <h2 className="text-sm font-extrabold text-slate-900">Buat Laporan Kejadian Lapangan</h2>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1.5">
            Jenis Permasalahan
          </label>
          <div className="grid grid-cols-1 gap-2">
            {(
              [
                { id: 'tumpukan_sampah', label: 'Tumpukan Sampah Meluber di TPS' },
                { id: 'buang_liar', label: 'Pembuangan Sampah Liar di Lingkungan RW' },
                { id: 'telat_angkut', label: 'Keterlambatan Pengangkutan Gerobak/Truk' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setIssueType(opt.id)}
                className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left text-xs font-bold transition-all flex items-center justify-between ${
                  issueType === opt.id
                    ? 'border-[#0F766E] bg-teal-50 text-[#0F766E]'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <span>{opt.label}</span>
                {issueType === opt.id && <CheckCircle2 className="w-4 h-4 text-[#0F766E]" />}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Titik Lokasi RW / TPS Terdekat
          </label>
          <div className="relative">
            <select
              value={locIdx}
              onChange={(e) => setLocIdx(Number(e.target.value))}
              className="w-full min-h-[46px] pl-3 pr-8 rounded-xl border border-slate-300 bg-white text-xs font-bold text-slate-800"
            >
              {LOCATION_OPTIONS.map((loc, idx) => (
                <option key={loc.tps_id} value={idx}>
                  {loc.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-slate-600 mb-1">
            Deskripsi Singkat Kondisi
          </label>
          <textarea
            rows={2}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: Sampah organik meluber di pintu utara TPS sejak pagi..."
            className="w-full p-3 rounded-xl border border-slate-300 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Camera className="w-4 h-4 text-slate-500 shrink-0" />
            <span className="text-slate-600 truncate">{photoName}</span>
          </div>
          <label className="px-2.5 py-1 rounded-lg bg-white border border-slate-300 font-bold text-[11px] text-slate-700 cursor-pointer shrink-0 hover:bg-slate-100">
            Pilih Foto
            <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
          </label>
        </div>

        <button
          type="submit"
          className="w-full min-h-[50px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-extrabold text-sm flex items-center justify-center gap-2 shadow-sm"
        >
          <Send className="w-4 h-4" />
          <span>Kirim Laporan Anonim</span>
        </button>
      </form>

      {/* "Laporan Saya" & 4-Step Progress Tracker (F18) */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-extrabold text-slate-900">
            Laporan Saya & Pelacakan Status
          </h3>
          <span className="text-xs font-bold text-slate-500 tabular-nums">
            {myReports.length} Tiket
          </span>
        </div>

        <div className="space-y-3">
          {myReports.map((rep) => {
            const currentIdx = STEPS_ORDER.findIndex((s) => s.key === rep.status);

            return (
              <div
                key={rep.report_id}
                className="p-3.5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-extrabold text-slate-900">
                    {rep.report_id}
                  </span>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    {rep.created_at.slice(0, 10)} • {rep.created_at.slice(11, 16)}
                  </span>
                </div>

                <div>
                  <p className="text-xs font-extrabold text-[#0F766E]">
                    {issueLabels[rep.issue_type]}
                  </p>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                    <MapPin className="w-3 h-3" /> {rep.rw_code} • Kel. {rep.kelurahan} ({rep.tps_id})
                  </p>
                  <p className="text-xs text-slate-700 mt-1.5 leading-relaxed">
                    "{rep.description}"
                  </p>
                </div>

                {/* 4-Stage Progress Stepper */}
                <div className="pt-2">
                  <div className="grid grid-cols-4 gap-1">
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
                            className={`text-[10px] font-bold block ${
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
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
