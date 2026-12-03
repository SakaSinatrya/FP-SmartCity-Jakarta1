import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Plus } from 'lucide-react';
import { CollapsibleSection } from '../../components/common/CollapsibleSection';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { CitizenIssueType, CitizenReportStatus } from '../../types';
import { getJakartaTimestamp, INDONESIAN_MONTHS } from '../../utils/formatters';

type ReportQuickPeriod = 'hari_ini' | 'minggu_ini' | 'bulan_ini' | 'arsip';

const STEPS_ORDER: { key: CitizenReportStatus; label: string }[] = [
  { key: 'terkirim', label: 'Terkirim' },
  { key: 'diverifikasi', label: 'Diverifikasi' },
  { key: 'diproses', label: 'Diproses' },
  { key: 'selesai', label: 'Selesai' },
];

const ISSUE_LABELS: Record<CitizenIssueType, string> = {
  tumpukan_sampah: 'Tumpukan Sampah di TPS',
  buang_liar: 'Pembuangan Sampah Liar',
  telat_angkut: 'Keterlambatan Pengangkutan',
};

export const MyReportsPage: React.FC = () => {
  const allReports = useSmartWasteStore((s) => s.d1.citizen_reports_anonymized);
  const myLinks = useSmartWasteStore((s) => s.d2.my_report_links);

  const [quickPeriod, setQuickPeriod] = useState<ReportQuickPeriod>('arsip');
  const [selectedMonth, setSelectedMonth] = useState<string>('ALL');
  const [selectedYear, setSelectedYear] = useState<string>('ALL');

  const todayRuntime = getJakartaTimestamp().slice(0, 10);

  const myAllReports = useMemo(() => {
    const myIds = new Set(myLinks.map((l) => l.report_id));
    return allReports.filter((r) => myIds.has(r.report_id));
  }, [allReports, myLinks]);

  const handleQuickSelect = (p: ReportQuickPeriod) => {
    setQuickPeriod(p);
    if (p === 'hari_ini' || p === 'minggu_ini' || p === 'bulan_ini') {
      setSelectedMonth('12');
      setSelectedYear('2026');
    } else {
      setSelectedMonth('ALL');
      setSelectedYear('ALL');
    }
  };

  const filteredReports = useMemo(() => {
    return myAllReports.filter((rep) => {
      const dateStr = rep.created_at.slice(0, 10);
      const yearStr = dateStr.slice(0, 4);
      const monthNum = String(Number(dateStr.slice(5, 7)));

      if (quickPeriod === 'hari_ini') {
        return dateStr === '2026-12-03' || dateStr === todayRuntime;
      }
      if (quickPeriod === 'minggu_ini') {
        return dateStr >= '2026-11-27';
      }
      if (quickPeriod === 'bulan_ini') {
        return (yearStr === '2026' && monthNum === '12') || dateStr === todayRuntime;
      }

      if (selectedYear !== 'ALL' && yearStr !== selectedYear) return false;
      if (selectedMonth !== 'ALL' && monthNum !== selectedMonth) return false;
      return true;
    });
  }, [myAllReports, quickPeriod, selectedMonth, selectedYear, todayRuntime]);

  const counts = useMemo(() => {
    const res = {
      terkirim: 0,
      diverifikasi: 0,
      diproses: 0,
      selesai: 0,
    };
    filteredReports.forEach((r) => {
      res[r.status] += 1;
    });
    return res;
  }, [filteredReports]);

  return (
    <div className="space-y-4">
      {/* Status Summary Grid */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-sm font-bold text-slate-900">Ringkasan Laporan Saya</h2>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Total {filteredReports.length} tiket pada periode terpilih
            </p>
          </div>
          <Link
            to="/warga/laporan"
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white text-xs font-semibold transition-colors"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Lapor</span>
          </Link>
        </div>

        <div className="grid grid-cols-4 gap-2 text-center tabular-nums">
          <div className="py-2 px-1 rounded-xl bg-slate-50 border border-slate-200/70">
            <p className="text-base font-bold text-slate-800">{counts.terkirim}</p>
            <p className="text-[10px] font-medium text-slate-500">Menunggu</p>
          </div>
          <div className="py-2 px-1 rounded-xl bg-blue-50/70 border border-blue-200/70">
            <p className="text-base font-bold text-blue-700">{counts.diverifikasi}</p>
            <p className="text-[10px] font-medium text-blue-800">Diverifikasi</p>
          </div>
          <div className="py-2 px-1 rounded-xl bg-amber-50/70 border border-amber-200/70">
            <p className="text-base font-bold text-amber-700">{counts.diproses}</p>
            <p className="text-[10px] font-medium text-amber-800">Diproses</p>
          </div>
          <div className="py-2 px-1 rounded-xl bg-emerald-50/70 border border-emerald-200/70">
            <p className="text-base font-bold text-emerald-700">{counts.selesai}</p>
            <p className="text-[10px] font-medium text-emerald-800">Selesai</p>
          </div>
        </div>
      </div>

      {/* Time Filter Controls */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl text-xs">
          {(
            [
              { id: 'hari_ini', label: 'Hari Ini' },
              { id: 'minggu_ini', label: 'Minggu Ini' },
              { id: 'bulan_ini', label: 'Bulan Ini' },
              { id: 'arsip', label: 'Semua' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleQuickSelect(tab.id)}
              className={`py-1.5 px-1 rounded-lg font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                quickPeriod === tab.id
                  ? 'bg-[#0F766E] text-white shadow-sm'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-xs">
          <div>
            <label htmlFor="rep-month" className="block text-[11px] text-slate-500 mb-1">
              Bulan
            </label>
            <select
              id="rep-month"
              aria-label="Filter bulan laporan saya"
              value={selectedMonth}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setQuickPeriod('arsip');
              }}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 cursor-pointer"
            >
              <option value="ALL">Semua Bulan</option>
              {INDONESIAN_MONTHS.map((m) => (
                <option key={m.value} value={String(m.value)}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="rep-year" className="block text-[11px] text-slate-500 mb-1">
              Tahun
            </label>
            <select
              id="rep-year"
              aria-label="Filter tahun laporan saya"
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setQuickPeriod('arsip');
              }}
              className="w-full px-2.5 py-2 rounded-xl border border-slate-200 bg-slate-50 font-semibold text-slate-800 cursor-pointer"
            >
              <option value="ALL">Semua Tahun</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
            </select>
          </div>
        </div>
      </div>

      {/* Ticket List & Status Progress Tracker */}
      <CollapsibleSection
        title="Daftar Tiket & Status"
        badge={`${filteredReports.length}`}
        defaultOpen
      >
        {filteredReports.length === 0 ? (
          <p className="text-xs text-slate-400 py-5 text-center">
            Tidak ada tiket laporan pada periode ini.
          </p>
        ) : (
          <div className="space-y-3 pt-2">
            {filteredReports.map((rep) => {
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
                    <p className="text-xs font-bold text-slate-900">
                      {ISSUE_LABELS[rep.issue_type]}
                    </p>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                      <MapPin className="w-3 h-3 shrink-0" aria-hidden="true" />
                      <span>
                        {rep.rw_code} • {rep.kelurahan}
                      </span>
                    </p>
                    <p className="text-xs text-slate-600 mt-1.5 leading-relaxed">
                      "{rep.description}"
                    </p>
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
        )}
      </CollapsibleSection>
    </div>
  );
};
