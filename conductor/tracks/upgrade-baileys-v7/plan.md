# Implementation Plan: Upgrade Baileys to Version 7 & ESM Architecture

## Overview
Migrasi arsitektur `wa-service` dari CommonJS ke ECMAScript Modules (ESM) dan peningkatan dependensi `@whiskeysockets/baileys` ke versi 7 (`^7.0.0-rc14`).

---

## Phase 1: Environment & Dependency Setup
- [x] Task 1.1: Backup session eksisting ke `sessions_backup_v6` dan amankan `.gitignore`
- [x] Task 1.2: Upgrade package `@whiskeysockets/baileys` ke `^7.0.0-rc14`
- [x] Task 1.3: Perbarui `package.json` dengan `"type": "module"` dan update npm scripts

## Phase 2: Codebase Refactoring to ESM
- [x] Task 2.1: Migrasi `src/config/` (`env.js`, `logger.js`, `app.js`) ke sintaks ESM (`import`/`export`)
- [x] Task 2.2: Migrasi `src/utils/` (`responseHelper.js`, `validator.js`) ke sintaks ESM
- [x] Task 2.3: Migrasi `src/models/` (`session.js`) ke sintaks ESM
- [x] Task 2.4: Migrasi `src/services/` (`messageStore.js`, `sessionManager.js`, `telegramService.js`, `whatsappService.js`) ke sintaks ESM
- [x] Task 2.5: Migrasi `src/controllers/` (`sessionController.js`, `messageController.js`) ke sintaks ESM
- [x] Task 2.6: Migrasi `src/routes/` (`index.js`, `sessionRoutes.js`, `messageRoutes.js`) ke sintaks ESM
- [x] Task 2.7: Migrasi `src/app.js` ke sintaks ESM
- [x] Task 2.8: Migrasi `ecosystem.config.js` ke `ecosystem.config.cjs`

## Phase 3: Testing & Verification
- [x] Task 3.1: Migrasi dan jalankan `test/verify-message-store.js` dalam format ESM
- [x] Task 3.2: Lakukan syntax checking pada seluruh file menggunakan `node -c`
- [x] Task 3.3: Uji startup aplikasi dan verifikasi health check `GET /health`

## Phase 4: Documentation & Vault Sync
- [x] Task 4.1: Perbarui Conductor artifacts (`conductor/tech-stack.md`, `conductor/product.md`)
- [x] Task 4.2: Perbarui panduan operasional di Vault (`01-deployment-production-pm2.md`)
- [x] Task 4.3: Catat laporan kerja ke Vault (`15 - Reports/Daily/2026-11-19.md`)
