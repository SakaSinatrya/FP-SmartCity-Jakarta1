import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Info,
  MessageSquare,
  Radio,
  X,
  XCircle,
} from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

export const ToastOverlay: React.FC = () => {
  const toasts = useSmartWasteStore((s) => s.toasts);
  const cleanMode = useSmartWasteStore((s) => s.cleanScreenshotMode);
  const dismissToast = useSmartWasteStore((s) => s.dismissToast);

  if (cleanMode || toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2.5 max-w-sm w-full pointer-events-none px-3 sm:px-0">
      {toasts.map((t) => {
        const styles =
          t.variant === 'success'
            ? 'border-emerald-200 bg-white text-slate-800'
            : t.variant === 'warning'
            ? 'border-amber-300 bg-amber-50/95 text-slate-900'
            : t.variant === 'error'
            ? 'border-red-300 bg-red-50/95 text-slate-900'
            : 'border-slate-200 bg-white text-slate-800';

        const Icon =
          t.variant === 'success'
            ? CheckCircle2
            : t.variant === 'warning'
            ? AlertTriangle
            : t.variant === 'error'
            ? XCircle
            : Info;

        const iconColor =
          t.variant === 'success'
            ? 'text-emerald-600'
            : t.variant === 'warning'
            ? 'text-amber-600'
            : t.variant === 'error'
            ? 'text-red-600'
            : 'text-teal-700';

        return (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-xl border shadow-lg p-3.5 transition-all backdrop-blur ${styles}`}
          >
            <div className="flex items-start gap-3">
              <Icon className={`w-5 h-5 mt-0.5 shrink-0 ${iconColor}`} />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 mb-0.5">
                  {t.channel === 'WhatsApp Push' && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-emerald-600 text-white">
                      <MessageSquare className="w-2.5 h-2.5" /> WA Push
                    </span>
                  )}
                  {t.channel === 'LoRaWAN Ingest' && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider px-1.5 py-0.5 rounded bg-slate-800 text-white">
                      <Radio className="w-2.5 h-2.5" /> LoRaWAN
                    </span>
                  )}
                  <p className="text-xs font-bold truncate">{t.title}</p>
                </div>
                <p className="text-xs text-slate-600 leading-relaxed">{t.message}</p>
              </div>
              <button
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-slate-600 p-0.5"
                aria-label="Tutup notifikasi"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
};
