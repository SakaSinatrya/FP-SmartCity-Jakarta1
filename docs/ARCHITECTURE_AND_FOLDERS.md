# Panduan Struktur Direktori & Pemetaan Arsitektur Sistem

Dokumen ini menjelaskan bagaimana setiap folder di dalam repositori **SIPILAH Jakpus** dipetakan langsung terhadap **Arsitektur Empat Lapis**, **DFD Level 1 (Proses 1.0–5.0)**, serta **Pemisahan Tiga Basis Data (`D1`, `D2`, `D3`)** sesuai UU No. 27 Tahun 2022 (UU PDP).

---

## 1. Peta Direktori Lengkap

```text
FP-SmartCity-Jakarta1/
├── .github/workflows/
│   └── ci.yml                          # Otomasi CI GitHub Actions (Typecheck & Build)
├── docs/
│   ├── PRD_Web_Prototype_Smart_Waste_Jakarta_Pusat.md  # Dokumen spesifikasi utama (PRD)
│   └── ARCHITECTURE_AND_FOLDERS.md     # Dokumentasi pemetaan arsitektur ke kode sumber
├── public/
│   ├── favicon.svg                     # Ikon aplikasi SIPILAH Jakpus
│   └── manifest.webmanifest            # Manifest PWA untuk tampilan mobile Petugas & Warga
├── src/
│   ├── app/                            # Bootstrapper & konfigurasi routing multi-portal
│   │   ├── App.tsx                     # Kerangka root aplikasi (Demo Bar + Router + Toast)
│   │   └── router.tsx                  # Definisi seluruh rute portal (E2, E3, E4, E6, Auth)
│   ├── styles/
│   │   └── globals.css                 # Konfigurasi Tailwind CSS, tipografi, & utilitas global
│   ├── types/                          # Kontrak tipe data terpisah sesuai UU PDP
│   │   ├── common.ts                   # Enum & tipe umum lintas modul
│   │   ├── d1-operational.ts           # Skema D1: Data Operasional TPS (Anonim / Tanpa PII)
│   │   ├── d2-personal.ts              # Skema D2: Data Pribadi & Poin Warga [PRB]
│   │   ├── d3-master.ts                # Skema D3: Master TPS, Node IoT, RBAC & Audit Log
│   │   └── index.ts                    # Barrel export seluruh tipe
│   ├── constants/
│   │   └── wasteCategories.ts          # Warna 4 kategori, massa jenis (kg/m3), Pergub 77 & PP 81
│   ├── data/                           # Dataset simulasi realistis Jakarta Pusat (Seed Data)
│   │   ├── d1Seed.ts                   # Seed D1: 14 hari historis, status 3 TPS, rit, & alert
│   │   ├── d2Seed.ts                   # Seed D2: Profil warga RW 04 & riwayat setoran Bank Sampah
│   │   ├── d3Seed.ts                   # Seed D3: Master 3 TPS, armada RFID, RAK7289V2, & RBAC
│   │   └── index.ts                    # Fungsi pembuat state seed awal terpadu
│   ├── services/                       # Mesin logika Lapis Platform (DFD Proses 1.0 - 5.0)
│   │   ├── ingestEngine.ts             # Proses 1.0: Validasi rentang, anti-replay, konversi m3
│   │   ├── alertEngine.ts              # Proses 3.0: Evaluasi ambang kapasitas & selisih berat rit
│   │   └── format6Exporter.ts          # Proses 5.0: Generator CSV & JSON Format 6 Pergub 77/2020
│   ├── store/                          # Manajemen state reaktif & persistensi simulasi
│   │   ├── auditHelper.ts              # Pembuat catatan Immutable Audit Log (append-only)
│   │   └── useSmartWasteStore.ts       # Store utama Zustand (menghubungkan D1, D2, D3, & Buffer)
│   ├── components/                     # Komponen UI yang dapat digunakan kembali per domain
│   │   ├── common/                     # Komponen umum lintas portal (ToastOverlay)
│   │   ├── layout/                     # Layout utama (DashboardLayout, MobilePwaShell, DemoRoleBar)
│   │   ├── dashboard/                  # Widget & grafik khusus Dashboard Pimpinan (E4)
│   │   └── admin/                      # 4 sub-modul tab khusus Panel Admin & Simulator IoT (E6)
│   ├── pages/                          # Halaman penuh per aktor pengguna (DFD Entities)
│   │   ├── auth/                       # Login RBAC & verifikasi MFA OTP 6-digit (F10)
│   │   ├── dashboard/                  # E4 Pimpinan: OverviewPage (6.1) & ReportsPage (6.2)
│   │   ├── petugas/                    # E2 Petugas: HandoverPage (6.3) & SchedulePage (6.4)
│   │   ├── warga/                      # E3 Warga/RW: CitizenReportPage (6.5) & DepositPointsPage (6.6)
│   │   └── admin/                      # E6 Admin: AdminPanelPage (6.7)
│   └── main.tsx                        # Titik masuk utama React DOM
└── package.json
```

---

## 2. Aturan Ketergantungan Antar Folder

1. **`pages/`** merangkai komponen dari **`components/`** dan membaca/mengubah state melalui **`store/`**.
2. **`components/`** dibagi tegas berdasarkan konteksnya:
   - `common/` & `layout/` untuk kerangka antarmuka lintas portal.
   - `dashboard/` khusus visualisasi pimpinan (`E4`).
   - `admin/` khusus simulator perangkat keras IoT, pemantauan *heartbeat*, RBAC, dan *audit log* (`E6`).
3. **`services/`** berisi fungsi murni (*pure business logic*) tanpa ketergantungan pada komponen React, sehingga aturan validasi LoRaWAN dan ekspor Format 6 mudah diuji maupun dimigrasikan ke backend nyata.
4. **`types/`** dan **`data/`** memisahkan `d1`, `d2`, dan `d3` ke dalam berkas berbeda untuk menegaskan kepatuhan *Privacy by Design* sesuai UU PDP.
