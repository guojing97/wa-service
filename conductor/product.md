# Product Definition: WA Service

## 1. Product Vision
**WA Service** adalah microservice RESTful API berbasis Node.js yang menghubungkan sistem internal/aplikasi pihak ketiga dengan WhatsApp menggunakan engine `@whiskeysockets/baileys`. Layanan ini dirancang untuk menyediakan infrastruktur pengiriman pesan WhatsApp yang stabil, terisolasi, aman, serta mudah dimonitor dan dioperasikan di lingkungan produksi.

---

## 2. Target Pengguna & Kasus Penggunaan
- **Sistem Internal / Layanan Backend:** Mengirimkan notifikasi transaksional, kode verifikasi (OTP), pengingat pembayaran, tagihan, dan laporan PDF/dokumen ke pengguna via WhatsApp.
- **Administrator / DevOps:** Mengelola session WhatsApp (scan QR, pantau status koneksi, restart session, cek log) melalui dashboard web interaktif atau REST API langsung.
- **Kanal Notifikasi Darurat:** Notifikasi otomatis ke Telegram bot administrator jika koneksi WhatsApp terputus atau perlu scan QR ulang.

---

## 3. Fitur Utama & Kemampuan Sistem

### 3.1 Manajemen Sesi WhatsApp (Session Management)
- **Multi-Device Engine:** Menggunakan Baileys Multi-Device API dengan penyimpanan credential berbasis file di direktori `sessions/`.
- **QR Code On-Demand:** Menyediakan QR code baik dalam bentuk base64 melalui REST API (`/api/session/qr`) maupun visualisasi langsung di terminal dan web dashboard.
- **Status Koneksi Real-Time:** Endpoint `/api/session/status` untuk memantau status (`disconnected`, `connecting`, `qr`, `connected`), nomor akun yang terhubung, dan waktu uptime.
- **Auto-Reconnect & Backoff:** Strategi reconnect adaptif berbasis error status code Baileys (DisconnectionReason) dengan handling khusus untuk logged-out vs connection closed.
- **Session Lifecycle Controls:** Endpoint untuk restart koneksi (`/api/session/restart`) dan logout bersih (`/api/session/logout`).

### 3.2 Pengiriman Pesan (Messaging API)
- **Cek Validasi Nomor:** Endpoint `/api/message/check-number` untuk memverifikasi apakah suatu nomor terdaftar di WhatsApp sebelum pengiriman dilakukan.
- **Pesan Teks:** Endpoint `/api/message/send-text` untuk pesan teks tunggal dengan format nomor internasional/lokal yang dinormalisasi otomatis.
- **Pesan Gambar:** Endpoint `/api/message/send-image` mendukung pengiriman file gambar dengan caption (via URL atau base64 buffer).
- **Pesan Dokumen:** Endpoint `/api/message/send-document` mendukung pengiriman dokumen (PDF, file laporan) dengan filename kustom.

### 3.3 Dashboard Web & Dokumentasi Interaktif
- **Web Dashboard (`public/index.html`):** Antarmuka visual ringan untuk melihat status koneksi, render live QR code, tombol aksi logout/restart, serta injection otomatis konfigurasi API Key.
- **Interactive Documentation (`public/docs.html`):** Dokumentasi API mandiri untuk menguji endpoint secara interaktif dari browser.

### 3.4 Keandalan & Observabilitas (Reliability & Observability)
- **Structured Logging:** Logging berbasis Winston dengan format terstruktur (JSON / colorized text) dan rotasi file harian otomatis (`winston-daily-rotate-file`), membersihkan log lebih dari 30 hari.
- **Telegram Notification Integration:** Notifikasi instan ke chat admin Telegram saat service menyala, session terputus, atau session logout.
- **Graceful Shutdown:** Penanganan sinyal `SIGINT`, `SIGTERM`, `uncaughtException`, dan `unhandledRejection` untuk memastikan koneksi socket Baileys dan server HTTP ditutup dengan aman tanpa merusak session storage.

### 3.5 Keamanan (Security)
- **API Key Protection:** Middleware autentikasi mewajibkan header `x-api-key` pada seluruh endpoint API (kecuali health check dan static assets).
- **Rate Limiting:** Proteksi abuse menggunakan `express-rate-limit` bertingkat (global API limiter dan dedicated message limiter) dengan dukungan `trust proxy`.
- **Security Headers:** Perlindungan header HTTP menggunakan `helmet`.
- **Input Validation:** Validasi skema request body menggunakan `express-validator`.

---

## 4. Kebutuhan Non-Fungsional (NFR)
- **Ketersediaan (Availability):** Berjalan sebagai background daemon menggunakan PM2 dengan auto-restart, restart delay 5 detik, dan memory limit 512MB.
- **Skalabilitas & Arsitektur Tunggal:** Baileys terikat pada satu session socket aktif per instance (tidak mendukung clustering multi-core untuk session yang sama); dirancang sebagai `exec_mode: 'fork'`.
- **Resiliensi Jaringan:** Penanganan disconnect internet sementara tanpa harus melakukan pairing/scan QR ulang selama credentials session valid.
- **Waktu Respons:** Latensi overhead API internal < 50ms (di luar latensi jaringan WhatsApp).

---

## 5. Rencana Pengembangan Mendatang (Future Roadmap)
- Multi-session / Multi-account support (manajemen beberapa nomor WhatsApp sekaligus dalam satu service).
- Webhook inbound message support (menerima pesan masuk dan meneruskannya ke URL webhook tujuan).
- Message queue integration (misalnya Redis / BullMQ untuk throttling pengiriman pesan massal).
- Automated end-to-end integration test suite.
