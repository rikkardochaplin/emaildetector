# 🛡️ XP MailShield Pro 2006
> **AI-Powered Email Phishing, Spam & Malware Inspector with Windows XP Luna Retro Aesthetic**

[![Next.js](https://img.shields.io/badge/Next.js-16.4.6-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3.0-blue?style=for-the-badge&logo=react)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css)](https://tailwindcss.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)
[![Vercel Ready](https://img.shields.io/badge/Vercel-Deployed-000000?style=for-the-badge&logo=vercel)](https://vercel.com/)

**XP MailShield Pro 2006** adalah aplikasi audit keamanan email modern berbasis kecerdasan buatan (AI) yang dibalut dalam estetika nostalgia klasik **Windows XP Luna Blue**. Dirancang khusus untuk membantu karyawan, tim operasional, dan pengguna korporat mendeteksi indikasi email berbahaya (**Phishing**, **Malware payload**, **CEO Whaling/BEC**, dan **Spam**) secara mendalam sebelum membahayakan aset digital organisasi.

---

## ✨ Fitur Utama

### 💻 1. Antarmuka Nostalgia Windows XP Luna (100% Responsif)
- **Title Bar Gradien Ikonik**: Lengkap dengan tombol minimize, maximize, dan tombol Close merah klasik.
- **Explorer Task Pane (Sidebar Kiri)**: Panel lipat biru untuk simulasi cepat dan tips deteksi siber.
- **Windows XP Taskbar & Start Menu**: Tombol hijau **"start"** interaktif di pojok kiri bawah, tray icon, dan jam digital real-time.
- **Web Audio API Retro Sound Synthesis**: Efek suara *click*, *chord error/ding*, dan *chime notifikasi* disintesis langsung dari browser tanpa perlu mengunduh file MP3 eksternal.
- **Mobile & Tablet Friendly**: Tampilan luwes menyesuaikan di semua ukuran layar (Desktop, Tablet, dan Smartphone) tanpa merusak keaslian desain XP.

### 🛡️ 2. Mesin Analisis Ancaman Berbasis AI (Dual Engine)
- **Smart Heuristic Engine v2.6 (Bawaan)**: Berjalan instan secara lokal tanpa membutuhkan kuota atau API key eksternal. Sangat akurat mendeteksi penipuan perbankan Indonesia (BCA, Mandiri, BRI, BNI), manipulasi batas waktu, dan ekstensi file berbahaya.
- **Google Gemini 2.5 Flash Cloud AI**: Didukung integrasi model LLM Gemini untuk analisis konteks psikologis tingkat lanjut, penipuan transfer eksekutif (BEC), dan penalaran bahasa alami.
- **Penjelasan Bahasa Indonesia Gamblang**: Menjelaskan **"Apa yang penyerang coba lakukan?"** dan langkah pencegahan konkret (Action Plan).

### 🔍 3. Empat Pilar Pemeriksaan Keamanan
1. **Domain & Sender Spoofing**: Memeriksa ketidakcocokan `Reply-To`, domain gratisan yang mencatut nama korporat/bank, serta domain berisiko tinggi (`.tk`, `.xyz`, `.top`, `.online`).
2. **Manipulasi Psikologis & Urgensi Palsu**: Menganalisis kata-kata teror panik (misal: *"Akun Anda akan diblokir dalam 1x24 jam!"* atau *"Deposit rahasia sebelum jam 15:00 WIB"*).
3. **Tautan URL Berbahaya & Redireksi**: Memeriksa alamat IP mentah, link pemendek URL (*bit.ly*), dan form pencurian kredensial (*credential harvesting*).
4. **Muatan Malware & Lampiran Berbahaya**: Mendeteksi file eksekusi tersembunyi (`.exe`, `.iso`, `.scr`, `.bat`, `.apk`) dan taktik kamuflase ekstensi ganda (`.pdf.exe`).

### 📜 4. Windows XP Event Viewer (`eventvwr.msc`) - Audit Logging
- **Pencatatan Audit Otomatis**: Setiap kali ada pengguna yang memeriksa email, sistem otomatis mencatat:
  - Identitas Operator & Departemen (misal: *Budi Santoso - IT Security*).
  - Alamat IP pengguna & Lokasi Geografis (via Vercel Geolocation headers `x-vercel-ip-city` & `x-vercel-ip-country`).
  - Subjek email, alamat pengirim, skor risiko, dan timestamp.
  - Perangkat & User-Agent browser.
- **Fitur Event Viewer**:
  - Tabel catatan dengan ikon event klasik Windows XP (🛑 Error, ⚠️ Warning, ℹ️ Info).
  - Pencarian & filter berdasarkan level ancaman.
  - **Export to CSV**: Unduh seluruh riwayat audit ke spreadsheet Excel dalam 1 klik.
  - Panel rincian Event Properties untuk investigasi mendalam.

### 🧪 5. Preset Simulasi 1-Klik Siap Uji
Tersedia contoh email realistis di toolbar atas untuk pengujian instan:
- ⚠️ **Phishing BCA**: Modus pemblokiran akun KlikBCA dan pencurian KeyBCA & OTP.
- 📦 **DHL Malware**: Modus faktur pengiriman tertunda dengan lampiran berkedok `.pdf.exe` dan `.iso`.
- 💰 **Simulasi CEO Transfer (Whaling)**: Permintaan transfer dana mendesak mengatasnamakan Direktur Utama.
- ✅ **Pamerindo Resmi**: Contoh email konfirmasi pendaftaran seminar/pameran yang aman.

---

## 🚀 Panduan Memulai Cepat (Local Development)

### Prasyarat
- [Node.js](https://nodejs.org/) versi 18.x atau yang lebih baru
- npm / pnpm / yarn

### Langkah Instalasi
1. Clone repository ini:
   ```bash
   git clone https://github.com/USERNAME/email-check-xp.git
   cd email-check-xp
   ```

2. Pasang dependensi:
   ```bash
   npm install
   ```

3. Jalankan server pengembang:
   ```bash
   npm run dev
   ```

4. Buka browser di [http://localhost:3000](http://localhost:3000).

---

## 🌐 Deploy ke Vercel (Produksi)

Aplikasi ini dibangun menggunakan **Next.js 16 App Router** yang didesain *zero-config* untuk platform Vercel.

### Cara 1: Deploy via GitHub (Otomatis CI/CD)
1. Push repository ini ke akun GitHub Anda:
   ```bash
   git branch -M main
   git remote add origin https://github.com/rikkardochaplin/emaildetector.git
   git push -u origin main
   ```
2. Kunjungi [vercel.com](https://vercel.com) dan login dengan akun GitHub Anda.
3. Klik **"Add New..."** ➜ **"Project"** ➜ Pilih repo **emaildetector** ➜ Klik **"Import"**.
4. **Environment Variables**:
   Tambahkan variabel lingkungan agar pengunjung tidak perlu memasukkan kunci manual:
   - **Key**: `GEMINI_API_KEY`
   - **Value**: *(API Key Google Gemini Anda)*
5. Klik **"Deploy"**. Dalam ~45 detik aplikasi Anda akan aktif dengan domain `.vercel.app` gratis dan langsung siap digunakan oleh seluruh staf/pengunjung!

### Cara 2: Deploy Langsung via Vercel CLI
```bash
npx vercel login
npx vercel --prod
```

---

## 📁 Struktur Direktori

```text
├── public/                     # Aset statis & favicon
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── analyze/        # Endpoint API deteksi email (AI & Heuristics)
│   │   │   └── logs/           # Endpoint API audit logs (GET, POST, DELETE)
│   │   ├── globals.css         # Styling kustom Windows XP Luna & Tailwind
│   │   ├── layout.tsx          # Root layout & meta tags
│   │   └── page.tsx            # Main Windows XP UI & workspace
│   ├── components/
│   │   └── xp/
│   │       ├── XpTitlebar.tsx      # Window title bar & control buttons
│   │       ├── XpMenuBar.tsx       # Menubar (File, Edit, Tools, Help)
│   │       ├── XpToolbar.tsx       # Action toolbar & presets
│   │       ├── XpSidebar.tsx       # Explorer task pane
│   │       ├── XpProgressBar.tsx   # Windows XP green animated progress bar
│   │       ├── XpSecurityBadge.tsx # Security Center verdict badge
│   │       ├── XpResultCard.tsx    # Detailed threat report card
│   │       ├── XpOptionsModal.tsx  # Settings & AI engine configuration
│   │       ├── XpEventViewer.tsx   # Windows XP Event Viewer (Audit Logs)
│   │       └── XpTaskbar.tsx       # Taskbar, Start Menu & system tray
│   ├── lib/
│   │   ├── heuristic-analyzer.ts   # Advanced local cybersecurity analysis rules
│   │   ├── logs-store.ts           # Serverless-ready audit log storage & persistence
│   │   ├── samples.ts              # Preset realistic phishing & malware emails
│   │   └── sound.ts                # Web Audio API retro Windows XP sound synthesizer
│   └── types/
│       ├── email.ts                # TypeScript interfaces for email & analysis
│       └── log.ts                  # TypeScript interfaces for audit logs
├── package.json
└── tsconfig.json
```

---

## ⚙️ Variabel Lingkungan (Environment Variables)

Aplikasi ini dapat berjalan secara penuh **tanpa environment variables** menggunakan mesin heuristik internal. Jika Anda ingin mengaktifkan kemampuan Gemini Cloud AI secara otomatis:

| Variabel | Tipe | Wajib? | Keterangan |
|---|---|---|---|
| `GEMINI_API_KEY` | String | Opsional | Google Gemini API Key untuk analisis model bahasa alami |

Pengguna juga dapat memasukkan API Key secara mandiri melalui menu **Pengaturan AI** di antarmuka web, yang disimpan secara privat di browser lokal (*localStorage*).

---

## 📄 Lisensi
Didistribusikan di bawah lisensi MIT. Silakan gunakan, pelajari, dan kembangkan sesuai kebutuhan keamanan organisasi Anda.

---
*Dibuat dengan ❤️ dan nostalgia era keemasan komputasi Windows XP untuk PT Pamerindo Indonesia.*
