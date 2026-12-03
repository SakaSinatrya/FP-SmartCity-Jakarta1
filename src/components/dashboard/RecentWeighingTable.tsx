import React from 'react';
import { Link } from 'react-router-dom';
import { CATEGORY_MAP } from '../../constants/wasteCategories';
import { TpsWeighingLog } from '../../types';

interface RecentWeighingTableProps {
  logs: TpsWeighingLog[];
}

export const RecentWeighingTable: React.FC<RecentWeighingTableProps> = ({ logs }) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900">Timbangan Masuk Terkini</h3>
        <Link to="/admin" className="text-xs font-semibold text-[#0F766E] hover:underline">
          Simulator Sensor →
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-400">
              <th className="py-2 pr-2">Waktu</th>
              <th className="py-2 px-2">TPS & Armada</th>
              <th className="py-2 px-2">Kategori</th>
              <th className="py-2 px-2 text-right">Berat / Vol</th>
              <th className="py-2 pl-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {logs.map((log) => {
              const cat = CATEGORY_MAP[log.category];
              const isValid = log.validation_status === 'valid';
              return (
                <tr key={log.id} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-2 whitespace-nowrap font-medium text-slate-700">
                    {log.timestamp_device.slice(11, 16)} WIB
                  </td>
                  <td className="py-2.5 px-2">
                    <p className="font-semibold text-slate-800">{log.tps_id}</p>
                    <p className="text-[11px] font-mono text-slate-500">{log.vehicle_rfid}</p>
                  </td>
                  <td className="py-2.5 px-2">
                    <span
                      className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-md border ${cat.badgeClass}`}
                    >
                      {cat.label}
                    </span>
                  </td>
                  <td className="py-2.5 px-2 text-right whitespace-nowrap">
                    <p className="font-bold text-slate-900">{log.weight_kg.toFixed(1)} kg</p>
                    <p className="text-[11px] text-slate-500">{log.volume_m3.toFixed(2)} m³</p>
                  </td>
                  <td className="py-2.5 pl-2 text-right whitespace-nowrap">
                    {isValid ? (
                      <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                        {log.was_buffered ? 'Tersinkron' : 'Valid'}
                      </span>
                    ) : (
                      <span
                        title={log.rejection_reason}
                        className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full bg-red-50 text-red-700"
                      >
                        Ditolak
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};
