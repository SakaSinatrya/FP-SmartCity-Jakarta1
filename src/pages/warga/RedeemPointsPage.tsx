import React, { useState } from 'react';
import { CheckCircle2, Gift, Ticket } from 'lucide-react';
import { CollapsibleSection } from '../../components/common/CollapsibleSection';
import { WargaPointSummaryCard } from '../../components/warga/WargaPointSummaryCard';
import { BANK_SAMPAH_CATALOG, RewardCatalogItem } from '../../constants/wasteCategories';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { RewardRedemption } from '../../types';
import { formatIntegerId } from '../../utils/formatters';

export const RedeemPointsPage: React.FC = () => {
  const balance = useSmartWasteStore((s) => s.d2.citizen_profile.points_balance);
  const redemptions = useSmartWasteStore((s) => s.d2.reward_redemptions);
  const redeemPoints = useSmartWasteStore((s) => s.redeemPoints);

  const [confirmItem, setConfirmItem] = useState<RewardCatalogItem | null>(null);
  const [latestVoucher, setLatestVoucher] = useState<RewardRedemption | null>(null);

  const handleConfirmRedeem = () => {
    if (!confirmItem) return;
    const result = redeemPoints({
      rewardId: confirmItem.id,
      rewardTitle: confirmItem.title,
      pointsCost: confirmItem.pointsCost,
      voucherPrefix: confirmItem.voucherPrefix,
    });
    if (result) {
      setLatestVoucher(result);
    }
    setConfirmItem(null);
  };

  return (
    <div className="space-y-4">
      {/* Shared Point Summary Card without redundant Tukar Poin button */}
      <WargaPointSummaryCard showRedeemButton={false} />

      {/* Newly Redeemed Voucher Highlight */}
      {latestVoucher && (
        <div className="rounded-2xl bg-emerald-50 border border-emerald-200 p-4 space-y-2">
          <div className="flex items-center gap-2 text-emerald-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
            <p className="text-xs font-bold">Penukaran Berhasil</p>
          </div>
          <p className="text-xs text-emerald-800">{latestVoucher.reward_title}</p>
          <div className="px-3 py-2 rounded-xl bg-white border border-emerald-200 flex items-center justify-between text-xs">
            <span className="text-slate-500">Kode Voucher</span>
            <strong className="font-mono text-sm text-slate-900 tracking-wider">
              {latestVoucher.voucher_code}
            </strong>
          </div>
        </div>
      )}

      {/* Confirmation Dialog Box */}
      {confirmItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi penukaran poin"
          className="rounded-2xl bg-amber-50/90 border border-amber-200 p-4 space-y-3"
        >
          <div>
            <p className="text-xs font-bold text-slate-900">Konfirmasi Penukaran Poin</p>
            <p className="text-xs text-slate-700 mt-1">
              Tukar <strong>{formatIntegerId(confirmItem.pointsCost)} poin</strong> untuk{' '}
              <strong>{confirmItem.title}</strong>? Sisa saldo setelah penukaran:{' '}
              <strong className="tabular-nums">
                {formatIntegerId(balance - confirmItem.pointsCost)} poin
              </strong>
              .
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmItem(null)}
              className="flex-1 py-2 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmRedeem}
              className="flex-1 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-xs cursor-pointer"
            >
              Ya, Tukar Sekarang
            </button>
          </div>
        </div>
      )}

      {/* Katalog Penukaran Poin */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 space-y-3">
        <div className="flex items-center gap-1.5">
          <Gift className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <h2 className="text-sm font-bold text-slate-900">Katalog Penukaran Poin</h2>
        </div>

        <div className="space-y-2.5">
          {BANK_SAMPAH_CATALOG.map((item) => {
            const affordable = balance >= item.pointsCost;
            return (
              <div
                key={item.id}
                className="p-3.5 rounded-xl border border-slate-200/80 bg-slate-50/50 flex items-center justify-between gap-3 text-xs"
              >
                <div className="min-w-0 space-y-0.5">
                  <p className="font-bold text-slate-900">{item.title}</p>
                  <p className="text-[11px] text-slate-500 leading-snug">{item.description}</p>
                  <p className="text-[11px] font-semibold text-[#0F766E] pt-0.5 tabular-nums">
                    {formatIntegerId(item.pointsCost)} poin
                  </p>
                </div>
                <button
                  type="button"
                  disabled={!affordable}
                  onClick={() => setConfirmItem(item)}
                  className={`px-3.5 py-2 rounded-xl font-semibold text-xs shrink-0 transition-colors ${
                    affordable
                      ? 'bg-[#0F766E] hover:bg-teal-800 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {affordable ? 'Tukar' : 'Poin Kurang'}
                </button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Collapsible Riwayat Penukaran Poin */}
      <CollapsibleSection
        title="Riwayat Penukaran Poin"
        badge={`${redemptions.length}`}
        defaultOpen
      >
        {redemptions.length === 0 ? (
          <p className="text-xs text-slate-400 py-3 text-center">
            Belum ada riwayat penukaran poin.
          </p>
        ) : (
          <div className="space-y-2 pt-2">
            {redemptions.map((rdm) => (
              <div
                key={rdm.redemption_id}
                className="p-3 rounded-xl border border-slate-200/70 bg-slate-50/50 space-y-1.5 text-xs tabular-nums"
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-slate-900">{rdm.reward_title}</p>
                  <span className="font-bold text-amber-700 shrink-0">
                    -{formatIntegerId(rdm.points_spent)} poin
                  </span>
                </div>
                <div className="flex items-center justify-between text-[11px] text-slate-500">
                  <span className="inline-flex items-center gap-1 font-mono font-semibold text-slate-700 bg-white px-2 py-0.5 rounded border border-slate-200">
                    <Ticket className="w-3 h-3 text-[#0F766E]" aria-hidden="true" />
                    {rdm.voucher_code}
                  </span>
                  <span>{rdm.timestamp.slice(0, 10)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CollapsibleSection>
    </div>
  );
};
