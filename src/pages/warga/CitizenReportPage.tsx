import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Camera, CheckCircle2, Send, ShieldCheck } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenIssueType } from '../../types';

const ISSUE_OPTIONS: { id: CitizenIssueType; label: string }[] = [
  { id: 'tumpukan_sampah', label: 'Tumpukan Sampah di TPS' },
  { id: 'buang_liar', label: 'Pembuangan Sampah Liar' },
  { id: 'telat_angkut', label: 'Keterlambatan Pengangkutan' },
];

const LOCATION_OPTIONS = [
  {
    label: 'RW 04 Cempaka Putih Barat (TPS Cempaka Putih Barat 01)',
    rw_code: 'RW 04',
    kelurahan: 'Cempaka Putih Barat',
    kecamatan: 'Cempaka Putih',
    tps_id: 'TPS-CPB-01',
  },
  {
    label: 'RW 02 Cempaka Putih Timur (TPS Cempaka Putih Timur 02)',
    rw_code: 'RW 02',
    kelurahan: 'Cempaka Putih Timur',
    kecamatan: 'Cempaka Putih',
    tps_id: 'TPS-CPT-02',
  },
  {
    label: 'RW 06 Serdang Kemayoran (TPS Kemayoran Serdang 01)',
    rw_code: 'RW 06',
    kelurahan: 'Serdang',
    kecamatan: 'Kemayoran',
    tps_id: 'TPS-KMY-01',
  },
];

export const CitizenReportPage: React.FC = () => {
  const navigate = useNavigate();
  const submitCitizenReport = useSmartWasteStore((s) => s.submitCitizenReport);

  const [issueType, setIssueType] = useState<CitizenIssueType>('tumpukan_sampah');
  const [locIdx, setLocIdx] = useState<number>(0);
  const [description, setDescription] = useState<string>('');
  const [photoName, setPhotoName] = useState<string>('');
  const [submittedTicketId, setSubmittedTicketId] = useState<string | null>(null);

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

    const ticketId = submitCitizenReport({
      tps_id: loc.tps_id,
      rw_code: loc.rw_code,
      kelurahan: loc.kelurahan,
      kecamatan: loc.kecamatan,
      issue_type: issueType,
      description: descText,
      photo_name: photoName || undefined,
    });

    setSubmittedTicketId(ticketId);
    setDescription('');
    setPhotoName('');
  };

  return (
    <div className="space-y-4">
      {/* Confirmation Banner after submitting a new report */}
      {submittedTicketId && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
          <div className="flex items-start gap-2.5">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <p className="text-sm font-bold text-emerald-950">
                Laporan Terkirim ({submittedTicketId})
              </p>
              <p className="text-xs text-emerald-800 mt-0.5 leading-relaxed">
                Laporan Anda telah diteruskan ke petugas lapangan untuk segera diverifikasi dan
                ditindaklanjuti.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/warga/laporan-saya')}
            className="w-full py-2.5 px-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
          >
            <span>Lihat di Laporan Saya</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Focused Incident Report Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-4"
      >
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Kirim Laporan Kejadian</h2>
          <Link
            to="/warga/laporan-saya"
            className="text-xs font-semibold text-[#0F766E] hover:underline"
          >
            Riwayat →
          </Link>
        </div>

        <div>
          <label htmlFor="report-issue" className="block text-xs font-medium text-slate-600 mb-1.5">
            Jenis Masalah
          </label>
          <select
            id="report-issue"
            aria-label="Pilih jenis masalah laporan"
            value={issueType}
            onChange={(e) => setIssueType(e.target.value as CitizenIssueType)}
            className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 cursor-pointer focus:outline-none focus:border-[#0F766E]"
          >
            {ISSUE_OPTIONS.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-loc" className="block text-xs font-medium text-slate-600 mb-1.5">
            Lokasi RW / TPS Terdekat
          </label>
          <select
            id="report-loc"
            aria-label="Pilih lokasi RW atau TPS terdekat"
            value={locIdx}
            onChange={(e) => setLocIdx(Number(e.target.value))}
            className="w-full min-h-[46px] px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-900 cursor-pointer focus:outline-none focus:border-[#0F766E]"
          >
            {LOCATION_OPTIONS.map((loc, idx) => (
              <option key={loc.tps_id} value={idx}>
                {loc.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="report-desc" className="block text-xs font-medium text-slate-600 mb-1.5">
            Deskripsi Kondisi
          </label>
          <textarea
            id="report-desc"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Contoh: Sampah meluber di pintu utara TPS sejak pagi..."
            className="w-full p-3 rounded-xl border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#0F766E]"
          />
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-dashed border-slate-300 text-xs">
          <div className="flex items-center gap-2 min-w-0">
            <Camera className="w-4 h-4 text-slate-400 shrink-0" aria-hidden="true" />
            <span className="text-slate-500 truncate">
              {photoName || 'Foto kondisi lokasi (opsional)'}
            </span>
          </div>
          <label className="px-2.5 py-1 rounded-lg bg-white border border-slate-200 font-semibold text-[11px] text-slate-700 cursor-pointer shrink-0 hover:bg-slate-50">
            Pilih Foto
            <input
              aria-label="Unggah foto kondisi lapangan opsional"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
              className="hidden"
            />
          </label>
        </div>

        <p className="flex items-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0F766E] shrink-0" aria-hidden="true" />
          <span>Identitas pelapor dilindungi dan tidak ditampilkan ke publik.</span>
        </p>

        <button
          type="submit"
          className="w-full min-h-[48px] rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Send className="w-4 h-4" aria-hidden="true" />
          <span>Kirim Laporan</span>
        </button>
      </form>
    </div>
  );
};
