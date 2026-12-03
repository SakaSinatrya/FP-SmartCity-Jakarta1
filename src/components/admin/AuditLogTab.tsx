import React from 'react';
import { CheckCircle2 } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { InfoTooltip } from '../common/InfoTooltip';

export const AuditLogTab: React.FC = () => {
  const auditLogs = useSmartWasteStore((s) => s.d3.audit_logs);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <h2 className="text-sm font-bold text-slate-900">Log Aktivitas Sistem</h2>
          <InfoTooltip
            align="left"
            label="Info integritas catatan audit sistem"
            title="Catatan Audit Permanen"
            content={
              <p>
                Log aktivitas bersifat append-only (hanya dapat ditambah, tidak dapat diubah atau
                dihapus oleh peran mana pun termasuk Administrator).
              </p>
            }
          />
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{auditLogs.length} catatan terkunci</span>
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 text-[11px] font-semibold text-slate-500">
              <th className="py-2.5 px-3">ID</th>
              <th className="py-2.5 px-2">Waktu</th>
              <th className="py-2.5 px-2">Aktor</th>
              <th className="py-2.5 px-2">Aksi</th>
              <th className="py-2.5 px-2">Target</th>
              <th className="py-2.5 px-3">Keterangan</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {auditLogs.map((log) => (
              <tr key={log.log_id} className="hover:bg-slate-50/70">
                <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">{log.log_id}</td>
                <td className="py-2.5 px-2 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                  {log.timestamp.slice(0, 19).replace('T', ' ')}
                </td>
                <td className="py-2.5 px-2 whitespace-nowrap font-medium text-slate-700">
                  {log.actor_id}
                </td>
                <td className="py-2.5 px-2 whitespace-nowrap">
                  <span className="font-mono text-[11px] font-medium px-2 py-0.5 rounded bg-slate-100 text-slate-700">
                    {log.action}
                  </span>
                </td>
                <td className="py-2.5 px-2 font-mono text-slate-700">{log.target}</td>
                <td className="py-2.5 px-3 text-slate-600">{log.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
