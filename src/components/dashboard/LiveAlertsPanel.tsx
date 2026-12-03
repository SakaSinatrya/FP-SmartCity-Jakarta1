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
    <div className="bg-white rounded-2xl border border-[#E2E8F0] p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-red-600" />
            <span>Panel Peringatan Dini & Deteksi Anomali (F4 & F6)</span>
          </h3>
          <p className="text-xs text-slate-500">
            Notifikasi otomatis ambang kapasitas, keterlambatan rit, & indikasi pencampuran
          </p>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 tabular-nums">
          {unacknowledgedCount} Aktif
        </span>
      </div>

      <div className="space-y-3 max-h-[360px] overflow-y-auto pr-1">
        {alerts.map((alert) => {
          const isCrit = alert.severity === 'critical';
          return (
            <div
              key={alert.alert_id}
              className={`p-3.5 rounded-xl border transition-all ${
                alert.acknowledged
                  ? 'bg-slate-50 border-slate-200 opacity-75'
                  : isCrit
                  ? 'bg-red-50/60 border-red-200'
                  : 'bg-amber-50/60 border-amber-200'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded ${
                        isCrit ? 'bg-red-600 text-white' : 'bg-amber-500 text-white'
                      }`}
                    >
                      {alert.type.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] font-mono font-bold text-slate-500">
                      {alert.tps_id}
                    </span>
                    <span className="text-[11px] text-slate-400 tabular-nums">
                      • {alert.created_at.slice(11, 16)} WIB
                    </span>
                  </div>
                  <p className="text-xs font-extrabold text-slate-900">{alert.title}</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{alert.message}</p>
                </div>

                {alert.acknowledged ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-lg shrink-0">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Ditindaklanjuti
                  </span>
                ) : (
                  <button
                    onClick={() => onAcknowledge(alert.alert_id)}
                    className="px-3 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold shrink-0 transition-colors"
                  >
                    Tandai Ditindaklanjuti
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
