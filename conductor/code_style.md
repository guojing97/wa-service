# Code Style & Conventions: WA Service

## 1. Standar JavaScript & Node.js
- Gunakan fitur modern ECMAScript (ES6+) yang didukung secara natif oleh Node.js LTS (destructuring, arrow functions, template literals, async/await).
- Gunakan CommonJS (`require` / `module.exports`) secara konsisten di seluruh modul backend sesuai konfigurasi project.
- Selalu gunakan `const` secara default; gunakan `let` hanya jika nilai variabel perlu di-reassign; hindari penggunaan `var`.

---

## 2. Struktur Modul & Penamaan (Naming Conventions)
- **File & Direktori:**
  - Nama file service, controller, model, utility menggunakan `camelCase` (contoh: `whatsappService.js`, `messageController.js`, `responseHelper.js`).
  - Direktori menggunakan huruf kecil tunggal/jamak (contoh: `config`, `controllers`, `services`, `routes`, `middlewares`, `utils`).
- **Variabel & Fungsi:**
  - Fungsi dan variabel lokal: `camelCase` (contoh: `sendTextMessage`, `isConfigured`).
  - Konstanta tetap / Enums: `UPPER_SNAKE_CASE` (contoh: `SESSION_STATUS`, `DISCONNECTED`).
  - Class: `PascalCase` (contoh: `Session`).

---

## 3. Pola Error Handling & Logging
- **Async/Await Handling:**
  - Bungkus asynchronous operations di controllers dengan `try...catch` dan operasikan error ke middleware melalui `next(error)`.
  - Gunakan `@hapi/boom` untuk membuat HTTP-specific error (contoh: `Boom.unauthorized()`, `Boom.badRequest()`).
- **Structured Logging:**
  - Hindari `console.log()` di kode produksi.
  - Gunakan `logger.info()`, `logger.warn()`, atau `logger.error()` dari `src/config/logger.js`.
  - Sertakan metadata terstruktur dalam format objek saat melakukan logging error (contoh: `logger.error('Failed to send text', { phone, error: error.message })`).

---

## 4. Standarisasi Format Respons API
Semua endpoint REST API harus mengembalikan format JSON konsisten menggunakan pembantu `src/utils/responseHelper.js`:

### Respons Sukses (`responseHelper.success`)
```json
{
  "success": true,
  "message": "Pesan berhasil dikirim",
  "data": {
    "messageId": "BAE5F1234567890",
    "timestamp": 1700000000
  }
}
```

### Respons Gagal / Error (`responseHelper.error` / `errorHandler`)
```json
{
  "success": false,
  "message": "API key tidak valid",
  "error": "Unauthorized"
}
```

---

## 5. Validasi Input
- Validasi input dilakukan pada level routing sebelum controller dieksekusi menggunakan chain `express-validator` yang didefinisikan di `src/utils/validator.js`.
- Semua nomor telepon harus dinormalisasi menggunakan helper sanitasi sebelum diproses oleh Baileys socket (contoh: konversi format `08...` menjadi format JID internasional `628...@s.whatsapp.net`).
