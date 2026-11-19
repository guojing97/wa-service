# Specification: Upgrade Baileys to Version 7 & ESM Architecture

## 1. Problem Statement & Motivation
Microservice `wa-service` saat ini menggunakan `@whiskeysockets/baileys` versi legacy `6.7.24` dengan sistem modul CommonJS (`require()`).
Versi 6.x sudah memasuki status *legacy* dan tidak lagi mendapatkan pembaruan protokol internal WhatsApp Web terbaru.

Untuk memastikan stabilitas jangka panjang, kompatibilitas dengan fitur protokol WhatsApp terkini (termasuk Linked Identity / LID routing), serta mendapatkan perbaikan performa dan keamanan, dependensi Baileys perlu ditingkatkan ke versi 7 (`@whiskeysockets/baileys@^7.0.0-rc14`).

Karena Baileys v7 beralih murni ke ECMAScript Modules (ESM-only), proyek `wa-service` perlu dimigrasikan ke arsitektur ESM (`"type": "module"`).

---

## 2. Sasaran & Tujuan (Objectives)
- **Primary Goal:** Mengupgrade dependensi `@whiskeysockets/baileys` ke versi `^7.0.0-rc14`.
- **Architectural Migration:** Mengubah arsitektur codebase Node.js dari CommonJS ke ECMAScript Modules (ESM) dengan aman tanpa merusak API contract eksternal.
- **E2EE Decryption Compatibility:** Memastikan integrasi `messageStore.js` (`msgRetryCounterCache` dan `getMessage`) tetap berfungsi optimal pada Baileys v7 untuk mencegah masalah *"Waiting for this message"*.
- **Backwards Compatibility:** Memastikan seluruh REST API endpoint (`/session/*`, `/message/*`, `/health`, web dashboard) bekerja identik bagi microservice pemanggil seperti `service-notification`.

---

## 3. Ruang Lingkup (Scope)

### Di Dalam Lingkup (In-Scope):
1. **Pembaruan Dependensi:**
   - Upgrade `@whiskeysockets/baileys` ke `^7.0.0-rc14`.
   - Update `package.json` dan `package-lock.json`.
2. **Migrasi ESM (`"type": "module"`):**
   - Penambahan `"type": "module"` di `package.json`.
   - Refactoring seluruh file `src/**/*.js` dari `require`/`module.exports` ke `import`/`export`.
   - Penggantian `__dirname` dan `__filename` menggunakan `fileURLToPath(import.meta.url)`.
   - Penyesuaian `test/verify-message-store.js` ke ESM.
   - Penyesuaian konfigurasi PM2 (`ecosystem.config.cjs`).
3. **Socket & Auth State Refactoring:**
   - Adaptasi parameter dan helper socket di `src/services/whatsappService.js`.
   - Verifikasi auth state multi-file dan signal key store caching.
4. **Verifikasi & Testing:**
   - Pemeriksaan sintaks `node -c`.
   - Eksekusi unit test `test/verify-message-store.js`.
   - Uji startup server lokal dan response endpoint.

### Di Luar Lingkup (Out-of-Scope):
- Perubahan kontrak JSON API atau penghapusan endpoint yang sudah ada.
- Penambahan multi-account / multi-session (tetap single session).

---

## 4. Kriteria Penerimaan (Acceptance Criteria)
1. `package.json` menggunakan `"type": "module"` dan `@whiskeysockets/baileys` v7 terpasang di `node_modules` serta tercatat di lockfile.
2. Seluruh file JS dalam proyek berhasil diimpor tanpa kesalahan `ERR_REQUIRE_ESM` atau syntax error.
3. Test suite `test/verify-message-store.js` berhasil dieksekusi dengan hasil 100% lulus.
4. Aplikasi dapat dinyalakan dengan `npm start` atau `node src/app.js` tanpa error.
5. Endpoint `/health` merespons sukses `200 OK`.
6. Dokumentasi teknis Conductor dan Vault diperbarui.
