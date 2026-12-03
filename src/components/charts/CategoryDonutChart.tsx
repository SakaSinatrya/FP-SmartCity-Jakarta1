import React from 'react';
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { convertKgToVolumeM3, WASTE_CATEGORIES } from '../../data/wasteMapping';
import { DensityFactors, WasteCategory } from '../../types/smartWaste';

interface CategoryDonutChartProps {
  totalsKg: Record<WasteCategory, number>;
  densityFactors: DensityFactors;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      label: string;
      kg: number;
      m3: number;
      pct: number;
      pergub77: string;
      pp81: string;
      color: string;
    };
  }>;
}

const CustomRegulatoryTooltip: React.FC<CustomTooltipProps> = ({ active, payload }) => {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-3 shadow-xl max-w-[270px] text-xs">
      <div className="flex items-center gap-2 font-extrabold text-slate-900 mb-1.5">
        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
        <span>
          {item.label} ({item.pct.toFixed(1)}%)
        </span>
      </div>
      <p className="font-semibold text-slate-700 tabular-nums mb-2">
        {item.kg.toLocaleString('id-ID')} kg • {item.m3.toFixed(2)} m³
      </p>
      <div className="pt-2 border-t border-slate-100 space-y-1 text-[11px]">
        <p className="text-slate-600">
          <strong className="text-slate-800">Pergub DKI 77/2020:</strong> {item.pergub77}
        </p>
        <p className="text-slate-600">
          <strong className="text-slate-800">PP 81/2012 (5 Jenis):</strong> {item.pp81}
        </p>
      </div>
    </div>
  );
};

export const CategoryDonutChart: React.FC<CategoryDonutChartProps> = ({
  totalsKg,
  densityFactors,
}) => {
  const sumKg =
    totalsKg.organik + totalsKg.anorganik + totalsKg.b3 + totalsKg.residu || 1;

  const chartData = WASTE_CATEGORIES.map((cat) => {
    const kg = Number((totalsKg[cat.key] || 0).toFixed(1));
    const m3 = convertKgToVolumeM3(kg, cat.key, densityFactors);
    const pct = (kg / sumKg) * 100;
    return {
      key: cat.key,
      label: cat.label,
      kg,
      m3,
      pct,
      color: cat.colorHex,
      pergub77: cat.pergub77Mapping,
      pp81: cat.pp81Mapping,
    };
  });

  const sortedPct =
    ((totalsKg.organik + totalsKg.anorganik + totalsKg.b3) / sumKg) * 100;

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm flex flex-col justify-between h-full">
      <div>
        <h3 className="text-sm font-extrabold text-slate-900">
          Komposisi 4 Kategori & Pemetaan Regulasi
        </h3>
        <p className="text-xs text-slate-500">
          Arahkan kursor untuk detail Pergub DKI 77/2020 & PP 81/2012
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 items-center gap-2 my-2">
        <div className="sm:col-span-6 h-[200px] relative">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={chartData}
                dataKey="kg"
                nameKey="label"
                cx="50%"
                cy="50%"
                innerRadius={54}
                outerRadius={80}
                paddingAngle={2}
              >
                {chartData.map((entry) => (
                  <Cell key={entry.key} fill={entry.color} stroke="none" />
                ))}
              </Pie>
              <Tooltip content={<CustomRegulatoryTooltip />} />
            </PieChart>
          </ResponsiveContainer>
          <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
            <span className="text-lg font-extrabold text-slate-900 tabular-nums">
              {sortedPct.toFixed(1)}%
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-700">
              Terpilah
            </span>
          </div>
        </div>

        <div className="sm:col-span-6 space-y-2">
          {chartData.map((item) => (
            <div
              key={item.key}
              className="p-2 rounded-lg bg-slate-50 border border-slate-200/70 flex items-center justify-between text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <div className="truncate">
                  <p className="font-bold text-slate-800 truncate">{item.label}</p>
                  <p className="text-[10px] text-slate-500 truncate">{item.pergub77}</p>
                </div>
              </div>
              <div className="text-right tabular-nums shrink-0 ml-2">
                <p className="font-extrabold text-slate-900">{item.pct.toFixed(1)}%</p>
                <p className="text-[10px] text-slate-500">
                  {item.kg.toLocaleString('id-ID')} kg • {item.m3.toFixed(1)} m³
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-2.5 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
        <span>Beban Residu ke TPST Bantargebang:</span>
        <strong className="text-slate-800 tabular-nums">
          {(100 - sortedPct).toFixed(1)}% ({totalsKg.residu.toLocaleString('id-ID')} kg)
        </strong>
      </div>
    </div>
  );
};
