import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Coins,
  LogOut,
  Pencil,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { CollapsibleSection } from '../../components/common/CollapsibleSection';
import { useSmartWasteStore } from '../../store/useSmartWasteStore';
import { formatIntegerId } from '../../utils/formatters';

export const CitizenAccountPage: React.FC = () => {
  const navigate = useNavigate();
  const profile = useSmartWasteStore((s) => s.d2.citizen_profile);
  const updateCitizenProfile = useSmartWasteStore((s) => s.updateCitizenProfile);
  const deleteCitizenAccount = useSmartWasteStore((s) => s.deleteCitizenAccount);
  const pushToast = useSmartWasteStore((s) => s.pushToast);

  const [editing, setEditing] = useState(false);
  const [phoneInput, setPhoneInput] = useState(profile.phone_masked);
  const [rtInput, setRtInput] = useState(profile.rt_code);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const initials = profile.display_name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanRt = rtInput.trim() || 'RT 004';
    const cleanPhone = phoneInput.trim() || profile.phone_masked;
    const updatedAddress = `${cleanRt} / ${profile.rw_code}, Kel. ${profile.kelurahan}, Kec. ${profile.kecamatan}`;

    updateCitizenProfile({
      phone_masked: cleanPhone,
      rt_code: cleanRt,
      address_line: updatedAddress,
    });
    setEditing(false);
  };

  const handleLogout = () => {
    pushToast({
      title: 'Berhasil Keluar',
      message: 'Sesi aplikasi warga telah diakhiri.',
      variant: 'info',
    });
    navigate('/login');
  };

  const handleConfirmDelete = () => {
    deleteCitizenAccount();
    setShowDeleteDialog(false);
    navigate('/login');
  };

  return (
    <div className="space-y-4">
      {/* Kartu Header Profil */}
      <div className="bg-white rounded-2xl border border-slate-200/80 p-4 flex items-center gap-3.5">
        <div className="w-12 h-12 rounded-2xl bg-[#0F766E] text-white font-bold text-base flex items-center justify-center shrink-0">
          {initials || 'BS'}
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold text-slate-900 truncate">{profile.display_name}</h2>
            <span className="inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 shrink-0">
              <CheckCircle2 className="w-3 h-3" aria-hidden="true" /> Terverifikasi
            </span>
          </div>
          <p className="text-xs font-mono text-slate-500 mt-0.5">
            ID Anggota: {profile.member_id}
          </p>
        </div>
      </div>

      {/* Kartu Pintasan Tukar Poin */}
      <div className="rounded-2xl bg-slate-900 text-white p-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] text-slate-400">Saldo Poin Aktif</p>
          <p className="text-xl font-bold text-amber-300 flex items-center gap-1.5 mt-0.5 tabular-nums">
            <Coins className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{formatIntegerId(profile.points_balance)} poin</span>
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/warga/tukar-poin')}
          className="px-3.5 py-2.5 rounded-xl bg-white hover:bg-slate-100 text-slate-900 font-semibold text-xs inline-flex items-center gap-1.5 shrink-0 transition-colors cursor-pointer"
        >
          <span>Tukar Poin</span>
          <ArrowRight className="w-3.5 h-3.5 text-[#0F766E]" aria-hidden="true" />
        </button>
      </div>

      {/* Data Registrasi Warga (Collapsible + Simple Edit) */}
      <CollapsibleSection
        title="Data Registrasi Warga"
        defaultOpen
        rightSlot={
          !editing ? (
            <button
              type="button"
              onClick={() => {
                setPhoneInput(profile.phone_masked);
                setRtInput(profile.rt_code);
                setEditing(true);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#0F766E] hover:underline cursor-pointer"
            >
              <Pencil className="w-3 h-3" aria-hidden="true" />
              <span>Ubah</span>
            </button>
          ) : undefined
        }
      >
        {!editing ? (
          <dl className="divide-y divide-slate-100 text-xs pt-1">
            <div className="py-2.5 flex justify-between gap-3">
              <dt className="text-slate-500">Nama Lengkap</dt>
              <dd className="font-semibold text-slate-900 text-right">{profile.display_name}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-3">
              <dt className="text-slate-500">NIK</dt>
              <dd className="font-mono font-semibold text-slate-800 text-right">
                {profile.nik_masked}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-3">
              <dt className="text-slate-500">Nomor WhatsApp</dt>
              <dd className="font-mono font-semibold text-slate-800 text-right">
                {profile.phone_masked}
              </dd>
            </div>
            <div className="py-2.5 flex justify-between gap-4">
              <dt className="text-slate-500 shrink-0">Alamat</dt>
              <dd className="font-medium text-slate-800 text-right">{profile.address_line}</dd>
            </div>
            <div className="py-2.5 flex justify-between gap-3">
              <dt className="text-slate-500">Unit Bank Sampah</dt>
              <dd className="font-semibold text-[#0F766E] text-right">
                {profile.bank_sampah_unit}
              </dd>
            </div>
          </dl>
        ) : (
          <form onSubmit={handleSaveProfile} className="space-y-3 pt-2 text-xs">
            <div>
              <label htmlFor="edit-phone" className="block font-medium text-slate-600 mb-1">
                Nomor WhatsApp
              </label>
              <input
                id="edit-phone"
                aria-label="Nomor WhatsApp warga"
                type="text"
                value={phoneInput}
                onChange={(e) => setPhoneInput(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono font-semibold text-slate-900 focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div>
              <label htmlFor="edit-rt" className="block font-medium text-slate-600 mb-1">
                Lingkungan RT ({profile.rw_code} Kel. {profile.kelurahan})
              </label>
              <input
                id="edit-rt"
                aria-label="Kode RT tempat tinggal"
                type="text"
                value={rtInput}
                onChange={(e) => setRtInput(e.target.value)}
                placeholder="Contoh: RT 004"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 font-semibold text-slate-900 focus:outline-none focus:border-[#0F766E]"
              />
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="flex-1 py-2 rounded-xl bg-[#0F766E] hover:bg-teal-800 text-white font-semibold cursor-pointer"
              >
                Simpan Perubahan
              </button>
            </div>
          </form>
        )}
      </CollapsibleSection>

      {/* Informasi Privasi & Keamanan Data (Collapsible Dropdown) */}
      <CollapsibleSection title="Privasi & Keamanan Data" defaultOpen={false}>
        <div className="pt-2 space-y-2 text-xs text-slate-600 leading-relaxed">
          <div className="flex items-start gap-2">
            <ShieldCheck className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" aria-hidden="true" />
            <p>
              Data pribadi akun, nomor identitas, serta riwayat tabungan poin Anda disimpan secara
              terpisah dan dilindungi sesuai ketentuan perlindungan data pribadi.
            </p>
          </div>
          <p className="pl-6 text-slate-500">
            Catatan operasional penimbangan sampah di TPS maupun rekapitulasi tingkat RW diproses
            secara agregat dan anonim tanpa menyertakan identitas warga.
          </p>
        </div>
      </CollapsibleSection>

      {/* Delete Account Confirmation Dialog */}
      {showDeleteDialog && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Konfirmasi penghapusan akun permanen"
          className="rounded-2xl bg-red-50 border border-red-200 p-4 space-y-3"
        >
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-xs font-bold text-red-950">Hapus Akun Secara Permanen?</p>
              <p className="text-xs text-red-900 leading-relaxed">
                Penghapusan akun akan menghapus seluruh data profil, riwayat setoran pribadi, dan
                sisa saldo <strong>{formatIntegerId(profile.points_balance)} poin</strong> secara
                permanen. Data agregat timbangan di TPS tetap tersimpan secara anonim.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowDeleteDialog(false)}
              className="flex-1 py-2.5 rounded-xl border border-slate-200 bg-white text-slate-700 font-semibold text-xs cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={handleConfirmDelete}
              className="flex-1 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold text-xs cursor-pointer"
            >
              Ya, Hapus Permanen
            </button>
          </div>
        </div>
      )}

      {/* Bottom Account Actions */}
      <div className="pt-1 space-y-2.5">
        <button
          type="button"
          onClick={handleLogout}
          className="w-full min-h-[46px] rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-slate-800 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4 text-slate-500" aria-hidden="true" />
          <span>Keluar (Logout)</span>
        </button>

        {!showDeleteDialog && (
          <button
            type="button"
            onClick={() => setShowDeleteDialog(true)}
            className="w-full min-h-[46px] rounded-xl bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
            <span>Hapus Akun</span>
          </button>
        )}
      </div>
    </div>
  );
};
