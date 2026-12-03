# SIPILAH Jakpus — Web Prototype Smart Waste Berbasis LoRaWAN

Web Prototype interaktif untuk **Sistem Pemantauan dan Pelacakan Sampah Terpilah Berbasis LoRaWAN pada TPS Kota Administrasi Jakarta Pusat** (Fokus Pilot: Kec. Cempaka Putih & Kec. Kemayoran).

Disusun oleh **Kelompok 1 — Departemen Teknologi Informasi, FTEIC ITS**:
- Muhammad Rafi' Adly (5027241082)
- I Gede Bagus Saka Sinatrya (5027241088)
- Zaenal Mustofa (5027241018)

---

## Pemetaan Rute & Layar Bab 6 Proposal

| Rute URL | Peran (DFD) | Pemetaan Gambar Bab 6 | Fitur Utama |
| :--- | :--- | :--- | :--- |
| `/dashboard` | Pimpinan (`E4` — Lurah, Sudin LH, DLH) | **Gambar 6.1** | KPI timbulan (kg & $\text{m}^3$), grafik tren & donat 4 kategori + pemetaan Pergub 77/2020 & PP 81/2012, status real-time 3 TPS, peringatan dini |
| `/dashboard/rekap-format6` | Pimpinan (`E4`) | **Gambar 6.2** | Rekap berjenjang (RW / TPS / Kelurahan), unduh nyata **CSV & JSON Format 6 Pergub 77/2020**, pemantauan laporan warga anonim (`D1`) |
| `/petugas` | Petugas TPS & Pengangkut (`E2`) | **Gambar 6.3** | Stepper $\le 3$ langkah pemindaian RFID/QR armada, verifikasi berat per kategori, deteksi otomatis indikasi pencampuran kembali (>±5%) |
| `/petugas/jadwal` | Petugas TPS & Pengangkut (`E2`) | **Gambar 6.4** | Jadwal pengangkutan harian, pusat peringatan prioritas, pratinjau pesan WhatsApp/Push |
| `/warga` | Warga & Pengurus RW (`E3`) | **Gambar 6.5** | Form pelaporan kejadian lapangan anonim (sesuai UU PDP) & pelacakan status 4 tahap |
| `/warga/poin-rw` | Warga & Pengurus RW (`E3`) | **Gambar 6.6** | Buku tabungan poin Bank Sampah (`D2`), pencatatan setoran terpilah, katalog penukaran poin, & kepatuhan "Rumah Memilah" RW |
| `/admin` | Administrator Sistem (`E6`) | **Gambar 6.7** | Simulator IoT LoRaWAN + mode *Offline Local Buffer ≥24 Jam* (`Zero Data Loss`), monitor *Heartbeat* RAK7289V2 & ESP32-S3, Master `D3`, & *Immutable Audit Log* |
| `/login` | Multi-Peran RBAC | Pendukung F10 | Pilihan peran *Least Privilege* & simulasi verifikasi OTP MFA 6-digit |

> **Tips Pengambilan Screenshot Bab 6:** Klik tombol **Clean Screenshot** di sudut kanan atas (atau tekan `Alt + S`) untuk menyembunyikan *Demo Role Switcher* secara bersih.

---

## Cara Menjalankan Proyek

```bash
npm install
npm run dev
```

Untuk memeriksa tipe TypeScript dan membuat *production build*:

```bash
npm run build
```
