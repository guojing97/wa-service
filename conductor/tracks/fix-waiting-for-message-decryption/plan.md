# Implementation Plan: Fix E2EE "Waiting for this message" Decryption Issue

## Overview
Implementasi perbaikan issue *"Waiting for this message"* melalui penyediaan in-memory message store dan retry counter cache yang terintegrasi secara langsung dengan socket engine Baileys.

---

## Phase 1: Dependency & Cache Infrastructure Setup
Mempersiapkan dependensi caching dan membuat service isolasi `messageStore.js`.

- [x] Task 1.1: Install dependensi `node-cache`
  - Jalankan instalasi `npm install node-cache`
  - Verifikasi integritas `package.json` dan `package-lock.json`
- [x] Task 1.2: Buat service terisolasi `src/services/messageStore.js`
  - Inisialisasi instance `msgRetryCounterCache` (TTL default 1 jam) sesuai kontrak antarmuka Baileys (`get`, `set`, `del`)
  - Inisialisasi instance `messageCache` (TTL default 24 jam / 86400 detik) untuk menyimpan payload pesan
  - Implementasikan method `saveMessage(key, messageContent)`
  - Implementasikan method `getMessage(key)` yang mengembalikan `WAMessageContent | undefined`
  - Implementasikan method utility `clear()` dan `getStats()` untuk monitoring memory/cache hit
  - Tambahkan unit-level defensive checks (pastikan tidak throw exception jika key null/undefined)

**Verification Phase 1:**
- Buat file pengujian verifikasi sementara `test/verify-message-store.js` untuk menguji:
  - Penyimpanan pesan dan pengambilan kembali berdasarkan `key.id`
  - Pengembalian `undefined` jika pesan tidak ditemukan tanpa memicu unhandled rejection
  - Interface `msgRetryCounterCache` dapat dipanggil dengan `.get()`, `.set()`, `.del()`

---

## Phase 2: WhatsApp Socket Integration
Menghubungkan cache dan callback ke lifecycle `makeWASocket` di `whatsappService.js`.

- [x] Task 2.1: Import `messageStore` ke dalam `src/services/whatsappService.js`
  - Import `messageStore` dari `./messageStore`
- [x] Task 2.2: Perbarui konfigurasi socket Baileys di `startSession()`
  - Tambahkan opsi `msgRetryCounterCache: messageStore.msgRetryCounterCache`
  - Tambahkan opsi `getMessage: async (key) => messageStore.getMessage(key)`
  - Pastikan logging pino tetap bersih dan terisolasi
- [x] Task 2.3: Perbarui cleanup socket saat disconnect/restart
  - Pastikan event listeners dibersihkan dengan benar saat koneksi ditutup atau di-restart

**Verification Phase 2:**
- Lakukan pengecekan sintaks: `node -c src/services/whatsappService.js`

---

## Phase 3: Outgoing & Incoming Message Pipeline Hooking
Mengaitkan penyimpanan pesan saat pesan dikirim dan diterima.

- [x] Task 3.1: Hooking pengiriman pesan teks (`sendTextMessage`)
  - Tangkap response dari `this.socket.sendMessage(jid, { text })`
  - Simpan message content ke `messageStore` menggunakan `messageStore.saveMessage(result.key, result.message)`
- [x] Task 3.2: Hooking pengiriman gambar (`sendImageMessage`)
  - Tangkap response dari `this.socket.sendMessage(jid, { image: ..., caption })`
  - Simpan message content ke `messageStore`
- [x] Task 3.3: Hooking pengiriman dokumen (`sendDocumentMessage`)
  - Tangkap response dari `this.socket.sendMessage(jid, { document: ..., fileName, mimetype })`
  - Simpan message content ke `messageStore`
- [x] Task 3.4: Hooking pesan masuk di event `messages.upsert`
  - Iterasi `msg.messages` pada event `notify`
  - Simpan pesan masuk ke `messageStore` jika memiliki `key` dan `message`

**Verification Phase 3:**
- Lakukan pengecekan sintaks seluruh file terkait:
  - `node -c src/services/whatsappService.js`
  - `node -c src/controllers/messageController.js`

---

## Phase 4: Testing & Verification
Menguji dan memvalidasi keandalan fungsional.

- [x] Task 4.1: Jalankan skrip verifikasi otomatis `test/verify-message-store.js`
  - Pastikan seluruh assertion lulus
- [x] Task 4.2: Verifikasi integrasi Express & HTTP Routing
  - Verifikasi seluruh file dalam `src/` dengan `node -c`
  - Uji kesiapan start server dan endpoint `/health`
- [x] Task 4.3: Periksa log aplikasi
  - Pastikan tidak ada warning atau error fatal pada inisialisasi socket

---

## Phase 5: Documentation & Operational Runbook
Mendokumentasikan perubahan dan panduan operasional.

- [x] Task 5.1: Perbarui dokumentasi teknis di `conductor/tech-stack.md`
  - Tambahkan `node-cache` pada tabel dependensi
  - Tambahkan penjelasan mekanisme `getMessage` dan `msgRetryCounterCache`
- [x] Task 5.2: Perbarui `README.md` jika diperlukan
  - Tambahkan informasi tentang E2EE retry store
- [x] Task 5.3: Susun checklist operasional HP utama untuk administrator
  - Panduan konfigurasi daya baterai aplikasi WhatsApp
  - Prosedur reset session jika terjadi ketidakcocokan kunci massal
