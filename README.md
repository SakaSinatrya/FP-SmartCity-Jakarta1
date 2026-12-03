# SIPILAH Jakpus — Web Prototype Smart Waste Berbasis LoRaWAN

Web Prototype interaktif untuk **Sistem Pemantauan dan Pelacakan Sampah Terpilah Berbasis LoRaWAN pada TPS Kota Administrasi Jakarta Pusat** (Fokus Pilot: Kec. Cempaka Putih & Kec. Kemayoran).

**Tim Penyusun (Kelompok 1 — Departemen Teknologi Informasi, FTEIC ITS):**
- Muhammad Rafi' Adly (`5027241082`)
- I Gede Bagus Saka Sinatrya (`5027241088`)
- Zaenal Mustofa (`5027241018`)

---

## Struktur Direktori Proyek

Struktur direktori disusun secara modular berdasarkan pemisahan **Arsitektur 4 Lapis**, **Entitas Pengguna DFD (`E2`, `E3`, `E4`, `E6`)**, dan **Pemisahan 3 Skema Basis Data (`D1`, `D2`, `D3`)** sesuai UU No. 27 Tahun 2022 (UU PDP):

```text
FP-SmartCity-Jakarta1/
├── .github/workflows/
│   └── ci.yml                          # GitHub Actions CI (otomatis cek TypeScript & Vite build)
├── docs/
│   ├── PRD_Web_Prototype_Smart_Waste_Jakarta_Pusat.md  # Dokumen Product Requirements (PRD)
│   └── ARCHITECTURE_AND_FOLDERS.md     # Penjelasan pemetaan arsitektur sistem ke tiap folder
├── public/
│   ├── favicon.svg                     # Ikon vektor SIPILAH Jakpus
│   └── manifest.webmanifest            # Konfigurasi Web App Manifest (PWA)
├── src/
│   ├── app/                            # Bootstrapper & perutean aplikasi multi-portal
│   │   ├── App.tsx                     # Root komponen (DemoRoleBar + AppRouter + ToastOverlay)
│   │   └── router.tsx                  # Konfigurasi rute portal Pimpinan, Petugas, Warga, Admin
│   ├── styles/
│   │   └── globals.css                 # Styling global Tailwind CSS & utilitas angka tabular
│   ├── types/                          # Kontrak tipe TypeScript terpisah per skema basis data
│   │   ├── common.ts                   # Enum & tipe umum lintas modul
│   │   ├── d1-operational.ts           # Skema D1: Operasional TPS Anonim (tanpa identitas warga)
│   │   ├── d2-personal.ts              # Skema D2: Data Pribadi & Poin Warga [PRB - UU PDP]
│   │   ├── d3-master.ts                # Skema D3: Master TPS, Node IoT, RBAC & Audit Log
│   │   └── index.ts                    # Barrel export seluruh tipe
│   ├── constants/
│   │   └── wasteCategories.ts          # Warna 4 kategori, massa jenis (kg/m³), Pergub 77 & PP 81
│   ├── data/                           # Dataset simulasi realistis 3 TPS Jakarta Pusat
│   │   ├── d1Seed.ts                   # Seed D1: tren 14 hari, muatan 3 TPS, jadwal, & alert
│   │   ├── d2Seed.ts                   # Seed D2: profil warga RW 04 & setoran Bank Sampah
│   │   ├── d3Seed.ts                   # Seed D3: master TPS, armada RFID, RAK7289V2, & RBAC
│   │   └── index.ts                    # Penggabung seed data awal
│   ├── services/                       # Mesin logika bisnis Lapis Platform (DFD Proses 1.0–5.0)
│   │   ├── ingestEngine.ts             # Proses 1.0: Validasi 0.5–500 kg, anti-replay, konversi m³
│   │   ├── alertEngine.ts              # Proses 3.0: Evaluasi ambang kapasitas & deteksi campur rit
│   │   └── format6Exporter.ts          # Proses 5.0: Generator file CSV & JSON Format 6 Pergub 77
│   ├── store/                          # Manajemen state reaktif (Zustand + localStorage)
│   │   ├── auditHelper.ts              # Helper pembuat entri Immutable Audit Log (append-only)
│   │   └── useSmartWasteStore.ts       # Store utama (D1, D2, D3, & antrean Local Buffer ESP32-S3)
│   ├── components/                     # Komponen UI modular berdasarkan domain
│   │   ├── common/                     # ToastOverlay (Sistem, WA Push, LoRaWAN Ingest)
│   │   ├── layout/                     # DashboardLayout, MobilePwaShell, DemoRoleBar
│   │   ├── dashboard/                  # Grafik & widget khusus Dashboard Pimpinan (E4)
│   │   └── admin/                      # 4 komponen tab khusus Panel Admin & Simulator IoT (E6)
│   ├── pages/                          # Halaman utama per peran pengguna (1 folder = 1 peran)
│   │   ├── auth/LoginPage.tsx          # Login RBAC Least Privilege & verifikasi OTP MFA 6-digit
│   │   ├── dashboard/                  # E4 Pimpinan: OverviewPage (6.1) & ReportsPage (6.2)
│   │   ├── petugas/                    # E2 Petugas: HandoverPage (6.3) & SchedulePage (6.4)
│   │   ├── warga/                      # E3 Warga/RW: CitizenReportPage (6.5) & DepositPointsPage (6.6)
│   │   └── admin/AdminPanelPage.tsx    # E6 Admin: Simulator IoT, Heartbeat, Master D3, Audit Log (6.7)
│   └── main.tsx                        # Entry point React DOM
└── package.json
```

---

## Pemetaan Rute URL ke Gambar Bab 6 Proposal

| Rute URL | Peran (DFD) | Layar Bab 6 | Cakupan Fitur |
| :--- | :--- | :--- | :--- |
| `/dashboard` | Pimpinan (`E4`) | **Gambar 6.1** | KPI timbulan (kg & m³), grafik tren & donat 4 kategori + pemetaan Pergub 77/2020 & PP 81/2012, status real-time 3 TPS, peringatan dini |
| `/dashboard/rekap-format6` | Pimpinan (`E4`) | **Gambar 6.2** | Rekap berjenjang (RW / TPS / Kelurahan), unduh nyata **CSV & JSON Format 6 Pergub 77/2020**, pemantauan tiket laporan warga anonim |
| `/petugas` | Petugas (`E2`) | **Gambar 6.3** | Pencatatan rit & serah-terima $\le 3$ langkah, scan RFID/QR armada, deteksi otomatis indikasi pencampuran kembali (>±5%) |
| `/petugas/jadwal` | Petugas (`E2`) | **Gambar 6.4** | Jadwal pengangkutan harian, pusat peringatan prioritas petugas, pratinjau pesan WhatsApp/Push |
| `/warga` | Warga/RW (`E3`) | **Gambar 6.5** | Form pelaporan kejadian anonim (sesuai UU PDP) & *stepper* pelacakan status 4 tahap |
| `/warga/poin-rw` | Warga/RW (`E3`) | **Gambar 6.6** | Buku tabungan poin Bank Sampah (`D2`), pencatatan setoran terpilah, katalog penukaran poin, & kepatuhan "Rumah Memilah" RW |
| `/admin` | Admin (`E6`) | **Gambar 6.7** | Simulator timbangan LoRaWAN + mode *Offline Local Buffer ≥24 Jam* (*Zero Data Loss*), *Heartbeat* RAK7289V2, Master `D3`, & *Immutable Audit Log* |
| `/login` | Multi-Peran | Pendukung F10 | Pilihan peran RBAC *Least Privilege* & simulasi verifikasi OTP MFA 6-digit |

> **Mode Clean Screenshot (Bab 6):** Klik tombol **Clean Screenshot** di kanan atas bilah demo (atau tekan `Alt + S`) untuk menyembunyikan bilah navigasi demo saat mengambil *screenshot* laporan.

---

## Menjalankan Proyek

```bash
# Instalasi dependensi
npm install

# Menjalankan server pengembangan lokal
npm run dev

# Memeriksa tipe TypeScript & membangun bundle produksi
npm run build
```
