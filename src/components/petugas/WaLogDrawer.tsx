import React, { useEffect } from 'react';
import { MessageSquare, X } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';

interface WaLogDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const WaLogDrawer: React.FC<WaLogDrawerProps> = ({ open, onClose }) => {
  const alerts = useSmartWasteStore((s) => s.d1.alerts);
  const waLogs = alerts.filter((a) => Boolean(a.wa_preview));

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Log Notifikasi WhatsApp Terkirim"
      onClick={onClose}
      className="absolute inset-0 z-40 bg-slate-900/50 backdrop-blur-[1px] flex flex-col justify-end"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-2xl border-t border-slate-200 max-h-[78%] flex flex-col overflow-hidden shadow-2xl"
      >
        <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            <h2 className="text-sm font-bold text-slate-900">Log Notifikasi WhatsApp</h2>
            <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 tabular-nums">
              {waLogs.length}
            </span>
          </div>
          <button
            type="button"
            aria-label="Tutup Log WA"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto overscroll-contain p-4 space-y-2.5">
          {waLogs.length === 0 ? (
            <p className="text-xs text-slate-400 py-6 text-center">
              Belum ada notifikasi WhatsApp terkirim.
            </p>
          ) : (
            waLogs.map((w) => (
              <div
                key={w.alert_id}
                className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200/80 text-xs space-y-1"
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-emerald-800 font-semibold">
                  <span className="truncate">{w.wa_recipient}</span>
                  <span className="tabular-nums shrink-0">{w.created_at.slice(11, 16)} WIB</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">{w.wa_preview}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
