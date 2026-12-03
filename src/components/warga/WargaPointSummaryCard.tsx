import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Award, Coins, Gift } from 'lucide-react';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { formatDecimalId, formatIntegerId } from '../../utils/formatters';
import { InfoTooltip } from '../common/InfoTooltip';

interface WargaPointSummaryCardProps {
  showRedeemButton?: boolean;
}

export const WargaPointSummaryCard: React.FC<WargaPointSummaryCardProps> = ({
  showRedeemButton = true,
}) => {
  const navigate = useNavigate();
  const profile = useSmartWasteStore((s) => s.d2.citizen_profile);
  const wasteDeposits = useSmartWasteStore((s) => s.d2.waste_deposits);

  const totalDepositedKg = useMemo(
    () => wasteDeposits.reduce((sum, dep) => sum + dep.weight_kg, 0),
    [wasteDeposits]
  );

  return (
    <div className="rounded-2xl bg-slate-900 text-white p-5 space-y-4 shadow-sm">
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-slate-400">Bank Sampah RW</span>
            <InfoTooltip
              tone="dark"
              align="left"
              label="Informasi perlindungan data saldo dan setoran warga"
              title="Perlindungan Data Akun"
              content={
                <p>
                  Profil dan catatan tabungan poin Anda bersifat pribadi dan disimpan terpisah dari
                  data operasional TPS wilayah.
                </p>
              }
            />
          </div>
          <h2 className="text-base font-bold mt-0.5 truncate">{profile.display_name}</h2>
          <p className="text-xs text-slate-400 truncate">
            {profile.rw_code} {profile.kelurahan} • {profile.phone_masked}
          </p>
        </div>
        <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
          <Award className="w-4 h-4 text-amber-300" aria-hidden="true" />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 tabular-nums">
        <div className="p-3 rounded-xl bg-white/10">
          <p className="text-[11px] text-slate-300">Saldo Poin</p>
          <p className="text-2xl font-bold text-amber-300 flex items-center gap-1.5 mt-0.5">
            <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formatIntegerId(profile.points_balance)}</span>
          </p>
        </div>
        <div className="p-3 rounded-xl bg-white/10">
          <p className="text-[11px] text-slate-300">Total Setoran</p>
          <p className="text-2xl font-bold text-white mt-0.5">
            {formatDecimalId(totalDepositedKg)}{' '}
            <span className="text-xs font-medium text-slate-300">kg</span>
          </p>
        </div>
      </div>

      {showRedeemButton && (
        <button
          type="button"
          onClick={() => navigate('/warga/tukar-poin')}
          className="w-full py-2.5 px-3 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <Gift className="w-4 h-4 text-[#0F766E]" aria-hidden="true" />
          <span>Tukar Poin</span>
        </button>
      )}
    </div>
  );
};
