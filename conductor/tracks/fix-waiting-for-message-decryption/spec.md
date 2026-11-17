# Specification: Fix E2EE "Waiting for this message" Decryption Issue

## 1. Problem Statement & Background
Pada layanan WhatsApp microservice berbasis `@whiskeysockets/baileys` (`wa-service`), pesan keluar yang dikirim ke kontak penerima terkadang atau sering kali memunculkan pesan placeholder:
```
+--------------------------------------------------+
| (⏱)  Waiting for this message. This may take     |
|      a while. Learn more                         |
|                                          11.13   |
+--------------------------------------------------+
```

### Analisa Teknis Penyebab (Root Cause Analysis):
1. **Mekanisme E2EE WhatsApp (Signal Protocol / Double Ratchet):**
   - WhatsApp mengenkripsi setiap pesan secara *pairwise* (perangkat ke perangkat).
   - Ketika penerima menerima ciphertext tetapi belum/tidak memiliki sesi kunci (*Session Key / PreKey*) yang cocok, klien penerima menampilkan placeholder *"Waiting for this message..."*.
   - Klien penerima kemudian secara otomatis mengirimkan **Retry Receipt (`receipt` tipe `retry`)** ke perangkat pengirim untuk meminta pengiriman ulang kunci sesi atau enkripsi ulang payload pesan.
2. **Defisiensi di `whatsappService.js`:**
   - Socket Baileys saat ini diinisialisasi **tanpa fungsi `getMessage`**.
   - Ketika Baileys menerima sinyal *Retry Receipt* dari penerima, Baileys memanggil `getMessage(key)` untuk mengambil payload pesan asli guna dienkripsi ulang. Karena fungsi ini tidak ada, Baileys mengembalikan `undefined` dan gagal merespons permintaan retry.
   - Akibatnya, pesan di sisi penerima **tersangkut secara permanen** di status *"Waiting for this message"*.
3. **Defisiensi `msgRetryCounterCache`:**
   - Tidak adanya cache counter retry menyebabkan Baileys tidak dapat melacak percobaan retry secara konsisten, berisiko memicu retry loop atau throttling dari server WhatsApp.

---

## 2. Sasaran & Tujuan (Objectives)
- **Primary Goal:** Menghilangkan masalah *"Waiting for this message"* dengan menyediakan mekanisme penyimpanan pesan sementara (*message cache store*) dan menyediakan callback `getMessage` pada konfigurasi Baileys.
- **Secondary Goal:** Mengintegrasikan `msgRetryCounterCache` ke dalam instance Baileys untuk mengelola retry tokens dengan aman.
- **Reliability & Performance:** Memastikan penggunaan memori terkendali dengan mekanisme TTL (*Time-To-Live*) otomatis, serta tidak membebani batas memori PM2 (512MB).

---

## 3. Ruang Lingkup (Scope)

### Di Dalam Lingkup (In-Scope):
1. **Penambahan Dependensi:** Instalasi `node-cache` untuk in-memory key-value caching yang cepat, ringan, dan mendukung TTL otomatis.
2. **Pembuatan Modul `messageStore.js`:**
   - Menyediakan instance `msgRetryCounterCache` khusus untuk Baileys retry tokens.
   - Menyediakan penyimpanan `messageStore` khusus untuk payload pesan keluar (`proto.IMessage`).
   - Menerapkan TTL (default 24 jam) dan rotasi pembersihan otomatis (*check period*).
   - Menyediakan method `saveMessage(key, message)`, `getMessage(key)`, dan utility metrics/clearing.
3. **Pembaruan `whatsappService.js`:**
   - Menghubungkan `getMessage` dan `msgRetryCounterCache` ke opsi `makeWASocket`.
   - Mengaitkan penyimpanan pesan saat `sendMessage` (teks, gambar, dokumen) berhasil dieksekusi.
   - Menangkap pesan masuk pada event `messages.upsert` ke dalam store (jika diperlukan untuk kutipan/forward).
4. **Pengujian & Verifikasi:**
   - Unit test / standalone test script untuk memverifikasi logika `messageStore` (penyimpanan, pembacaan, dan kedaluwarsa TTL).
   - Verifikasi sintaks kode dengan `node -c`.
   - Health check dan session status check.
5. **Panduan Operasional (Operational Runbook):**
   - Panduan pencegahan dari sisi HP utama (battery optimization, online sync).

### Di Luar Lingkup (Out-of-Scope):
- Migrasi database persistent penuh (seperti PostgreSQL/MongoDB) untuk pesan chat, karena fokus microservice ini adalah pengiriman notifikasi transaksional stateless, bukan sistem arsip pesan jangka panjang.

---

## 4. Persyaratan Teknis & Desain Arsitektur

### 4.1 Interface `getMessage` Baileys
Baileys membutuhkan fungsi dengan kontrak signature:
```typescript
getMessage(key: WAMessageKey): Promise<WAMessageContent | undefined>
```
Struktur `key` berisi:
- `remoteJid`: JID kontak tujuan (contoh: `628123456789@s.whatsapp.net`).
- `id`: Unique Message ID (contoh: `3EB09F784615E...`).
- `fromMe`: Boolean (apakah pesan dikirim oleh bot).

Store akan mengindeks pesan berdasarkan `key.id` (dengan fallback `${key.remoteJid}_${key.id}`).

### 4.2 Analisa Konsumsi Memori (RAM Footprint)
- Rata-rata ukuran objek pesan teks di memori: ~300 - 600 bytes.
- Estimasi 5.000 pesan/hari dengan TTL 24 jam:
  $$\approx 5.000 \times 600\text{ bytes} \approx 3\text{ MB RAM}$$
- Overhead sangat kecil dan sangat aman di dalam batas `max_memory_restart: '512M'`.

---

## 5. Kriteria Penerimaan (Acceptance Criteria)
1. Dependensi `node-cache` terpasang di `package.json` dan terkunci di `package-lock.json`.
2. Modul `src/services/messageStore.js` berhasil dibuat, modular, terdokumentasi, dan bebas error.
3. `src/services/whatsappService.js` mengoper `getMessage` dan `msgRetryCounterCache` ke `makeWASocket`.
4. Setiap pengiriman pesan (`sendTextMessage`, `sendImageMessage`, `sendDocumentMessage`) menyimpan payload pesan ke `messageStore`.
5. Event `messages.upsert` menyimpan pesan notify ke `messageStore`.
6. Seluruh berkas JavaScript lolos verifikasi sintaks (`node -c`) tanpa error.
7. Service dapat dijalankan tanpa regresi pada endpoint yang sudah ada.
