import React, { useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { convertKgToVolumeM3, WASTE_CATEGORIES } from '../../constants/wasteCategories';
import { DailyWasteHistory, DensityFactors } from '../../types';
import { InfoTooltip } from '../common/InfoTooltip';

interface VolumeTrendChartProps {
  history: DailyWasteHistory[];
  densityFactors: DensityFactors;
}

export const VolumeTrendChart: React.FC<VolumeTrendChartProps> = ({
  history,
  densityFactors,
}) => {
  const [unit, setUnit] = useState<'kg' | 'm3'>('kg');

  const dateMap = new Map<
    string,
    { organik: number; anorganik: number; b3: number; residu: number }
  >();

  history.forEach((h) => {
    const cur = dateMap.get(h.date) || { organik: 0, anorganik: 0, b3: 0, residu: 0 };
    cur.organik += h.organik_kg;
    cur.anorganik += h.anorganik_kg;
    cur.b3 += h.b3_kg;
    cur.residu += h.residu_kg;
    dateMap.set(h.date, cur);
  });

  const data = Array.from(dateMap.entries())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([date, val]) => {
      const shortDate = date.slice(8, 10) + '/' + date.slice(5, 7);
      if (unit === 'kg') {
        return {
          date: shortDate,
          Organik: Number(val.organik.toFixed(1)),
          Anorganik: Number(val.anorganik.toFixed(1)),
          B3: Number(val.b3.toFixed(1)),
          Residu: Number(val.residu.toFixed(1)),
        };
      }
      return {
        date: shortDate,
        Organik: convertKgToVolumeM3(val.organik, 'organik', densityFactors),
        Anorganik: convertKgToVolumeM3(val.anorganik, 'anorganik', densityFactors),
        B3: convertKgToVolumeM3(val.b3, 'b3', densityFactors),
        Residu: convertKgToVolumeM3(val.residu, 'residu', densityFactors),
      };
    });

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 flex flex-col h-full">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
        <div className="flex items-center gap-1.5">
          <h3 className="text-sm font-bold text-slate-900">Tren Timbulan Harian</h3>
          <InfoTooltip
            align="left"
            label="Info faktor konversi volume tren harian"
            title="Konversi Berat ke Volume"
            content={
              <p>
                Volume (m³) dihitung dari berat (kg) dibagi faktor massa jenis: Organik{' '}
                {densityFactors.organik}, Anorganik {densityFactors.anorganik}, B3{' '}
                {densityFactors.b3}, Residu {densityFactors.residu} kg/m³.
              </p>
            }
          />
        </div>

        <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs">
          <button
            type="button"
            onClick={() => setUnit('kg')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
              unit === 'kg' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
            }`}
          >
            kg
          </button>
          <button
            type="button"
            onClick={() => setUnit('m3')}
            className={`px-2.5 py-1 rounded-md font-semibold transition-colors cursor-pointer ${
              unit === 'm3' ? 'bg-white text-[#0F766E] shadow-sm' : 'text-slate-600'
            }`}
          >
            m³
          </button>
        </div>
      </div>

      <div className="h-[275px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
            <XAxis
              dataKey="date"
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={{ stroke: '#CBD5E1' }}
              tickLine={false}
            />
            <YAxis
              tick={{ fontSize: 11, fill: '#64748B' }}
              axisLine={false}
              tickLine={false}
              unit={unit === 'kg' ? '' : ' m³'}
            />
            <Tooltip
              contentStyle={{
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
                fontSize: '12px',
                boxShadow: '0 8px 20px rgba(15,23,42,0.08)',
              }}
              formatter={(value: number) => [
                `${value.toLocaleString('id-ID')} ${unit === 'kg' ? 'kg' : 'm³'}`,
              ]}
            />
            <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
            <Bar dataKey="Organik" stackId="a" fill={WASTE_CATEGORIES[0].colorHex} />
            <Bar dataKey="Anorganik" stackId="a" fill={WASTE_CATEGORIES[1].colorHex} />
            <Bar dataKey="B3" stackId="a" fill={WASTE_CATEGORIES[2].colorHex} />
            <Bar
              dataKey="Residu"
              stackId="a"
              fill={WASTE_CATEGORIES[3].colorHex}
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
