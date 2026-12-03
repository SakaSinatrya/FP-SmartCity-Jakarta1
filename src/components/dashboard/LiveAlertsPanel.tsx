import React from 'react';
import { AlertTriangle, CheckCircle2 } from 'lucide-react';
import { SystemAlert } from '../../types';

interface LiveAlertsPanelProps {
  alerts: SystemAlert[];
  unacknowledgedCount: number;
  onAcknowledge: (alertId: string) => void;
}

export const LiveAlertsPanel: React.FC<LiveAlertsPanelProps> = ({
  alerts,
  unacknowledgedCount,
  onAcknowledge,
}) => {
  return (
    <div className="bg-white rounded-2xl border border-slate-200/80 p-5">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-amber-600" aria-hidden="true" />
          <span>Peringatan Operasional</span>
        </h3>
        <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 tabular-nums">
          {unacknowledgedCount} Aktif
        </span>
      </div>

      <div className="space-y-3 max-h-[340px] overflow-y-auto pr-1">
        {alerts.map((alert) => {
          const isCrit = alert.severity === 'critical';
          return (
            <div
              key={alert.alert_id}
              className={`p-3.5 rounded-xl border transition-colors ${
                alert.acknowledged
                  ? 'bg-slate-50/70 border-slate-200/70 opacity-75'
                  : isCrit
                  ? 'bg-red-50/40 border-red-200'
                  : 'bg-amber-50/40 border-amber-200'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span
                      className={`font-semibold ${
                        isCrit ? 'text-red-700' : 'text-amber-700'
                      }`}
                    >
                      {isCrit ? 'Prioritas Tinggi' : 'Perhatian'}
                    </span>
                    <span>•</span>
                    <span className="font-mono">{alert.tps_id}</span>
                    <span>•</span>
                    <span className="tabular-nums">{alert.created_at.slice(11, 16)} WIB</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900">{alert.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{alert.message}</p>
                </div>

                {alert.acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" /> Selesai
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => onAcknowledge(alert.alert_id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-semibold shrink-0 transition-colors cursor-pointer"
                  >
                    Tindak Lanjuti
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
