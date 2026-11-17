# Development Workflow & Guidelines: WA Service

## 1. Conductor Context-Driven Workflow
Proyek ini mengadopsi metodologi **Conductor Context-Driven Development**. Setiap pekerjaan pengembangan fitur baru, perbaikan bug, atau refactoring dikelola melalui **Track** terstruktur.

### Siklus Hidup Track (Track Lifecycle)
```
┌─────────────┐       ┌─────────────┐       ┌─────────────┐       ┌─────────────┐
│  New Track  │ ───>  │    Plan     │ ───>  │  Implement  │ ───>  │  Complete   │
│  (spec.md)  │       │  (plan.md)  │       │    (TDD)    │       │  (Archive)  │
└─────────────┘       └─────────────┘       └─────────────┘       └─────────────┘
```

1. **Inisiasi Track (`conductor-new-track`):**
   - Tentukan lingkup, latar belakang masalah, dan kriteria sukses dalam `spec.md`.
   - Pecah implementasi menjadi fase-fase terukur dalam `plan.md`.
2. **Eksekusi Fase & Task (`conductor-implement`):**
   - Kerjakan task secara berurutan sesuai rencana.
   - Lakukan verifikasi fungsional sebelum menandai task selesai (`[x]`).
3. **Pemeriksaan Status (`conductor-status` / `conductor-validator`):**
   - Validasi konsistensi dokumen proyek dan kelengkapan track.
4. **Finalisasi & Arsip (`conductor-manage`):**
   - Pindahkan track yang telah rampung dan diverifikasi ke arsip.

---

## 2. Standar Pengembangan (Development Protocols)

### 2.1 Perintah Kerja (Scripts)
| Perintah | Deskripsi | Keterangan |
|---|---|---|
| `npm run dev` | Jalankan server development | Menggunakan `nodemon`, auto-reload saat file berubah. |
| `npm start` | Jalankan server node langsung | Mode single-run standar. |
| `npm run prod` | Jalankan service dengan PM2 | Menjalankan instance PM2 dengan profil `production`. |
| `npm run prod:stop` | Hentikan proses PM2 | Menghentikan proses `wa-service` di PM2. |
| `npm run prod:restart` | Restart proses PM2 | Restart service tanpa downtime panjang. |
| `npm run prod:logs` | Tampilkan real-time log PM2 | Monitor output standard & error log PM2. |

### 2.2 Pengujian & Verifikasi Kualitas
- **Verifikasi Endpoint Lokal:**
  - Health check: `curl http://localhost:3000/health`
  - Status sesi: `curl http://localhost:3000/api/session/status -H "x-api-key: <API_KEY>"`
  - Validasi UI Dashboard: Buka `http://localhost:3000` di peramban.
  - Dokumentasi API: Buka `http://localhost:3000/docs.html`.
- **Target Pengembangan Uji Otomatis:**
  - Track mendatang diprioritaskan untuk mengadopsi testing framework (Jest + Supertest) guna menguji endpoint API, middleware auth, rate limiter, serta validasi skema pesan secara otomatis.

---

## 3. Konvensi Git & Kontribusi

### 3.1 Format Pesan Komit (Conventional Commits)
Gunakan format standar berikut:
```
<tipe>(<lingkup-opsional>): <deskripsi ringkas dalam kalimat imperatif>
```

Tipe komit yang diizinkan:
- `feat`: Penambahan fitur baru (misal: `feat: add phone number validation endpoint`).
- `fix`: Perbaikan bug atau penanganan error (misal: `fix: handle unexpected socket close error`).
- `refactor`: Perubahan struktur kode tanpa mengubah fungsionalitas (misal: `refactor: extract session state helper`).
- `chore`: Pembaruan konfigurasi, dependensi, atau tooling (misal: `chore: update dependencies to latest patch`).
- `docs`: Dokumentasi kode atau panduan proyek (misal: `docs: update API documentation for send-document`).
- `test`: Penambahan atau pembaruan suite pengujian.

### 3.2 Strategi Percabangan (Branching Strategy)
- `master` / `main`: Cabang produksi utama. Semua kode di cabang ini harus selalu dalam keadaan siap rilis dan teruji.
- `feature/<nama-fitur>` atau `track/<nama-track>`: Cabang kerja untuk pengerjaan track tertentu sebelum digabungkan (merge) ke `master`.

---

## 4. Keamanan & Penanganan Rahasia (Security & Secrets)
- **File `.env`:** Tidak boleh di-commit ke repositori git. Selalu pertahankan template yang up-to-date pada `.env.example`.
- **Kredensial WhatsApp (`sessions/`):** Direktori `sessions/` berisi kunci privat dan state login WhatsApp sensitif. Direktori ini wajib diabaikan oleh git (`.gitignore`).
- **Log Files (`logs/`):** Jangan pernah menyertakan file log harian atau file audit PM2 ke dalam git commit karena berpotensi memuat nomor telepon pelanggan atau isi pesan.
