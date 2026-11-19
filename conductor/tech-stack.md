# Tech Stack & Architectural Decisions: WA Service

## 1. Core Runtime & Frameworks
- **Runtime:** Node.js (>= 20 LTS recommended)
- **Module System:** ECMAScript Modules (ESM, `"type": "module"`)
- **Web Framework:** Express.js `^4.21.2`
  - Minimalist, flexible web framework for building REST APIs.
  - Configured with `trust proxy: 1` to correctly handle reverse proxies (Nginx/Cloudflare).
- **WhatsApp Engine:** `@whiskeysockets/baileys` `^7.0.0-rc14`
  - Low-level TypeScript/JavaScript implementation of the WhatsApp Web Multi-Device protocol.
  - Native ESM support, LID (Linked Identity) Signal Protocol support, and slimmer protobufs.
  - Direct WebSocket communication with WhatsApp servers without requiring a headless browser (Puppeteer/Chromium), resulting in significantly lower memory and CPU footprint.

---

## 2. Dependencies & Ecosystem

| Kategori | Paket | Versi | Alasan Pemilihan & Fungsi |
|---|---|---|---|
| **Core Protocol** | `@whiskeysockets/baileys` | `^7.0.0-rc14` | Engine komunikasi WhatsApp multi-device via WebSocket (ESM native, LID support). |
| **Error Handling** | `@hapi/boom` | `^10.0.1` | Standarisasi HTTP-friendly error response object. |
| **HTTP Client** | `axios` | `^1.7.9` | Request keluar ke Telegram Bot API dan fetch media URL. |
| **Security** | `helmet` | `^8.0.0` | Pengamanan header HTTP standar (CSP disesuaikan untuk dashboard). |
| **Security** | `cors` | `^2.8.5` | Cross-Origin Resource Sharing handling. |
| **Security** | `express-rate-limit` | `^7.5.0` | Mitigasi DDoS/brute force pada level global dan pesan. |
| **Validation** | `express-validator` | `^7.2.1` | Validasi dan sanitasi input body/params pada request API. |
| **Logging** | `winston` | `^3.17.0` | Logging framework utama dengan multi-transport (console & file). |
| **Logging** | `winston-daily-rotate-file` | `^5.0.0` | Rotasi file log otomatis harian dengan retensi 30 hari & kompresi gzip. |
| **Logging (Baileys)** | `pino` | `^9.6.0` | Fast JSON logger yang dibutuhkan secara internal oleh Baileys. |
| **QR Generation** | `qrcode` | `^1.5.4` | Konversi string QR Baileys menjadi base64 Data URL untuk web/API. |
| **QR Generation** | `qrcode-terminal` | `^0.12.0` | Render QR code langsung di console/terminal saat pairing dev. |
| **Configuration** | `dotenv` | `^16.4.7` | Manajemen variabel lingkungan dari file `.env`. |
| **Caching & E2EE** | `node-cache` | `^5.1.2` | In-memory cache untuk message re-encryption store (getMessage) dan retry token counter. |
| **Dev Tool** | `nodemon` | `^3.1.9` | Auto-restart server saat source code berubah pada tahap development. |

---

## 3. Pola Arsitektur (Architecture Pattern)

Aplikasi menggunakan arsitektur **Layered MVC / Service-Oriented Architecture**:

```
Client Request
      │
      ▼
┌───────────────┐
│ Middlewares   │  --> Helmet, CORS, BodyParser, RateLimiter, Auth (API Key)
└───────┬───────┘
        ▼
┌───────────────┐
│ Routes        │  --> Pemetaan path URL ke controller (/session, /message)
└───────┬───────┘
        ▼
┌───────────────┐
│ Controllers   │  --> Validasi flow request, passing ke service, format response
└───────┬───────┘
        ▼
┌───────────────┐
│ Services      │  --> Business logic (whatsappService, telegramService, sessionManager)
└───────┬───────┘
        ▼
┌───────────────┐
│ Engine & Auth │  --> Baileys WebSocket Socket & File-based Auth State (sessions/)
└───────────────┘
```

---

## 4. Struktur Direktori Proyek

```
wa-service/
├── .env                     # Variabel lingkungan aktif (lokal/produksi)
├── .env.example             # Template variabel lingkungan
├── ecosystem.config.cjs     # Konfigurasi process manager PM2 (CommonJS wrapper for ESM)
├── nodemon.json             # Konfigurasi reload development
├── package.json             # Manifest dependensi & scripts
├── package-lock.json        # Lockfile dependensi
├── README.md                # Dokumentasi ringkas proyek
│
├── conductor/               # Conductor context-driven development artifacts
│   ├── product.md           # Definisi produk, visi, dan fitur
│   ├── tech-stack.md        # Keputusan arsitektur & teknologi
│   ├── workflow.md          # Standar kerja, git, testing, dan workflow
│   └── tracks/              # Direktori work tracks Conductor
│
├── logs/                    # Direktori output log Winston & PM2
│   ├── app-YYYY-MM-DD.log   # Log aktivitas aplikasi
│   ├── error-YYYY-MM-DD.log # Log error
│   └── pm2-*.log            # Log proses PM2
│
├── public/                  # Static assets & dashboard
│   ├── index.html           # UI Dashboard status & QR code
│   └── docs.html            # Dokumentasi API interaktif
│
├── sessions/                # WhatsApp auth credentials & state (creds.json, keys)
│
└── src/
    ├── app.js               # Entry point aplikasi & startup sequence
    ├── config/
    │   ├── app.js           # Express app setup & middleware composition
    │   ├── env.js           # Validasi & parsing environment variables
    │   └── logger.js        # Winston logging configuration
    ├── controllers/
    │   ├── messageController.js # Handler pesan (text, image, doc, check-number)
    │   └── sessionController.js # Handler sesi (status, qr, logout, restart)
    ├── middlewares/
    │   ├── authMiddleware.js    # Proteksi API key (x-api-key)
    │   ├── errorHandler.js      # Global error & 404 handler
    │   └── rateLimiter.js       # Express rate limiter configuration
    ├── models/
    │   └── session.js           # In-memory session state model
    ├── routes/
    │   ├── index.js             # Route aggregator & middleware mount
    │   ├── messageRoutes.js     # Definisi routing endpoint pesan
    │   └── sessionRoutes.js     # Definisi routing endpoint sesi
    ├── services/
    │   ├── sessionManager.js    # Utilitas manajemen file auth di folder sessions/
    │   ├── telegramService.js   # Service notifikasi ke Telegram Bot
    │   └── whatsappService.js   # Core engine wrapper untuk Baileys socket lifecycle
    └── utils/
        ├── responseHelper.js    # Standarisasi format JSON response sukses/gagal
        └── validator.js         # Schema express-validator & formatting nomor HP
```

---

## 5. Konfigurasi Lingkungan (Environment Variables)

| Variable | Type | Default | Deskripsi |
|---|---|---|---|
| `NODE_ENV` | String | `development` | Environment mode (`development` / `production`). |
| `PORT` | Number | `3000` | Port listen HTTP server. |
| `API_KEY` | String | *Required in prod* | Kunci autentikasi API pada header `x-api-key`. |
| `TELEGRAM_BOT_TOKEN` | String | `""` | Token bot Telegram untuk alert (opsional). |
| `TELEGRAM_CHAT_ID` | String | `""` | ID chat target notifikasi Telegram (opsional). |
| `LOG_LEVEL` | String | `info` | Level log Winston (`debug`, `info`, `warn`, `error`). |
| `LOG_MAX_DAYS` | String | `30d` | Masa simpan rotasi file log sebelum dihapus otomatis. |
| `SESSION_DIR` | String | `sessions` | Direktori penyimpanan kredensial Baileys. |
| `MAX_RETRIES` | Number | `5` | Batas percobaan auto-reconnect WhatsApp sebelum berhenti. |
| `RECONNECT_INTERVAL`| Number | `5000` | Jeda waktu dasar (ms) antar percobaan koneksi ulang. |

---

## 6. Process Management & Deployment
- **PM2 Fork Mode:** Karena socket Baileys mengelola state koneksi WebSocket tunggal, proses dijalankan dalam mode `fork` (`instances: 1`), bukan cluster.
- **Resource Constraints:** Diberikan batas `max_memory_restart: '512M'`.
- **Graceful Shutdown:** Menangkap sinyal `SIGTERM` dan `SIGINT` untuk menutup server HTTP terlebih dahulu dan mendisconnect socket WhatsApp tanpa menghapus credential `sessions/`.
