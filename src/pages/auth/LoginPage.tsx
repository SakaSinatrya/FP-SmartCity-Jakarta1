import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  Lock,
  Radio,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { InfoTooltip } from '../../components/common/InfoTooltip';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { UserRole } from '../../types';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const accounts = useSmartWasteStore((s) => s.d3.rbac_accounts);
  const switchRole = useSmartWasteStore((s) => s.switchRole);
  const verifyMfa = useSmartWasteStore((s) => s.verifyMfa);
  const pushToast = useSmartWasteStore((s) => s.pushToast);

  const [selectedRole, setSelectedRole] = useState<UserRole>('pimpinan');
  const [mfaStep, setMfaStep] = useState(false);
  const [otpCode, setOtpCode] = useState('482910');
  const [otpError, setOtpError] = useState('');

  const selectedAccount = accounts.find((a) => a.role === selectedRole) || accounts[0];

  const roleRoutes: Record<UserRole, string> = {
    pimpinan: '/dashboard',
    petugas: '/petugas',
    warga: '/warga/poin-rw',
    admin: '/admin',
  };

  const roleLabels: Record<UserRole, string> = {
    pimpinan: 'Pimpinan Wilayah',
    petugas: 'Petugas Lapangan',
    warga: 'Warga & Pengurus RW',
    admin: 'Administrator',
  };

  const roleIcons: Record<UserRole, React.FC<{ className?: string }>> = {
    pimpinan: LayoutDashboard,
    petugas: Truck,
    warga: Users,
    admin: ShieldCheck,
  };

  const handleContinue = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedAccount.mfa_required && !mfaStep) {
      setMfaStep(true);
      setOtpError('');
      return;
    }

    if (selectedAccount.mfa_required && mfaStep) {
      const ok = verifyMfa(selectedRole, otpCode);
      if (!ok) {
        setOtpError('Masukkan kode OTP 6-digit yang valid.');
        return;
      }
      pushToast({
        title: `Selamat datang, ${selectedAccount.name}`,
        message: 'Verifikasi 2 langkah berhasil.',
        variant: 'success',
      });
      navigate(roleRoutes[selectedRole]);
      return;
    }

    switchRole(selectedRole);
    pushToast({
      title: `Selamat datang, ${selectedAccount.name}`,
      message: `Masuk sebagai ${roleLabels[selectedRole]}.`,
      variant: 'success',
    });
    navigate(roleRoutes[selectedRole]);
  };

  return (
    <div className="min-h-[calc(100vh-44px)] bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        {/* Left Clean Brand Panel */}
        <div className="lg:col-span-5 bg-slate-900 text-white p-8 flex flex-col justify-between">
          <div className="space-y-4">
            <div className="w-10 h-10 rounded-xl bg-teal-600 flex items-center justify-center text-white">
              <Radio className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">SIPILAH Jakarta Pusat</h1>
              <p className="text-sm text-slate-300 mt-2 leading-relaxed">
                Sistem pemantauan dan pelacakan sampah terpilah pada TPS wilayah Cempaka Putih dan
                Kemayoran.
              </p>
            </div>
          </div>

          <div className="mt-10 pt-6 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5 text-slate-300">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
              Privasi & Keamanan Data
            </span>
            <InfoTooltip
              tone="dark"
              align="right"
              label="Detail kepatuhan privasi dan arsitektur penyimpanan"
              title="Perlindungan Data & Hak Akses"
              content={
                <>
                  <p>
                    Data operasional TPS (D1) dipisahkan dari data pribadi warga (D2) sesuai UU No.
                    27 Tahun 2022 (UU PDP).
                  </p>
                  <p>
                    Server berada di wilayah Indonesia (Jakarta) dengan enkripsi TLS 1.3 dan audit
                    aktivitas permanen.
                  </p>
                </>
              }
            />
          </div>
        </div>

        {/* Right Clean Login Form */}
        <div className="lg:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-slate-900">Masuk ke Portal</h2>
            <InfoTooltip
              align="right"
              label="Detail kebijakan hak akses peran"
              title="Pembatasan Hak Akses (RBAC)"
              content={
                <>
                  <p>
                    Setiap peran hanya dapat mengakses data sesuai tugasnya. Pimpinan dan Admin
                    wajib melewati verifikasi OTP 6-digit.
                  </p>
                  <p>
                    Administrator tidak memiliki hak ubah pada catatan transaksi operasional
                    lapangan.
                  </p>
                </>
              }
            />
          </div>

          <form onSubmit={handleContinue} className="space-y-5">
            {!mfaStep ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {accounts.map((acc) => {
                    const Icon = roleIcons[acc.role];
                    const active = selectedRole === acc.role;
                    return (
                      <button
                        type="button"
                        key={acc.account_id}
                        onClick={() => setSelectedRole(acc.role)}
                        className={`text-left p-4 rounded-xl border transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                          active
                            ? 'border-[#0F766E] bg-teal-50/50 ring-1 ring-[#0F766E]'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              active ? 'bg-[#0F766E] text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" aria-hidden="true" />
                          </span>
                          {acc.mfa_required && (
                            <span className="text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                              OTP
                            </span>
                          )}
                        </div>
                        <p className="text-sm font-semibold text-slate-900">
                          {roleLabels[acc.role]}
                        </p>
                        <p className="text-xs text-slate-500 truncate mt-0.5">{acc.name}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="px-4 py-3 rounded-xl bg-slate-50 border border-slate-200/80 flex items-center justify-between text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 truncate">{selectedAccount.name}</p>
                    <p className="text-slate-500 truncate">{selectedAccount.unit}</p>
                  </div>
                  <InfoTooltip
                    align="right"
                    label="Rincian hak akses akun terpilih"
                    title={`Cakupan Akses — ${roleLabels[selectedAccount.role]}`}
                    content={
                      <>
                        <p>Operasional: {selectedAccount.d1_access}</p>
                        <p>Data Pribadi: {selectedAccount.d2_access}</p>
                        <p>Konfigurasi: {selectedAccount.d3_access}</p>
                      </>
                    }
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <Lock className="w-4 h-4" aria-hidden="true" />
                  <span>
                    {selectedAccount.mfa_required
                      ? 'Lanjut Verifikasi OTP'
                      : `Masuk sebagai ${roleLabels[selectedRole]}`}
                  </span>
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center gap-3 text-xs text-slate-700">
                  <KeyRound className="w-4 h-4 text-[#0F766E] shrink-0" aria-hidden="true" />
                  <span>
                    Masukkan kode 6-digit dari aplikasi autentikator Anda (kode simulasi:{' '}
                    <strong className="font-mono text-slate-900">482910</strong>).
                  </span>
                </div>

                <div>
                  <label
                    htmlFor="mfa-otp-input"
                    className="block text-xs font-semibold text-slate-700 mb-1.5"
                  >
                    Kode Verifikasi
                  </label>
                  <input
                    id="mfa-otp-input"
                    aria-label="Kode OTP 6-Digit"
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full px-4 py-3 text-center tracking-[0.45em] text-xl font-bold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 tabular-nums"
                    placeholder="000000"
                  />
                  {otpError && <p className="text-xs text-red-600 mt-1.5">{otpError}</p>}
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setMfaStep(false)}
                    className="w-1/3 py-3 px-4 rounded-xl border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 cursor-pointer"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                    <span>Verifikasi & Masuk</span>
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
