import React from 'react';
import { Link } from 'react-router-dom';
import { FileSpreadsheet, Radio } from 'lucide-react';
import { CATEGORY_MAP } from '../../constants/wasteCategories';
import { DeviceNodeStatus, MasterTps, WasteCategory } from '../../types';

export interface TpsStatusCardItem {
  tps: MasterTps;
  weights: Record<WasteCategory, number>;
  currentKg: number;
  currentM3: number;
  pct: number;
  level: 'normal' | 'warning' | 'critical';
  node?: DeviceNodeStatus;
}

interface TpsStatusCardGridProps {
  cards: TpsStatusCardItem[];
  offlineMode: boolean;
}

export const TpsStatusCardGrid: React.FC<TpsStatusCardGridProps> = ({ cards, offlineMode }) => {
  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base font-extrabold text-slate-900">
            Status Real-Time Stasiun Timbang TPS Uji Coba
          </h2>
          <p className="text-xs text-slate-500">
            Akumulasi muatan saat ini di lantai TPS sebelum diangkut truk compactor Sudin LH
          </p>
        </div>
        <Link
          to="/dashboard/rekap-format6"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-50 text-[#0F766E] border border-teal-200 text-xs font-bold hover:bg-teal-100 transition-colors"
        >
          <FileSpreadsheet className="w-4 h-4" /> Buka Rekap RW & Format 6
        </Link>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {cards.map(({ tps, weights, currentKg, currentM3, pct, level, node }) => {
          const barColor =
            level === 'critical'
              ? 'bg-[#DC2626]'
              : level === 'warning'
              ? 'bg-[#D97706]'
              : 'bg-[#16A34A]';

          const badgeStyle =
            level === 'critical'
              ? 'bg-red-100 text-red-800 border-red-200'
              : level === 'warning'
              ? 'bg-amber-100 text-amber-800 border-amber-200'
              : 'bg-emerald-100 text-emerald-800 border-emerald-200';

          const badgeText =
            level === 'critical'
              ? 'KRITIS ≥95% / TELAT ANGKUT'
              : level === 'warning'
              ? 'WASPADA ≥80%'
              : 'NORMAL (<80%)';

          return (
            <div
              key={tps.tps_id}
              className={`bg-white rounded-2xl border p-5 shadow-sm transition-all ${
                level === 'critical'
                  ? 'border-red-300 ring-1 ring-red-200'
                  : level === 'warning'
                  ? 'border-amber-300'
                  : 'border-[#E2E8F0]'
              }`}
            >
              <div className="flex items-start justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      {tps.tps_id}
                    </span>
                    <span className="text-slate-300">•</span>
                    <span className="text-[11px] font-semibold text-slate-600">
                      Kec. {tps.kecamatan}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900 mt-0.5">{tps.name}</h3>
                  <p className="text-[11px] text-slate-500">
                    Cakupan: {tps.rw_coverage.join(', ')} ({tps.kelurahan})
                  </p>
                </div>
                <span
                  className={`text-[10px] font-extrabold px-2 py-1 rounded-full border shrink-0 ${badgeStyle}`}
                >
                  {badgeText}
                </span>
              </div>

              <div className="mb-3">
                <div className="flex items-baseline justify-between text-xs mb-1 tabular-nums">
                  <span className="font-extrabold text-slate-900 text-sm">
                    {pct.toFixed(1)}% Terisi
                  </span>
                  <span className="text-slate-600 font-semibold">
                    {currentKg.toLocaleString('id-ID')} / {tps.max_capacity_kg.toLocaleString('id-ID')} kg (
                    {currentM3.toFixed(1)} m³)
                  </span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 mb-3 text-center tabular-nums">
                {(['organik', 'anorganik', 'b3', 'residu'] as WasteCategory[]).map((cat) => {
                  const meta = CATEGORY_MAP[cat];
                  return (
                    <div
                      key={cat}
                      className="p-1.5 rounded-lg bg-slate-50 border border-slate-200/70"
                    >
                      <p className="text-[10px] font-bold" style={{ color: meta.colorHex }}>
                        {meta.shortLabel}
                      </p>
                      <p className="text-xs font-extrabold text-slate-800">{weights[cat]} kg</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5 font-medium">
                  <Radio
                    className={`w-3.5 h-3.5 ${
                      offlineMode || node?.status === 'buffering'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                  />
                  <span>
                    {node?.device_id}:{' '}
                    <strong
                      className={
                        offlineMode || node?.status === 'buffering'
                          ? 'text-amber-700'
                          : 'text-emerald-700'
                      }
                    >
                      {offlineMode || node?.status === 'buffering'
                        ? 'Local Buffering'
                        : `Online (${node?.rssi_dbm} dBm)`}
                    </strong>
                  </span>
                </span>
                <span className="tabular-nums">Timbang: {tps.last_weighed_at.slice(11, 16)} WIB</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
