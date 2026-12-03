import React from 'react';
import { CheckCircle2, FileLock2 } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

export const AuditLogTab: React.FC = () => {
  const auditLogs = useSmartWasteStore((s) => s.d3.audit_logs);

  return (
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <FileLock2 className="w-5 h-5 text-[#1E3A8A]" />
            <span>Immutable Audit Log Sistem (D3.audit_logs)</span>
          </h2>
          <p className="text-xs text-slate-500">
            Bersifat <em>append-only</em> (tanpa fitur edit atau hapus bagi seluruh peran termasuk
            Admin) untuk akuntabilitas penuh
          </p>
        </div>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold">
          <CheckCircle2 className="w-3.5 h-3.5" /> Integritas Log Terkunci ({auditLogs.length}{' '}
          Entri)
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase text-slate-500">
              <th className="py-2.5 px-3">ID Log</th>
              <th className="py-2.5 px-2">Waktu (ISO)</th>
              <th className="py-2.5 px-2">Aktor & Peran</th>
              <th className="py-2.5 px-2">Aksi</th>
              <th className="py-2.5 px-2">Target</th>
              <th className="py-2.5 px-3">Rincian Jejak Audit</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 tabular-nums">
            {auditLogs.map((log) => (
              <tr key={log.log_id} className="hover:bg-slate-50">
                <td className="py-2.5 px-3 font-mono font-bold text-slate-800">{log.log_id}</td>
                <td className="py-2.5 px-2 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                  {log.timestamp.slice(0, 19).replace('T', ' ')}
                </td>
                <td className="py-2.5 px-2 whitespace-nowrap">
                  <span className="font-bold text-slate-800">{log.actor_id}</span>{' '}
                  <span className="text-[10px] uppercase px-1.5 py-0.5 rounded bg-slate-100 text-slate-600 font-bold">
                    {log.actor_role}
                  </span>
                </td>
                <td className="py-2.5 px-2 whitespace-nowrap">
                  <span className="font-mono text-[11px] font-bold px-2 py-0.5 rounded bg-blue-50 text-[#1E3A8A] border border-blue-200">
                    {log.action}
                  </span>
                </td>
                <td className="py-2.5 px-2 font-mono font-semibold text-slate-700">{log.target}</td>
                <td className="py-2.5 px-3 text-slate-600">{log.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
