# Keebs — Platform Manajemen Arsip & Inventaris Custom Mechanical Keyboard

**Keebs** adalah aplikasi web *full-stack* untuk mencatat, mengelola, dan membandingkan arsip *custom mechanical keyboard builds*, inventaris *switch stash*, koleksi *keycap vault*, serta galeri *community showcase* dalam satu antarmuka yang bersih dan terstruktur.

---

## Tautan Aplikasi Aktif & Akun Demo

- **Frontend (Cloudflare Workers):** [https://keebs.kalt.xin](https://keebs.kalt.xin)
- **Backend REST API (Render):** [https://keebs-backend.onrender.com](https://keebs-backend.onrender.com)
- **Database Production:** Neon Managed PostgreSQL

### Akun Demo
- **Email:** `surya@keebs.dev`
- **Password:** `Password123!`

---

## Teknologi Utama

### Frontend (`frontend/`)
- **React 19** & **Vite 8** — *UI library* dan *build tool* modern
- **Tailwind CSS v4** (`@tailwindcss/vite`) — *utility-first styling* dengan dukungan tema gelap & terang
- **React Router v8** — navigasi *client-side* antar halaman modul
- **Motion** (`motion/react`) — transisi halaman dan animasi interaksi komponen

### Backend (`backend/`)
- **NestJS 12** — *framework* Node.js modular berbasis TypeScript
- **Prisma ORM 7** (`@prisma/client`, `@prisma/adapter-pg`) — pemodelan skema, migrasi, *seeding*, dan akses data *type-safe*
- **PostgreSQL** — basis data relasional utama
- **class-validator** & **class-transformer** — validasi DTO pada setiap *request* REST API

---

## Fitur Utama & Ringkasan Endpoint API

Keebs terdiri dari 4 modul utama yang terhubung langsung ke basis data PostgreSQL melalui REST API (`http://localhost:3001`):

1. **Personal Builds (`Builds`)** — Arsip rakitan keyboard lengkap dengan informasi *base kit*, ukuran *layout* (60%, 65%, 75%, TKL, 100%, dst.), *mounting style*, *switch*, *keycap*, *sound profile*, estimasi biaya, serta ringkasan statistik koleksi.
2. **Switch Stash (`Switches`)** — Manajemen inventaris *switch* (pabrikan, tipe *Linear/Tactile/Clicky*, berat pegas, jumlah stok, status *lubed*, dan harga).
3. **Keycap Vault (`Keycaps`)** — Katalog koleksi *keycap set* (profil, material, *kitting*, status terpasang, harga, dan catatan).
4. **Community Showcase (`Community`)** — Galeri rakitan komunitas lengkap dengan filter *sound profile*, fitur *upvote/like*, serta fitur *clone* konfigurasi langsung ke koleksi **My Builds**.

### Ringkasan Endpoint REST API

| Modul | Method | Endpoint | Deskripsi |
| :--- | :--- | :--- | :--- |
| **Builds** | `GET` | `/builds` | Mengambil seluruh daftar keyboard build |
| | `GET` | `/builds/stats` | Mengambil statistik ringkasan koleksi build |
| | `GET` | `/builds/:id` | Mengambil detail satu build berdasarkan ID |
| | `POST` | `/builds` | Menambahkan data keyboard build baru |
| | `PATCH` | `/builds/:id` | Memperbarui sebagian/seluruh data build |
| | `DELETE` | `/builds/:id` | Menghapus data build berdasarkan ID |
| **Switches** | `GET` | `/switches` | Mengambil seluruh inventaris switch |
| | `GET` | `/switches/:id` | Mengambil detail satu switch berdasarkan ID |
| | `POST` | `/switches` | Menambahkan data switch baru |
| | `PATCH` | `/switches/:id` | Memperbarui data switch |
| | `DELETE` | `/switches/:id` | Menghapus data switch |
| **Keycaps** | `GET` | `/keycaps` | Mengambil seluruh koleksi keycap |
| | `GET` | `/keycaps/:id` | Mengambil detail satu keycap set berdasarkan ID |
| | `POST` | `/keycaps` | Menambahkan data keycap set baru |
| | `PATCH` | `/keycaps/:id` | Memperbarui data keycap set |
| | `DELETE` | `/keycaps/:id` | Menghapus data keycap set |
| **Community** | `GET` | `/community` | Mengambil seluruh daftar build komunitas |
| | `GET` | `/community/:id` | Mengambil detail satu build komunitas |
| | `POST` | `/community` | Membagikan build baru ke komunitas |
| | `PATCH` | `/community/:id` | Memperbarui data build komunitas |
| | `PATCH` | `/community/:id/like` | Menambahkan jumlah *like* pada build komunitas |
| | `DELETE` | `/community/:id` | Menghapus data build komunitas |

> **Catatan Pengujian API:** Seluruh endpoint di atas dapat diuji secara langsung menggunakan **Postman** (atau *HTTP client* serupa) terhadap *base URL* `http://localhost:3001`. Jika menggunakan koleksi Postman lokal di direktori `backend/`, impor berkas tersebut ke Postman (berkas koleksi lokal diabaikan oleh `.gitignore` agar tidak membawa variabel sensitif ke repositori).

---

## Struktur Direktori Proyek

Berikut adalah struktur direktori dan berkas utama yang terlacak di repositori (tidak termasuk berkas/folder yang diabaikan oleh `.gitignore` seperti `node_modules/`, `dist/`, `.env`, dan log sementara):

```text
.
├── .gitignore
├── README.md
├── backend/
│   ├── .env.example
│   ├── .gitignore
│   ├── .prettierrc
│   ├── README.md
│   ├── jest.config.ts
│   ├── nest-cli.json
│   ├── oxlint.json
│   ├── package.json
│   ├── pnpm-lock.yaml
│   ├── pnpm-workspace.yaml
│   ├── prisma.config.ts
│   ├── tsconfig.build.json
│   ├── tsconfig.json
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.ts
│   │   └── migrations/
│   │       ├── migration_lock.toml
│   │       └── 20261208091131_init/
│   │           └── migration.sql
│   ├── src/
│   │   ├── app.controller.spec.ts
│   │   ├── app.controller.ts
│   │   ├── app.module.ts
│   │   ├── app.service.ts
│   │   ├── main.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   ├── builds/
│   │   │   ├── builds.controller.ts
│   │   │   ├── builds.module.ts
│   │   │   ├── builds.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   ├── switches/
│   │   │   ├── switches.controller.ts
│   │   │   ├── switches.module.ts
│   │   │   ├── switches.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   ├── keycaps/
│   │   │   ├── keycaps.controller.ts
│   │   │   ├── keycaps.module.ts
│   │   │   ├── keycaps.service.ts
│   │   │   ├── dto/
│   │   │   └── entities/
│   │   └── community/
│   │       ├── community.controller.ts
│   │       ├── community.module.ts
│   │       ├── community.service.ts
│   │       ├── dto/
│   │       └── entities/
│   └── test/
│       ├── app.e2e-spec.ts
│       └── jest-e2e.json
└── frontend/
    ├── .gitignore
    ├── .prettierignore
    ├── .prettierrc
    ├── README.md
    ├── eslint.config.js
    ├── index.html
    ├── package.json
    ├── pnpm-lock.yaml
    ├── vite.config.js
    ├── public/
    │   ├── favicon.svg
    │   ├── icons.svg
    │   └── sky/
    ├── scripts/
    └── src/
        ├── App.jsx
        ├── index.css
        ├── main.jsx
        ├── assets/
        ├── lib/
        │   └── skyMeta.js
        ├── components/
        │   ├── Footer.jsx
        │   ├── Header.jsx
        │   ├── LayoutSketch.jsx
        │   ├── Navbar.jsx
        │   ├── builds/
        │   ├── community/
        │   ├── keycaps/
        │   └── switches/
        └── pages/
            ├── HomePage.jsx
            ├── BuildsPage.jsx
            ├── SwitchesPage.jsx
            ├── KeycapsPage.jsx
            └── CommunityPage.jsx
```

---

## Panduan Menjalankan Backend (`backend`)

### 1. Prasyarat
- **Node.js** (disarankan v20 LTS atau lebih baru)
- **pnpm** (`npm install -g pnpm`)
- **PostgreSQL** lokal yang sudah berjalan (default port `5432`)

### 2. Instalasi Dependensi
Masuk ke direktori `backend` dan pasang seluruh dependensi:

```bash
cd backend
pnpm install
```

### 3. Konfigurasi Environment Variables
Salin berkas `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Sesuaikan nilai di dalam `backend/.env` dengan kredensial PostgreSQL lokal Anda:

```env
DATABASE_URL="postgresql://${DB_USER}:${DB_PASSWORD}@${DB_HOST}:${DB_PORT}/${DB_NAME}?schema=public"
```

> **Catatan URL-Encoding:** Jika `DB_PASSWORD` mengandung karakter khusus seperti `#`, `@`, `%`, atau `?`, lakukan *URL-encoding* pada nilai password di dalam `DATABASE_URL` (contoh: karakter `#` ditulis sebagai `%23`) agar string koneksi PostgreSQL terbaca dengan benar oleh Prisma.

### 4. Setup Database dengan Prisma
Pastikan database `keebs_db` sudah tersedia (atau dapat dibuat otomatis oleh Prisma), lalu jalankan perintah berikut secara berurutan:

```bash
# 1. Generate Prisma Client
pnpm exec prisma generate

# 2. Jalankan migrasi skema ke PostgreSQL
pnpm exec prisma migrate dev

# 3. Isi data awal (seeding)
pnpm exec prisma db seed
```

### 5. Menjalankan Server Development
Jalankan server NestJS dalam mode *watch*:

```bash
pnpm run start:dev
```

Server API akan berjalan di `http://localhost:3001`.

---

## Panduan Menjalankan Frontend (`frontend`)

### 1. Prasyarat
- **Node.js** (v20+)
- **pnpm**

### 2. Instalasi Dependensi
Buka terminal baru, masuk ke direktori `frontend`, lalu pasang dependensi:

```bash
cd frontend
pnpm install
```

### 3. Konfigurasi & Menjalankan Server Development
Secara default, frontend berkomunikasi langsung ke backend lokal pada `http://localhost:3001` (pastikan server backend sudah berjalan). Jika Anda menambahkan variabel lingkungan kustom seperti `VITE_API_URL`, simpan pada berkas `.env.local` di dalam folder `frontend/`.

Jalankan server development Vite:

```bash
pnpm dev
```

Aplikasi frontend dapat diakses melalui browser di `http://localhost:5173`.

---

## Author

- **Author:** Surya Pradipta
- **Program Studi:** Rekayasa Perangkat Lunak, Telkom University Purwokerto
