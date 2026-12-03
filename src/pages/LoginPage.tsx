import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CheckCircle2,
  KeyRound,
  LayoutDashboard,
  Lock,
  Radio,
  ShieldAlert,
  ShieldCheck,
  Truck,
  Users,
} from 'lucide-react';
import { useSmartWasteStore } from '../store/useSmartWasteStore';
import { UserRole } from '../types/smartWaste';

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
    warga: '/warga',
    admin: '/admin',
  };

  const roleIcons: Record<UserRole, React.FC<{ className?: string }>> = {
    pimpinan: LayoutDashboard,
    petugas: Truck,
    warga: Users,
    admin: ShieldAlert,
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
        setOtpError('Masukkan kode OTP 6-digit yang valid (contoh: 482910).');
        return;
      }
      pushToast({
        title: `MFA Terverifikasi (${selectedAccount.name})`,
        message: `Sesi RBAC Least-Privilege aktif dan dicatat ke Immutable Audit Log D3.`,
        variant: 'success',
        channel: 'System',
      });
      navigate(roleRoutes[selectedRole]);
      return;
    }

    switchRole(selectedRole);
    pushToast({
      title: `Login Berhasil (${selectedAccount.name})`,
      message: `Masuk ke antarmuka ${selectedRole.toUpperCase()} sesuai hak akses RBAC.`,
      variant: 'success',
      channel: 'System',
    });
    navigate(roleRoutes[selectedRole]);
  };

  return (
    <div className="min-h-[calc(100vh-42px)] bg-[#F8FAFC] flex items-center justify-center p-4 sm:p-8">
      <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-12 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden">
        {/* Left Informational & RBAC Governance Column */}
        <div className="lg:col-span-6 bg-gradient-to-br from-[#0F766E] via-teal-800 to-[#1E3A8A] text-white p-7 sm:p-9 flex flex-col justify-between">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-xs font-semibold mb-5">
              <Radio className="w-3.5 h-3.5 text-teal-200" />
              <span>Smart Environment • Kota Administrasi Jakarta Pusat</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight">
              Sistem Pemantauan & Pelacakan Sampah Terpilah Berbasis LoRaWAN
            </h1>
            <p className="text-sm text-teal-100 mt-3 leading-relaxed">
              Pilot Kecamatan Cempaka Putih & Kecamatan Kemayoran. Mendukung pelaporan berjenjang
              Pergub DKI No. 77/2020, verifikasi serah-terima rit TPS, dan pelindungan data pribadi
              UU No. 27 Tahun 2022 (UU PDP).
            </p>
          </div>

          <div className="mt-8 space-y-3">
            <p className="text-xs font-bold uppercase tracking-wider text-teal-200">
              Prinsip Keamanan & Pemisahan Data (NIST CSF & UU PDP)
            </p>
            <div className="grid grid-cols-1 gap-2.5 text-xs">
              <div className="p-3 rounded-xl bg-white/10 border border-white/15">
                <p className="font-bold text-white">D1 — Operasional TPS [Anonim]</p>
                <p className="text-teal-100 mt-0.5">
                  Data timbangan LoRaWAN, rit armada, & laporan warga tanpa identitas pribadi.
                  Admin hanya berhak Read-Only (<em>Segregation of Duties</em>).
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/15">
                <p className="font-bold text-white">D2 — Data Pribadi & Poin Warga [PRB]</p>
                <p className="text-teal-100 mt-0.5">
                  Terpisah ketat dari Dashboard DLH/Sudin LH. Hanya diakses warga pemilik akun.
                </p>
              </div>
              <div className="p-3 rounded-xl bg-white/10 border border-white/15">
                <p className="font-bold text-white">D3 — Master Data, RBAC & Immutable Audit Log</p>
                <p className="text-teal-100 mt-0.5">
                  Wajib MFA 6-digit untuk Pimpinan & Admin. Seluruh aksi tercatat <em>append-only</em>.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Interactive RBAC & MFA Login Form */}
        <div className="lg:col-span-6 p-7 sm:p-9 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="text-xl font-extrabold text-slate-900">
              Masuk Portal Berbasis Peran (F10 — RBAC)
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Pilih salah satu akun peran di bawah untuk menguji batasan hak akses (<em>Least Privilege</em>)
              dan simulasi MFA.
            </p>
          </div>

          <form onSubmit={handleContinue} className="space-y-5">
            {!mfaStep ? (
              <>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {accounts.map((acc) => {
                    const Icon = roleIcons[acc.role];
                    const active = selectedRole === acc.role;
                    return (
                      <button
                        type="button"
                        key={acc.account_id}
                        onClick={() => setSelectedRole(acc.role)}
                        className={`text-left p-3.5 rounded-xl border transition-all ${
                          active
                            ? 'border-[#0F766E] bg-teal-50/70 ring-2 ring-teal-600/20'
                            : 'border-slate-200 hover:border-slate-300 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span
                            className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                              active ? 'bg-[#0F766E] text-white' : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </span>
                          {acc.mfa_required && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                              Wajib MFA
                            </span>
                          )}
                        </div>
                        <p className="text-xs font-extrabold text-slate-900 uppercase">
                          {acc.role === 'pimpinan'
                            ? 'Pimpinan (E4)'
                            : acc.role === 'petugas'
                            ? 'Petugas TPS (E2)'
                            : acc.role === 'warga'
                            ? 'Warga / RW (E3)'
                            : 'Admin Sistem (E6)'}
                        </p>
                        <p className="text-[11px] font-medium text-slate-600 truncate mt-0.5">
                          {acc.name}
                        </p>
                      </button>
                    );
                  })}
                </div>

                {/* RBAC Matrix Preview for Selected Role */}
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-800">{selectedAccount.name}</span>
                    <span className="text-[11px] font-mono text-slate-500">
                      {selectedAccount.account_id}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500">{selectedAccount.unit}</p>
                  <div className="pt-2 border-t border-slate-200 space-y-1 text-[11px]">
                    <p>
                      <strong className="text-slate-700">Akses D1 (Operasional):</strong>{' '}
                      <span className="text-slate-600">{selectedAccount.d1_access}</span>
                    </p>
                    <p>
                      <strong className="text-slate-700">Akses D2 (Data Pribadi):</strong>{' '}
                      <span
                        className={
                          selectedAccount.d2_access.includes('NO ACCESS')
                            ? 'text-red-600 font-semibold'
                            : 'text-emerald-700 font-semibold'
                        }
                      >
                        {selectedAccount.d2_access}
                      </span>
                    </p>
                    <p>
                      <strong className="text-slate-700">Akses D3 (Master/Audit):</strong>{' '}
                      <span className="text-slate-600">{selectedAccount.d3_access}</span>
                    </p>
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
                >
                  <Lock className="w-4 h-4" />
                  <span>
                    {selectedAccount.mfa_required
                      ? `Lanjut Verifikasi MFA (${selectedRole.toUpperCase()})`
                      : `Masuk ke Portal ${selectedRole.toUpperCase()}`}
                  </span>
                </button>
              </>
            ) : (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-amber-50 border border-amber-200">
                  <div className="flex items-center gap-2 text-amber-900 font-bold text-sm">
                    <KeyRound className="w-4 h-4 text-amber-700" />
                    <span>Verifikasi Multi-Factor Authentication (OTP 6-Digit)</span>
                  </div>
                  <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                    Sesuai kebijakan keamanan peran <strong>{selectedRole.toUpperCase()}</strong>,
                    masukkan kode 6-digit dari aplikasi autentikator instansi (simulasi terisi
                    otomatis: <code className="font-bold">482910</code>).
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Kode OTP 6-Digit
                  </label>
                  <input
                    type="text"
                    maxLength={6}
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full px-4 py-3 text-center tracking-[0.5em] text-xl font-extrabold rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-teal-600 tabular-nums"
                    placeholder="000000"
                  />
                  {otpError && <p className="text-xs text-red-600 mt-1.5">{otpError}</p>}
                </div>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setMfaStep(false)}
                    className="w-1/3 py-3 px-4 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
                  >
                    Kembali
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 px-4 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>Verifikasi OTP & Masuk</span>
                  </button>
                </div>
              </div>
            )}
          </form>

          <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> TLS 1.3 • Server Region
              Jakarta
            </span>
            <span>Kelompok 1 — TI FTEIC ITS</span>
          </div>
        </div>
      </div>
    </div>
  );
};
