# Product Requirements Document (PRD)
## Web Prototype: Sistem Pemantauan dan Pelacakan Sampah Terpilah Berbasis LoRaWAN pada TPS Kota Administrasi Jakarta Pusat

| Informasi Dokumen | Keterangan |
| :--- | :--- |
| **Nama Proyek** | Sistem Pemantauan dan Pelacakan Sampah Terpilah Berbasis LoRaWAN (Web Prototype) |
| **Versi Dokumen** | 1.0 |
| **Tanggal** | 3 Desember 2026 |
| **Status** | Siap Pengembangan (*Ready for Prototyping*) |
| **Wilayah Studi** | Kota Administrasi Jakarta Pusat (Fokus Pilot: Kec. Cempaka Putih & Kec. Kemayoran) |
| **Pilar Smart City** | Utama: **Smart Environment** \| Pendukung: *Smart Governance, Smart Society, Smart Living, Smart Economy* |
| **Tim Penyusun** | Kelompok 1 — Departemen Teknologi Informasi, FTEIC ITS<br>• Muhammad Rafi' Adly (5027241082)<br>• I Gede Bagus Saka Sinatrya (5027241088)<br>• Zaenal Mustofa (5027241018) |

---

## Daftar Isi
1. [Ringkasan Eksekutif & Konteks Masalah](#1-ringkasan-eksekutif--konteks-masalah)
2. [Tujuan & Ruang Lingkup Web Prototype](#2-tujuan--ruang-lingkup-web-prototype)
3. [Konsep Awal Arsitektur Sistem](#3-konsep-awal-arsitektur-sistem)
4. [Peran Pengguna, Persona & Matriks RBAC](#4-peran-pengguna-persona--matriks-rbac)
5. [Alur Sistem & Alur Pengguna (System & User Flows)](#5-alur-sistem--alur-pengguna-system--user-flows)
6. [Spesifikasi Fitur Rinci (F1–F10) & Pemetaan Layar Bab 6](#6-spesifikasi-fitur-rinci-f1f10--pemetaan-layar-bab-6)
7. [Model Data, Validasi Ingest & Kepatuhan Privasi (UU PDP)](#7-model-data-validasi-ingest--kepatuhan-privasi-uu-pdp)
8. [Spesifikasi Ekspor Laporan Format 6 (Pergub 77/2020)](#8-spesifikasi-ekspor-laporan-format-6-pergub-772020)
9. [Kebutuhan Non-Fungsional (NFR), Keamanan & Design System](#9-kebutuhan-non-fungsional-nfr-keamanan--design-system)
10. [Dataset Simulasi (Seed Data Realistis Jakarta Pusat)](#10-dataset-simulasi-seed-data-realistis-jakarta-pusat)
11. [Rekomendasi Tech Stack, Struktur Proyek & Roadmap Prototype](#11-rekomendasi-tech-stack-struktur-proyek--roadmap-prototype)

---

## 1. Ringkasan Eksekutif & Konteks Masalah

### 1.1 Latar Belakang
Kota Administrasi Jakarta Pusat memiliki populasi **1.038.396 jiwa** dengan tingkat kepadatan rata-rata **21.831 jiwa/km²** pada tahun 2025, bahkan mencapai **40.018 jiwa/km²** di Kecamatan Cempaka Putih dan **33.904 jiwa/km²** di Kecamatan Kemayoran (BPS Provinsi DKI Jakarta & BPS Kota Jakarta Pusat, 2026). Pada tahun yang sama, timbulan sampah harian Jakarta Pusat mencapai **858,09 ton/hari** (SIPSN KLH, 2025) yang bermuara ke TPST Bantargebang yang kian kritis (>7.300 ton/hari dari seluruh DKI Jakarta).

Berdasarkan analisis akar masalah (*Iceberg Model*, *Fishbone*, dan telaah regulasi UU No. 18/2008, PP No. 81/2012, Pergub DKI No. 77/2020, Pergub DKI No. 102/2021, serta Ingub DKI No. 5/2026), terdapat dua persoalan inti:
1. **Lemahnya Pengawasan Pemilahan dari Sumber:** Partisipasi "Rumah Memilah" di DKI Jakarta baru mencapai ±34,6% (dan ±59,0% di Kecamatan Cempaka Putih), dengan pencatatan masih manual dan minim umpan balik langsung bagi warga.
2. **Desain TPS Berorientasi Volume, Bukan Pemilahan:** Sampah yang sudah dipilah berisiko tercampur kembali saat diangkut, tidak tercatat berat/komposisinya per kategori, serta data antar wilayah belum terintegrasi untuk pelaporan berjenjang.

### 1.2 Solusi Terpilih
Berdasarkan evaluasi *Analytic Hierarchy Process* (AHP, CR = 1,6%) dan *Weighted Decision Matrix* (WDM), rancangan terpilih adalah **Alternatif A — LoRaWAN Mandiri** (skor **3,710**), yang menggabungkan stasiun timbang IoT di TPS (Load Cell C3 + HX711 + ESP32-S3 + LoRaWAN AS923), *gateway* RAK7289V2, *network server* ChirpStack, basis data PostgreSQL/TimescaleDB di server dalam negeri, serta lapisan aplikasi multi-peran (*Dashboard Web*, *PWA Petugas*, *PWA Warga/RW*, dan *Panel Admin*).

---

## 2. Tujuan & Ruang Lingkup Web Prototype

Dokumen ini memfokuskan pengembangan pada **Web Prototype Interaktif** yang merepresentasikan lapisan aplikasi dan simulasi lapisan platform/IoT tanpa memerlukan pengadaan perangkat keras fisik terlebih dahulu.

### 2.1 Tujuan Pembangunan Web Prototype
1. **Validasi Alur Operasional (*End-to-End Flow*):** Mendemonstrasikan alur data mulai dari penimbangan di TPS (disimulasikan), pencatatan rit dan verifikasi serah-terima oleh petugas, pelaporan serta setoran warga, hingga agregasi *dashboard* dan ekspor laporan Format 6.
2. **Aset Visual Proposal (Bab 6 *Screenshot Mockup*):** Menyediakan antarmuka siap pakai beresolusi tinggi untuk seluruh tangkapan layar pada Bab 6 proposal (*Gambar 6.1* hingga *Gambar 6.6*, serta opsional *Gambar 6.7* Panel Admin).
3. **Pengujian Usabilitas & Demonstrasi Tugas Akhir:** Memungkinkan simulasi langsung target usabilitas ($\le 3$ langkah pencatatan bagi petugas), mekanisme ketahanan *local buffer* 24 jam saat jaringan terputus, deteksi anomali/pencampuran kembali, serta pemisahan data pribadi sesuai UU No. 27 Tahun 2022 (UU PDP).

### 2.2 Batasan Prototype vs. Implementasi PoC Penuh

| Komponen / Aspek | Cakupan PoC Penuh (Proposal) | Implementasi pada Web Prototype |
| :--- | :--- | :--- |
| **Stasiun Timbang TPS (`E1`)** | Load cell C3 (200–500 kg), HX711, ESP32-S3, RFID/QR fisik, 4 tombol, selungkup IP65 | **Panel IoT Simulator** interaktif di web: kirim data berat, pilih kategori, scan RFID/QR dummy, toggle mode *Offline (Local Buffer 24 Jam)*, dan injeksi anomali berat |
| **Jaringan & LNS** | LoRaWAN AS923 (920–923 MHz), Gateway RAK7289V2/CV2, ChirpStack, MQTT Mosquitto | Disimulasikan melalui *event pipeline* (REST/state) lengkap dengan log paket, `frame_counter` anti-replay, dan indikator status *heartbeat* gateway/node |
| **Basis Data (`D1`, `D2`, `D3`)** | PostgreSQL/TimescaleDB di server Indonesia dengan pemisahan skema fisik/logis | Pemisahan skema/koleksi eksplisit pada *client state + localStorage* (atau Supabase/JSON store) yang memisahkan `D1` (Operasional Anonim), `D2` (Data Pribadi Warga `[PRB]`), dan `D3` (Master, Akun & Log) |
| **Dashboard Web (`E4`)** | Web desktop untuk Lurah, Sudin LH, dan DLH DKI Jakarta | **Dibangun penuh (interaktif):** KPI, grafik komposisi 4 kategori, tren harian, status 3 TPS, panel peringatan, dan generator ekspor file asli **CSV/JSON Format 6** |
| **PWA Petugas (`E2`)** | Aplikasi PWA responsif di tablet/ponsel petugas TPS & pengangkut | **Dibangun penuh (mobile/tablet view):** Alur $\le 3$ langkah pencatatan rit & serah-terima, deteksi selisih berat (pencampuran kembali), jadwal angkut, dan daftar peringatan |
| **PWA Warga/RW (`E3`)** | Aplikasi PWA ringan di ponsel warga & pengurus RW | **Dibangun penuh (mobile view):** Form laporan kejadian + tracking status, riwayat setoran terpilah, saldo poin Bank Sampah, dan ringkasan kepatuhan RW |
| **Panel Admin (`E6`)** | Panel teknis pengelolaan master data, RBAC, ambang batas, *audit log* | **Dibangun fungsional:** Manajemen 3 TPS & ambang batas, manajemen akun RBAC, monitor *heartbeat* perangkat, dan *immutable audit log* (tanpa hak ubah transaksi `D1`) |
| **Notifikasi Push/WA** | Integrasi Web Push API / WhatsApp Business API pihak ketiga | Simulasi *in-app toast notification*, pusat notifikasi, dan log pratinjau pesan WhatsApp/Push |
| **Integrasi Eksternal (`E5`)** | Ekspor file Format 6 ke BPS-RW, Pesapa Kawan, SIPSN | Tombol unduh nyata **`.csv`** dan **`.json`** sesuai struktur Format 6 Pergub 77/2020 |

---

## 3. Konsep Awal Arsitektur Sistem

### 3.1 Referensi Arsitektur Empat Lapis (Sesuai Proposal Bab 5.1 & 5.3)
Prototype web ini tetap mengikuti batas sistem dan tanggung jawab komponen dari arsitektur empat lapis agar tidak terjadi kesenjangan antara desain dokumen dan implementasi demo:

```mermaid
flowchart TB
    subgraph L1 ["Lapis 1: Perangkat / Edge TPS (Disimulasikan di Web)"]
        S1["Stasiun Timbang TPS (3 Unit)<br/>Load Cell C3 + HX711 + ESP32-S3<br/>RFID/QR + 4 Tombol Kategori + Local Buffer ≥24 Jam"]
    end

    subgraph L2 ["Lapis 2: Jaringan / Connectivity (Disimulasikan)"]
        G1["LoRaWAN AS923 (920–923 MHz)<br/>Gateway RAK7289V2 (IP67) + Cadangan LTE Cat 4"]
    end

    subgraph L3 ["Lapis 3: Platform & Data Store (Mock API / Backend Ringan)"]
        LNS["ChirpStack LNS + MQTT Broker (Mosquitto)"]
        ING["Layanan Ingest (Proses 1.0)<br/>Validasi Rentang, Anti-Replay, Konversi kg → m³"]
        API["Backend API & Mesin Aturan (Proses 2.0–5.0)<br/>RBAC, Alert Engine, Agregasi, Ekspor Format 6"]
        D1[("D1: Data Operasional TPS<br/>[INT / Anonim]")]
        D2[("D2: Data Warga & Setoran<br/>[PRB / Terpisah UU PDP]")]
        D3[("D3: Master Data, Akun & Audit Log<br/>[INT / Immutable Log]")]
    end

    subgraph L4 ["Lapis 4: Aplikasi Web Prototype (Dibangun Penuh)"]
        A1["Dashboard Web (E4)<br/>Lurah, Sudin LH, DLH DKI"]
        A2["PWA Petugas (E2)<br/>Rit, Serah-Terima, Peringatan"]
        A3["PWA Warga & RW (E3)<br/>Laporan, Setoran, Poin, Kepatuhan"]
        A4["Panel Admin (E6)<br/>Master Data, RBAC, Heartbeat, Log"]
        E5["Ekspor Berkas Format 6<br/>(CSV / JSON ke BPS-RW, Pesapa Kawan, SIPSN)"]
    end

    S1 --> G1 --> LNS --> ING
    ING --> D1
    API <--> D1
    API <--> D2
    API <--> D3
    API <--> A1
    API <--> A2
    API <--> A3
    API <--> A4
    A1 --> E5
```

### 3.2 Arsitektur Teknis Web Prototype
Untuk mempercepat pengembangan namun tetap terasa seperti aplikasi nyata saat presentasi:
* **Single-Codebase Multi-Portal Architecture:** Satu aplikasi web berbasis **Single Page Application (SPA)** atau **App Router** yang memiliki *route* terpisah per peran:
  * `/dashboard` — *Dashboard Web* (Desktop layout) untuk Lurah, Sudin LH, DLH.
  * `/petugas` — *PWA Petugas* (Mobile/Tablet frame atau responsif penuh).
  * `/warga` — *PWA Warga & RW* (Mobile frame atau responsif penuh).
  * `/admin` — *Panel Administrasi Sistem* & *IoT Telemetry Simulator*.
* **Demo Bar / Role Switcher (Opsional untuk Presentasi):** Sebuah bilah kendali ringkas di bagian atas/sudut (dapat disembunyikan dengan tombol *Clean Screenshot Mode* saat mengambil tangkapan layar untuk Bab 6 proposal) agar penguji bisa berpindah peran dengan 1 klik tanpa login berulang, sambil tetap menyediakan halaman Login & simulasi MFA untuk membuktikan fitur keamanan.
* **Reactive State & Persistence:** Seluruh aksi di satu portal (misalnya: mengirim penimbangan dari Simulator IoT, atau warga mengirim laporan tumpukan) **langsung memperbarui** grafik *Dashboard Web*, daftar peringatan *PWA Petugas*, dan *Audit Log* di *Panel Admin* secara *real-time* (disimpan di `localStorage` dengan tombol *Reset Seed Data* atau terhubung ke database Supabase opsional).

---

## 4. Peran Pengguna, Persona & Matriks RBAC

### 4.1 Daftar Aktor / Pengguna Aplikasi (Sesuai Bab 7 & DFD Level 1)

| Kode DFD | Peran Pengguna | Antarmuka & Form Factor | Tujuan Utama di Aplikasi |
| :--- | :--- | :--- | :--- |
| **`E4`** | **Lurah, Sudin LH & DLH DKI Jakarta** | *Dashboard Web* (Desktop) | Memantau volume, komposisi 4 kategori, tren harian per TPS/RW/Kelurahan, merespons peringatan TPS penuh/telat angkut, dan mengunduh laporan Format 6 (CSV/JSON). |
| **`E2`** | **Petugas TPS & Petugas Pengangkut** | *PWA Petugas* (Tablet / Mobile, kontras tinggi) | Mencatat rit dan serah-terima sampah per kategori ($\le 3$ langkah), memverifikasi kecocokan berat (deteksi pencampuran kembali), dan melihat jadwal/peringatan angkut. |
| **`E3`** | **Warga & Pengurus RW** | *PWA Warga/RW* (Mobile ringan) | Melaporkan tumpukan/pembuangan liar/keterlambatan beserta melacak statusnya, mencatat setoran terpilah, memantau poin Bank Sampah, dan melihat kepatuhan pemilahan RW. |
| **`E6`** | **Administrator Sistem** | *Panel Administrasi* (Desktop) | Mengelola *master data* (TPS, armada, faktor massa jenis), akun & peran RBAC, ambang kapasitas, memantau *heartbeat* perangkat, dan mengaudit *log* aktivitas. |

### 4.2 Matriks Hak Akses Berbasis Peran (RBAC — *Least Privilege*)

| Modul / Sumber Data | Pimpinan (`E4`) | Petugas (`E2`) | Warga/RW (`E3`) | Admin (`E6`) | Catatan Keamanan (UU PDP & Risiko 3.1) |
| :--- | :---: | :---: | :---: | :---: | :--- |
| **`D1` — Data Penimbangan & Agregat TPS** | Read (Agregat) | Read / Create Rit | Read (Ringkasan RW) | Read Only (No Edit) | **Segregation of Duties:** Admin tidak boleh mengubah/menghapus catatan transaksi `D1` |
| **`D1` — Laporan Kejadian Anonim** | Read / Update Status | Read / Update Status | Create / Read Status | Read Only | Laporan warga masuk `D1` **tanpa identitas pribadi** |
| **`D2` — Data Pribadi & Poin Warga `[PRB]`** | **No Access** | **No Access** | Read / Create (Milik Sendiri) | **No Access** | Pemisahan ketat `D2` vs `D1`; data pribadi tidak tampil di Dashboard DLH |
| **`D3` — Master Data, Ambang & Akun** | Read | Read | No Access | Create / Update | Perubahan konfigurasi & akun wajib MFA dan tercatat di *Audit Log* |
| **`D3` — Immutable Audit Log** | Read | No Access | No Access | Read Only | *Append-only*; tidak ada peran yang bisa menghapus *audit log* |
| **Ekspor Format 6 (CSV/JSON)** | Export (Agregat) | No Access | No Access | No Access | Menerapkan ambang minimum rumah tangga per RW (anonimisasi) |

---

## 5. Alur Sistem & Alur Pengguna (System & User Flows)

### 5.1 Alur End-to-End Penimbangan, Validasi & Peringatan (Proses `1.0` & `3.0`)
1. **Input TPS (`E1`):** Gerobak/truk tiba di TPS → petugas memindai RFID/QR armada → menimbang muatan di *load cell* → menekan 1 dari 4 tombol kategori (**Organik, Anorganik, B3, Residu**).
2. **Cek Koneksi LoRaWAN (Simulasi Offline Buffer):**
   * Jika **Online:** Paket terenkripsi (`device_id`, `frame_counter`, `weight_kg`, `category`, `vehicle_id`, `timestamp`) dikirim ke Gateway → ChirpStack → MQTT → Layanan *Ingest* (`1.0`).
   * Jika **Offline:** Data masuk ke antrean **Local Buffer ESP32-S3 (kapasitas ≥24 jam)**. Saat jaringan kembali *online*, tombol/proses sinkronisasi mengirim seluruh antrean secara berurutan tanpa kehilangan rekaman.
3. **Validasi Ingest (`1.0`):** Sistem memeriksa:
   * ID perangkat terdaftar pada `D3`.
   * Anti-replay (`frame_counter` > nilai sebelumnya) dan anti-duplikat.
   * Rentang berat wajar (`0.5 kg – 500 kg`) dan deteksi lonjakan tidak wajar (*spike*).
   * Jika **Tidak Valid:** Catat anomali ke *Audit Log* (`D3`) dan beri penanda galat.
   * Jika **Valid:** Konversi berat ($	ext{kg}$) ke volume ($	ext{m}^3$) berdasarkan faktor massa jenis kategori, lalu simpan ke `D1`.
4. **Evaluasi Ambang & Peringatan (`3.0`):**
   * Sistem membandingkan akumulasi kapasitas TPS terhadap ambang batas di `D3` (default: **≥80% = Waspada**, **≥95% = Penuh/Kritis**) serta mengecek jadwal angkut (jika terlambat > batas toleransi).
   * Jika terlampaui → terbitkan peringatan otomatis (*Push/WA* simulasi) ke **PWA Petugas (`F12b`)** dan **Dashboard Pimpinan (`F12a`)**.

### 5.2 Alur Pencatatan Rit & Verifikasi Serah-Terima Petugas (Proses `2.0` — Target $\le 3$ Langkah)
Untuk menjaga kepatuhan target usabilitas dan mencegah beban administrasi lapangan:
1. **Langkah 1 — Pilih/Pindai Armada & TPS:** Petugas membuka *PWA Petugas*, memilih atau memindai QR/RFID armada truk/gerobak (mis. `TRK-JP-01`). Sistem otomatis menampilkan riwayat timbangan masuk per kategori dari `D1` yang belum diangkut.
2. **Langkah 2 — Konfirmasi Kategori & Berat Muat:** Petugas memverifikasi kategori yang diangkut (Organik, Anorganik, B3, Residu) dan memasukkan/mengonfirmasi berat serah-terima.
3. **Langkah 3 — Simpan & Verifikasi Otomatis:** Petugas menekan **Konfirmasi Serah-Terima**.
   * **Deteksi Pencampuran Kembali:** Jika sistem mendeteksi kategori terpilah digabung menjadi "Residu" atau terdapat selisih berat di luar toleransi (mis. >±5% dari total timbangan masuk TPS), sistem memunculkan tanda peringatan **Indikasi Pencampuran / Selisih Berat** dan mencatatnya ke `D1` serta *Dashboard* Lurah/Sudin LH.

### 5.3 Alur Pelaporan Kejadian & Setoran Warga/RW (Proses `4.0`)
* **Alur A — Pelaporan Kejadian:** Warga memilih jenis laporan (*Tumpukan Sampah*, *Pembuangan Liar*, *Keterlambatan Angkut*), memilih titik TPS/lokasi RW, menambahkan deskripsi/foto simulasi, dan mengirim. Sistem menyimpan metadata pelapor terpisah di `D2` untuk umpan balik status (`F18`), sementara tiket laporan masuk ke `D1` secara **anonim tanpa data pribadi** (`F17`) agar bisa ditindaklanjuti Petugas dan Pimpinan.
* **Alur B — Setoran Sampah Terpilah & Poin:** Warga/Pengurus RW mencatat setoran sampah terpilah (kategori + berat kg) ke Bank Sampah setempat → sistem menghitung poin insentif otomatis → memperbarui saldo poin di `D2` dan memperbarui statistik agregat kepatuhan "Rumah Memilah" RW secara anonim.

---

## 6. Spesifikasi Fitur Rinci (F1–F10) & Pemetaan Layar Bab 6

### 6.1 Matriks Keterlacakan Kebutuhan Fungsional Proposal

| Kode | Kebutuhan Fungsional (Proposal Bab 5.1) | Prioritas | Modul Web Prototype |
| :--- | :--- | :---: | :--- |
| **F1** | Pencatatan berat (kg) dan konversi volume ($	ext{m}^3$) | Wajib | IoT Simulator, Ingest Engine, Dashboard Web |
| **F2** | Pemilahan per 4 kategori (Organik, Anorganik, B3, Residu) + pemetaan Pergub 77/2020 & PP 81/2012 | Wajib | IoT Simulator, PWA Petugas, Dashboard Web |
| **FR 3** | Pelacakan alur sampah (waktu, lokasi TPS, identitas gerobak/truk RFID/QR) | Wajib | IoT Simulator, PWA Petugas, Tabel Log TPS |
| **F4** | Verifikasi serah-terima per kategori & deteksi pencampuran kembali | Pendukung | PWA Petugas (`6.3`), Dashboard Alert (`6.1`) |
| **F5** | Dashboard volume, komposisi, dan tren per TPS, RW, dan kelurahan | Wajib | Dashboard Web (`6.1`, `6.2`) |
| **F6** | Peringatan TPS melewati ambang kapasitas atau terlambat diangkut | Pendukung | Alert Engine, Dashboard (`6.1`), PWA Petugas (`6.4`) |
| **F7** | Saluran pelaporan warga beserta status penanganannya | Pendukung | PWA Warga/RW (`6.5`), Dashboard & PWA Petugas |
| **F8** | Pencatatan setoran sampah terpilah & poin insentif Bank Sampah | Pendukung | PWA Warga/RW (`6.6`) |
| **F9** | Pelaporan & ringkasan kepatuhan pemilahan tingkat RW | Pendukung | PWA Warga/RW (`6.6`), Dashboard Web (`6.2`) |
| **F10** | Akses berbasis peran (RBAC *least privilege*, MFA admin, *audit log*) | Wajib | Login/Role Switcher, Panel Admin (`6.7`) |

---

### 6.2 Rincian Fitur & Komponen UI per Layar

#### Modul A: *Dashboard Web* (`E4` — Lurah, Sudin LH, DLH DKI Jakarta)

##### Layar 6.1 — Halaman Utama Pemantauan Volume, Komposisi, dan Peringatan TPS (*Gambar 6.1*)
* **Header & Filter Global:**
  * Pemilih rentang waktu (*Hari Ini, 7 Hari Terakhir, 30 Hari Terakhir*), filter Kecamatan (*Semua, Cempaka Putih, Kemayoran*), dan filter TPS (*3 TPS Uji Coba*).
  * Indikator **Kesegaran Data** (contoh: *"Diperbarui 2 menit lalu • Target ≤15 menit"* — lencana hijau) dan status **Ketersediaan Layanan** (*"Uptime 99,4% • Target ≥99%"*).
* **4 Kartu KPI Utama (*Summary Cards*):**
  1. **Total Timbulan Hari Ini:** Nilai dalam **kg / ton** dan hasil konversi **$	ext{m}^3$** (plus persentase perubahan dibanding kemarin).
  2. **Proporsi Sampah Terpilah:** Persentase `(Organik + Anorganik + B3) / Total` vs target pengurangan residu ke TPST Bantargebang.
  3. **Status Kapasitas 3 TPS:** Ringkasan berapa TPS berstatus *Normal*, *Waspada (≥80%)*, dan *Kritis (≥95%)*.
  4. **Peringatan Aktif & Laporan Warga:** Jumlah alert aktif (penuh, telat angkut, indikasi pencampuran kembali) dan laporan warga belum ditangani.
* **Visualisasi Grafik Utama:**
  * **Grafik Batang Bertumpuk / Garis (*Trend Chart*):** Tren volume harian (7–30 hari) per kategori sampah (Organik, Anorganik, B3, Residu).
  * **Grafik Donat / *Pie Chart*:** Komposisi 4 kategori sampah (menampilkan kg, $	ext{m}^3$, dan %) dengan *tooltip* pemetaan ke 4 jenis Pergub 77/2020 & 5 jenis PP 81/2012.
* **Kartu Status Real-Time 3 TPS Uji Coba:**
  * Progress bar kapasitas per TPS (mis. *TPS Cempaka Putih Barat 01 — 88% [Waspada]*), berat terkini, waktu penimbangan terakhir, dan status *heartbeat* sensor (`Online` / `Buffering`).
* **Panel Peringatan Dini (*Live Alerts Feed*):**
  * Daftar kronologis peringatan: *TPS Mendekati Ambang Kapasitas*, *Rit Pengangkutan Terlambat*, dan *Deteksi Selisih/Pencampuran Serah-Terima*, lengkap dengan tombol **Tandai Ditindaklanjuti**.

##### Layar 6.2 — Halaman Rekapitulasi Wilayah & Ekspor Laporan Format 6 (*Gambar 6.2*)
* **Tabel Rekapitulasi Berjenjang:** Agregasi data per **TPS**, **RW**, dan **Kelurahan** (kolom: Wilayah, Total Berat kg, Volume $	ext{m}^3$, Organik, Anorganik, B3, Residu, % Terpilah, Status Kepatuhan RW).
* **Panel Pratinjau & Ekspor Format 6 (Pergub DKI No. 77/2020):**
  * Pemilihan periode laporan (Harian/Mingguan/Bulanan) dan sistem tujuan (*BPS-RW*, *Pesapa Kawan*, *SIPSN*).
  * Lencana Kepatuhan Privasi: *"Data agregat anonim — memenuhi ambang minimum rumah tangga per RW (UU PDP)"*.
  * Tombol aksi nyata: **Unduh CSV (Format 6)** dan **Unduh JSON (Format 6)** yang men-generate file unduhan secara langsung.
* **Tab Pemantauan Laporan Warga (Anonim):** Daftar laporan kejadian dari warga (`D1`, tanpa nama/NIK pelapor) untuk dipantau dan diubah statusnya (*Diterima → Diproses → Selesai*).

---

#### Modul B: *PWA Petugas TPS & Pengangkut* (`E2`)

##### Layar 6.3 — Pemindaian RFID/QR, Pencatatan Rit & Verifikasi Serah-Terima (*Gambar 6.3*)
* **Desain Khusus Lapangan:** Tata letak *mobile/tablet-first*, ukuran tombol besar ($\ge 48	ext{px}$), kontras warna tinggi agar terbaca di bawah sinar matahari.
* **Stepper Ringkas ($\le 3$ Langkah):**
  * **Langkah 1 — Identitas TPS & Armada:** Pilih TPS aktif + tombol **Pindai RFID/QR Armada** (simulasi pemindaian kamera/NFC atau pilih cepat dari daftar gerobak/truk terdaftar seperti `GRB-CPB-04` / `TRK-CP-02`).
  * **Langkah 2 — Pilih Kategori & Cek Berat:** 4 tombol besar berkode warna (**Organik**, **Anorganik**, **B3**, **Residu**) menampilkan berat terukur dari stasiun timbang (`D1`) yang siap diserahterimakan, beserta kolom konfirmasi berat angkut.
  * **Langkah 3 — Verifikasi & Kirim Serah-Terima:**
    * Indikator otomatis **Cocok (Hijau)** jika berat dan kategori sesuai catatan stasiun timbang.
    * Peringatan instan **Anomali / Potensi Pencampuran Kembali (Merah)** jika kategori terpilah digabung ke Residu atau selisih berat >5%, mewajibkan petugas memilih alasan singkat sebelum menyimpan.
* **Riwayat Rit Hari Ini:** Daftar ringkas transaksi rit yang telah dicatat oleh petugas pada shift berjalan.

##### Layar 6.4 — Jadwal Pengangkutan & Notifikasi Peringatan TPS (*Gambar 6.4*)
* **Daftar Jadwal Angkut Harian:** Kartu jadwal per TPS lengkap dengan jam target angkut, armada penanggung jawab, estimasi muatan (kg & $	ext{m}^3$), dan lencana status (*Terjadwal*, *Sedang Diangkut*, *Selesai*, *Terlambat*).
* **Pusat Peringatan Petugas (`F12b`):** Daftar notifikasi prioritas (TPS penuh $\ge 80\%$, jadwal lewat batas waktu, atau tiket tumpukan dari warga) dengan tombol aksi cepat **Mulai Pengangkutan** dan **Konfirmasi Tindak Lanjut**.
* **Pratinjau Log Push/WhatsApp:** Menampilkan simulasi pesan peringatan yang dikirim ke WhatsApp petugas.

---

#### Modul C: *PWA Warga & Pengurus RW* (`E3`)

##### Layar 6.5 — Pelaporan Kejadian Lapangan & Status Penanganan (*Gambar 6.5*)
* **Form Pelaporan Cepat:**
  * Pilihan jenis laporan: *Tumpukan Sampah di TPS*, *Pembuangan Sampah Liar*, atau *Keterlambatan Pengangkutan*.
  * Pilihan lokasi (RW/Kelurahan/TPS terdekat), deskripsi singkat, dan unggah foto (simulasi/preview gambar lokal).
  * Keterangan privasi transparan: *"Identitas Anda hanya digunakan untuk pembaruan status dan disimpan terpisah dari laporan operasional (UU PDP)."*
* **Daftar "Laporan Saya" & Pelacakan Status:**
  * Setiap tiket menampilkan kode laporan (mis. `LPR-2026-041`), waktu kirim, kategori masalah, dan *progress stepper* status: **Terkirim → Diverifikasi → Dalam Penanganan → Selesai** (`F18`).

##### Layar 6.6 — Setoran Sampah Terpilah, Poin Insentif & Kepatuhan RW (*Gambar 6.6*)
* **Kartu Saldo Poin Bank Sampah:** Menampilkan total poin warga saat ini, total berat sampah terpilah yang pernah disetor (kg), serta daftar katalog penukaran poin (simulasi insentif Bank Sampah).
* **Form / Riwayat Setoran Terpilah:** Pencatatan setoran baru (kategori Organik/Anorganik/B3, berat kg, estimasi poin yang diperoleh) serta riwayat transaksi setoran pribadi (`D2`).
* **Ringkasan Kepatuhan Pemilahan RW (Khusus Pengurus RW / Ringkasan Warga):**
  * Menampilkan persentase "Rumah Memilah" di RW setempat (contoh: *RW 04 Cempaka Putih Barat — 62% Rumah Memilah*), tren kepatuhan bulanan, dan status kategori pemilahan terbaik di RW tersebut.

---

#### Modul D: *Panel Administrasi Sistem & IoT Simulator* (`E6` — Opsional *Gambar 6.7*)

##### Layar 6.7 — Administrasi Sistem, Heartbeat & Simulator IoT LoRaWAN
* **Tab 1 — IoT Stasiun Timbang & LoRaWAN Simulator (Untuk Demo):**
  * Memilih 1 dari 3 TPS uji coba, ID gerobak/truk, kategori (4 tombol), berat (slider/input `0–600 kg` untuk menguji validasi batas `500 kg`), dan *toggle* **Simulasi Putus Jaringan (Offline Mode)**.
  * Menampilkan kotak antrean **Local Buffer ESP32-S3** saat *offline*, beserta tombol **Pulihkan Jaringan & Sinkronisasi Buffer** untuk membuktikan tidak ada kehilangan rekaman (*zero data loss*).
  * Menampilkan hasil proses validasi *Ingest* (`1.0`): `frame_counter`, hasil konversi $	ext{kg} 	o 	ext{m}^3$, dan status `ACCEPTED` / `REJECTED (ANOMALY)`.
* **Tab 2 — Status *Heartbeat* Perangkat & Gateway:**
  * Daftar kesehatan 3 Node ESP32-S3 (`RSSI`, `SNR`, level baterai/panel surya, status segel *tamper*, *last heartbeat*) serta status **Gateway Utama RAK7289V2 (Ethernet/PoE)** dan **Failover LTE Cat 4**.
* **Tab 3 — Master Data, Ambang Batas & RBAC (`D3`):**
  * Pengaturan ambang kapasitas TPS (mis. Waspada 80%, Kritis 95%), batas toleransi keterlambatan angkut (menit), faktor massa jenis ($	ext{kg/m}^3$) per kategori, serta manajemen akun & peran (dengan indikasi *Admin tidak memiliki akses edit transaksi operasional D1*).
* **Tab 4 — *Immutable Audit Log* (`D3`):**
  * Tabel kronologis *read-only* berisi seluruh aktivitas sistem: login, perubahan konfigurasi, anomali ingest, ekspor Format 6, dan perubahan status laporan.

---

## 7. Model Data, Validasi Ingest & Kepatuhan Privasi (UU PDP)

### 7.1 Pemisahan Tiga Penyimpanan Data (Sesuai DFD Level 1 & Risiko 3.1)

#### A. `D1` — Data Operasional TPS (`[INT]` / Bebas Data Pribadi)
```json
// 1. tps_weighing_logs (Hasil Proses 1.0)
{
  "id": "WGH-20261203-001",
  "tps_id": "TPS-CPB-01",
  "device_id": "NODE-ESP32-01",
  "frame_counter": 1042,
  "vehicle_rfid": "GRB-CPB-04",
  "category": "organik", // organik | anorganik | b3 | residu
  "weight_kg": 145.5,
  "volume_m3": 0.416,    // weight_kg / density_factor (350 kg/m3)
  "timestamp_device": "2026-12-03T08:12:00+07:00",
  "timestamp_ingested": "2026-12-03T08:12:04+07:00",
  "was_buffered": false,
  "validation_status": "valid" // valid | rejected_range | rejected_replay
}

// 2. rit_handovers (Hasil Proses 2.0)
{
  "id": "RIT-20261203-01",
  "tps_id": "TPS-CPB-01",
  "truck_rfid": "TRK-JP-02",
  "officer_role_id": "PTG-01",
  "category": "organik",
  "expected_weight_kg": 420.0,
  "handover_weight_kg": 415.0,
  "variance_pct": -1.19,
  "mixing_suspected": false,
  "status": "verified", // verified | mismatch_flagged
  "timestamp": "2026-12-03T09:30:00+07:00"
}

// 3. citizen_reports_anonymized (Masuk D1 dari Proses 4.0 TANPA data pribadi)
{
  "report_id": "LPR-2026-041",
  "tps_id": "TPS-KMY-01",
  "rw_code": "RW-06-KEMAYORAN",
  "issue_type": "tumpukan_sampah", // tumpukan_sampah | buang_liar | telat_angkut
  "description": "Sampah meluber di sisi utara TPS sejak pagi.",
  "status": "diproses", // terkirim | diverifikasi | diproses | selesai
  "created_at": "2026-12-03T07:45:00+07:00"
}
```

#### B. `D2` — Data Pribadi Warga & Setoran (`[PRB]` / Terpisah — Kepatuhan UU No. 27/2022)
```json
// 1. citizen_profiles (Hanya diakses oleh warga bersangkutan)
{
  "citizen_uid": "USR-WRG-088",
  "display_name": "Budi Santoso",
  "rw_code": "RW-04-CPB",
  "phone_masked": "+62812****890",
  "consent_uu_pdp": true,
  "retention_expiry": "2027-12-03"
}

// 2. waste_deposits & points (Setoran Bank Sampah)
{
  "deposit_id": "DEP-2026-112",
  "citizen_uid": "USR-WRG-088",
  "category": "anorganik",
  "weight_kg": 4.2,
  "points_earned": 420,
  "bank_sampah_unit": "BSU Cempaka Bersih RW 04",
  "timestamp": "2026-12-02T16:10:00+07:00"
}
```

#### C. `D3` — Master Data, Akun & Immutable Audit Log
```json
// 1. master_tps
{
  "tps_id": "TPS-CPB-01",
  "name": "TPS Cempaka Putih Barat 01",
  "kelurahan": "Cempaka Putih Barat",
  "kecamatan": "Cempaka Putih",
  "rw_coverage": ["RW 03", "RW 04", "RW 05"],
  "max_capacity_kg": 3500,
  "warning_threshold_pct": 80,
  "critical_threshold_pct": 95,
  "pickup_sla_minutes": 180,
  "device_id": "NODE-ESP32-01",
  "gateway_id": "GW-RAK7289-JP01"
}

// 2. audit_logs (Append-only)
{
  "log_id": "AUD-9001",
  "actor_id": "ADM-01",
  "actor_role": "admin",
  "action": "UPDATE_THRESHOLD",
  "target": "TPS-CPB-01",
  "detail": "Ambang waspada diubah 75% -> 80%",
  "timestamp": "2026-12-03T08:00:00+07:00"
}
```

### 7.2 Aturan Validasi Ingest & Konversi Massa Jenis (Proses `1.0`)
* **Rentang Berat Wajar:** $0{,}5	ext{ kg} \le 	ext{berat} \le 500	ext{ kg}$ (sesuai kapasitas *load cell* C3 200–500 kg). Input di luar rentang atau lonjakan ekstrem ditolak dan dicatat sebagai anomali.
* **Anti-Replay:** Setiap paket LoRaWAN membawa `frame_counter` menaik; paket dengan `frame_counter` $\le$ terakhir ditolak.
* **Faktor Massa Jenis Estimasi Awal (Dikalibrasi Ulang di TPS Uji Coba):**
  * **Organik:** `350 kg/m³`
  * **Anorganik:** `150 kg/m³`
  * **B3:** `400 kg/m³`
  * **Residu:** `250 kg/m³`
  * **Rumus:** $	ext{Volume (m}^3) = rac{	ext{Berat (kg)}}{	ext{Massa Jenis Kategori (kg/m}^3)}$
* **Pemetaan Kategori Regulasi:**

| Kategori Tombol TPS | Pemetaan Pergub DKI No. 77/2020 (4 Jenis) | Pemetaan PP No. 81/2012 (5 Jenis) |
| :--- | :--- | :--- |
| **Organik** | Sampah Mudah Terurai | Sampah yang Mudah Terurai oleh Proses Alam |
| **Anorganik** | Sampah Daur Ulang | Sampah yang Dapat Diguna Ulang & Didaur Ulang (2 kategori) |
| **B3** | Sampah B3 Rumah Tangga | Sampah Mengandung B3 & Limbah B3 |
| **Residu** | Sampah Residu | Sampah Lainnya (Residu) |

---

## 8. Spesifikasi Ekspor Laporan Format 6 (Pergub 77/2020)

Fitur ekspor pada *Dashboard Web* (`Layar 6.2`) wajib menghasilkan berkas **CSV** dan **JSON** siap pakai untuk pelaporan berjenjang ke BPS-RW, Pesapa Kawan, dan SIPSN:

### 8.1 Aturan Privasi Ekspor
* Ekspor **hanya** mengambil data agregat dari `D1` (tanpa kolom nama warga, alamat rumah, atau nomor telepon dari `D2`).
* Menerapkan **Ambang Minimum Rumah Tangga per RW** (misal minimal 10 rumah tangga aktif per RW) sebelum menampilkan rincian partisipasi agar mencegah identifikasi tidak langsung.

### 8.2 Struktur Kolom CSV Format 6
```csv
periode,kecamatan,kelurahan,rw,tps_id,jumlah_rumah_memilah,total_rumah_rw,persen_kepatuhan_rw,organik_kg,anorganik_kg,b3_kg,residu_kg,total_berat_kg,total_volume_m3,persen_terpilah,jumlah_rit_terverifikasi
2026-12-03,Cempaka Putih,Cempaka Putih Barat,RW 04,TPS-CPB-01,248,400,62.0,612.5,385.0,18.5,410.0,1426.0,6.01,71.25,4
```

---

## 9. Kebutuhan Non-Fungsional (NFR), Keamanan & Design System

### 9.1 Metrik Target Rancangan (Ditampilkan sebagai Indikator di Prototype)
* **Akurasi Penimbangan:** Target galat maksimal **$\pm 2\%$** (diverifikasi saat uji bangku $\ge 30$ penimbangan dan kalibrasi bulanan dengan beban referensi kelas M1).
* **Ketersediaan Layanan:** Minimal **99% per bulan** (ditampilkan pada widget *System Health* Dashboard).
* **Kesegaran Data (*Data Freshness*):** Maksimal **15 menit** dari penimbangan hingga tampil di *Dashboard Web*.
* **Ketahanan Jaringan (*Offline Resilience*):** *Local buffer* minimal **24 jam** di node ESP32-S3 dan *microSD* pada *gateway* RAK7289V2.
* **Usabilitas Lapangan:** Pencatatan rit dan serah-terima oleh petugas selesai dalam **$\le 3$ langkah** dengan antarmuka sederhana.

### 9.2 Prinsip Keamanan & Privasi (NIST CSF & UU PDP)
* **Autentikasi & Otorisasi:** RBAC *least privilege*; simulasi **MFA (OTP 6-digit)** untuk akun Pimpinan (`E4`) dan Admin (`E6`).
* **Keamanan Transmisi & Penyimpanan:** Enkripsi TLS $\ge 1.2$ (HTTPS), enkripsi data *at-rest*, *rate limiting* API, serta *immutable audit log*.
* **Kedaulatan Data:** Penanda visual/informasi bahwa server *hosting* berada di wilayah Indonesia (*region Jakarta*).

### 9.3 Panduan Desain Visual (*Design System*)
Agar seluruh tangkapan layar *mockup* di Bab 6 terlihat profesional, seragam, dan modern:
* **Tema Utama:** *Clean Civic Eco-Tech* (latar belakang putih/abu-abu sangat terang `#F8FAFC`, kartu bersih dengan *border* halus `#E2E8F0`, aksen utama Biru-Teal Pemerintahan/Smart City `#0F766E` / `#1E3A8A`).
* **Kode Warna Konsisten 4 Kategori Sampah (Wajib seragam di seluruh grafik & tombol):**
  * **Organik:** Hijau Emerald (`#10B981`)
  * **Anorganik:** Biru Langit (`#2563EB`)
  * **B3:** Merah/Oranye Peringatan (`#DC2626`)
  * **Residu:** Abu-abu Slate (`#64748B`)
* **Kode Warna Status Kapasitas & Peringatan:**
  * *Normal (<80%):* Hijau (`#16A34A`)
  * *Waspada (80–94%):* Kuning/Amber (`#D97706`)
  * *Kritis / Penuh (≥95%) / Anomali:* Merah (`#DC2626`)
* **Tipografi:** Sans-serif modern dengan keterbacaan angka tinggi (`Inter` atau `Plus Jakarta Sans`, aktifkan `tabular-nums` pada angka berat/persentase).

---

## 10. Dataset Simulasi (Seed Data Realistis Jakarta Pusat)

Prototype wajib dilengkapi *seed data* realistis agar langsung terlihat hidup saat dibuka dan selaras dengan Bab 4.2.1 proposal:

### 10.1 Tiga TPS Uji Coba (Kawasan Padat Jakarta Pusat)
| ID TPS | Nama TPS | Kelurahan / Kecamatan | Kapasitas Maks | Status Awal Demo | Node & Gateway |
| :--- | :--- | :--- | :---: | :--- | :--- |
| **`TPS-CPB-01`** | TPS Cempaka Putih Barat 01 | Cempaka Putih Barat / Cempaka Putih | 3.500 kg | **88% (Waspada)** — memicu alert kapasitas | `NODE-ESP32-01` → `GW-RAK-JP01` |
| **`TPS-CPT-02`** | TPS Cempaka Putih Timur 02 | Cempaka Putih Timur / Cempaka Putih | 3.000 kg | **54% (Normal)** — rit pagi terverifikasi | `NODE-ESP32-02` → `GW-RAK-JP01` |
| **`TPS-KMY-01`** | TPS Kemayoran Serdang 01 | Serdang / Kemayoran | 4.000 kg | **96% (Kritis / Telat Angkut)** — memicu alert merah | `NODE-ESP32-03` → `GW-RAK-JP01` |

### 10.2 Data Pendukung Simulasi
* **Data Historis 14 Hari:** Tren harian ketiga TPS (kisaran 1.200–3.800 kg/TPS/hari) dengan proporsi rata-rata: Organik ~45%, Anorganik ~24%, Residu ~29%, B3 ~2%.
* **Armada Terdaftar (RFID/QR):** 4 gerobak (`GRB-CPB-01` s.d. `04`) dan 3 truk *compactor* kapasitas ±2,1 ton (`TRK-JP-01`, `TRK-JP-02`, `TRK-JP-03`).
* **3 Tiket Laporan Warga Awal:** 1 berstatus *Terkirim*, 1 *Diproses* (tumpukan di `TPS-KMY-01`), dan 1 *Selesai*.
* **Profil Warga Demo:** Akun warga RW 04 Cempaka Putih Barat dengan saldo **2.450 poin** dan 5 riwayat setoran terpilah di Bank Sampah.

---

## 11. Rekomendasi Tech Stack, Struktur Proyek & Roadmap Prototype

### 11.1 Rekomendasi Tech Stack (Cepat, Modern & Mudah Deploy)
* **Framework Frontend:** **React + TypeScript + Vite** (atau **Next.js App Router**).
* **Styling & Komponen UI:** **Tailwind CSS** + **shadcn/ui** + **Lucide React** (ikon).
* **Visualisasi Grafik:** **Recharts** (ringan, responsif, mudah dikustomisasi untuk grafik batang bertumpuk dan donat 4 kategori).
* **Manajemen State & Simulasi Data:** **Zustand** (dengan middleware `persist` ke `localStorage` agar simulasi bertahan saat *refresh*) + validasi form **Zod**.
* **Ekspor File:** Helper native JavaScript (`Blob` + `URL.createObjectURL`) untuk unduh file **`.csv`** dan **`.json`** Format 6 langsung di browser.
* **Backend Opsional (Jika ingin demo multi-perangkat nyata):** **Supabase** (PostgreSQL + Auth + Realtime) yang mudah dikonfigurasi dan cocok dengan desain arsitektur di spreadsheet Modul 2.3.
* **Deployment:** **Vercel** atau **Netlify** (gratis, otomatis HTTPS/TLS, siap diakses via QR saat demo).

### 11.2 Usulan Struktur Direktori Proyek
```text
smart-waste-jakpus-prototype/
├── src/
│   ├── data/
│   │   ├── seedData.ts            # Data realistis 3 TPS Jakarta Pusat, 14 hari historis, armada, laporan
│   │   └── wasteMapping.ts        # Faktor massa jenis (kg -> m3) & pemetaan Pergub 77/2020 & PP 81/2012
│   ├── store/
│   │   └── useSmartWasteStore.ts  # Pemisahan state D1 (operasional), D2 (pribadi PRB), D3 (master & log)
│   ├── services/
│   │   ├── ingestEngine.ts        # Logika Proses 1.0 (validasi rentang, anti-replay, konversi volume)
│   │   ├── alertEngine.ts         # Logika Proses 3.0 (cek ambang 80%/95%, telat angkut, mismatch rit)
│   │   └── format6Exporter.ts     # Generator file CSV & JSON Format 6 Pergub 77/2020 (anonim)
│   ├── components/
│   │   ├── layout/                # Sidebar Dashboard, Bottom Nav PWA, Demo Role Switcher
│   │   ├── charts/                # VolumeTrendChart, CategoryDonutChart, CapacityBar
│   │   └── common/                # StatusBadge, CategoryButton, PrivacyNoticeBanner
│   ├── pages/
│   │   ├── LoginPage.tsx          # Login RBAC + Simulasi MFA (Pimpinan & Admin)
│   │   ├── dashboard/
│   │   │   ├── OverviewPage.tsx   # Layar 6.1: Pemantauan Utama & Peringatan
│   │   │   └── ReportsPage.tsx    # Layar 6.2: Rekap Wilayah & Ekspor Format 6
│   │   ├── petugas/
│   │   │   ├── HandoverPage.tsx   # Layar 6.3: Scan RFID/QR & Serah-Terima (<= 3 Langkah)
│   │   │   └── SchedulePage.tsx   # Layar 6.4: Jadwal Angkut & Peringatan
│   │   ├── warga/
│   │   │   ├── CitizenReportPage.tsx  # Layar 6.5: Pelaporan & Status Penanganan
│   │   │   └── DepositPointsPage.tsx  # Layar 6.6: Setoran Terpilah, Poin & Kepatuhan RW
│   │   └── admin/
│   │       └── AdminPanelPage.tsx # Layar 6.7: Simulator IoT/Buffer, Heartbeat, Master Data & Audit Log
│   └── App.tsx
└── package.json
```

### 11.3 Tahapan Pengerjaan Prototype (Sprint Singkat)
1. **Tahap 1 — Fondasi & Engine Data:** Setup proyek, *Design System* warna 4 kategori, struktur store `D1/D2/D3`, *seed data* 3 TPS Jakarta Pusat, `ingestEngine`, dan `alertEngine`.
2. **Tahap 2 — Dashboard Web (`6.1` & `6.2`):** Bangun halaman utama KPI + grafik + status 3 TPS + panel peringatan, serta halaman rekapitulasi dan unduh nyata CSV/JSON Format 6.
3. **Tahap 3 — PWA Petugas (`6.3` & `6.4`) & PWA Warga (`6.5` & `6.6`):** Bangun alur serah-terima $\le 3$ langkah dengan deteksi pencampuran kembali, jadwal angkut, form laporan anonim, dan setoran poin Bank Sampah.
4. **Tahap 4 — Panel Admin & Simulator IoT (`6.7`) + Polish:** Bangun simulator pengiriman LoRaWAN + *toggle offline buffer 24 jam*, monitor *heartbeat*, *immutable audit log*, dan fitur *Clean Mode* untuk pengambilan *screenshot* Bab 6 proposal.

---

### Checklist Kesiapan Screenshot Bab 6 Proposal
- [ ] **Gambar 6.1:** Dashboard Web tampil penuh (1440×900) menampilkan 3 TPS Cempaka Putih & Kemayoran, grafik 4 kategori, dan minimal 1 peringatan aktif.
- [ ] **Gambar 6.2:** Halaman Rekap Wilayah & tombol Ekspor CSV/JSON Format 6 Pergub 77/2020 beserta catatan privasi UU PDP.
- [ ] **Gambar 6.3:** Tampilan *mobile/tablet* PWA Petugas memperlihatkan 3 langkah serah-terima, pemindaian RFID/QR, dan verifikasi kecocokan berat per kategori.
- [ ] **Gambar 6.4:** Tampilan *mobile/tablet* PWA Petugas memperlihatkan jadwal pengangkutan harian dan notifikasi peringatan TPS penuh/telat angkut.
- [ ] **Gambar 6.5:** Tampilan *mobile* PWA Warga memperlihatkan form pelaporan kejadian dan daftar pelacakan status penanganan.
- [ ] **Gambar 6.6:** Tampilan *mobile* PWA Warga/RW memperlihatkan saldo poin Bank Sampah, riwayat setoran terpilah, dan persentase kepatuhan "Rumah Memilah" RW.
