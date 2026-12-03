import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Radio } from 'lucide-react';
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
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-bold text-slate-900">Status Kapasitas TPS</h2>
        <Link
          to="/dashboard/rekap-format6"
          className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline"
        >
          <span>Lihat rekap wilayah</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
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
              ? 'bg-red-50 text-red-700 border-red-200'
              : level === 'warning'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-emerald-50 text-emerald-700 border-emerald-200';

          const badgeText =
            level === 'critical' ? 'Kritis' : level === 'warning' ? 'Waspada' : 'Normal';

          return (
            <div
              key={tps.tps_id}
              className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{tps.name}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {tps.kelurahan} • {tps.rw_coverage.join(', ')}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border shrink-0 ${badgeStyle}`}
                >
                  {badgeText}
                </span>
              </div>

              <div>
                <div className="flex items-baseline justify-between text-xs mb-1.5 tabular-nums">
                  <span className="font-bold text-slate-900 text-sm">{pct.toFixed(1)}%</span>
                  <span className="text-slate-500">
                    {currentKg.toLocaleString('id-ID')} / {tps.max_capacity_kg.toLocaleString('id-ID')} kg (
                    {currentM3.toFixed(1)} m³)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-300 ${barColor}`}
                    style={{ width: `${Math.min(100, pct)}%` }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-1.5 text-center tabular-nums">
                {(['organik', 'anorganik', 'b3', 'residu'] as WasteCategory[]).map((cat) => {
                  const meta = CATEGORY_MAP[cat];
                  return (
                    <div
                      key={cat}
                      className="py-1.5 px-1 rounded-lg bg-slate-50 border border-slate-200/60"
                    >
                      <p className="text-[10px] font-semibold" style={{ color: meta.colorHex }}>
                        {meta.shortLabel}
                      </p>
                      <p className="text-xs font-bold text-slate-800">{weights[cat]}</p>
                    </div>
                  );
                })}
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span className="inline-flex items-center gap-1.5">
                  <Radio
                    className={`w-3.5 h-3.5 ${
                      offlineMode || node?.status === 'buffering'
                        ? 'text-amber-600'
                        : 'text-emerald-600'
                    }`}
                    aria-hidden="true"
                  />
                  <span>
                    {offlineMode || node?.status === 'buffering' ? 'Buffer lokal' : 'Sensor aktif'}
                  </span>
                </span>
                <span className="tabular-nums">{tps.last_weighed_at.slice(11, 16)} WIB</span>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
};
