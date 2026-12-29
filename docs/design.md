# Design: Aplikasi Catatan Pengeluaran Pribadi

## 1. Tech Stack & Arsitektur
- **Framework Full-Stack:** Next.js (App Router) dengan TypeScript.
- **Styling & Dark Mode:** Tailwind CSS menggunakan strategi `class` (`darkMode: 'class'`).
- **Database & ORM:** SQLite (lokal, file `dev.db`) dengan Prisma ORM agar mudah dijalankan tanpa setup server database terpisah.
- **Validasi Input:** `zod` (dipakai di sisi client maupun server API).
- **Autentikasi:** Session JWT menggunakan `jose` yang disimpan dalam **HttpOnly Cookie** (`SameSite=Lax`, durasi 7 hari), dengan *password hashing* menggunakan `bcryptjs` (cost factor 10).
- **Ikon UI:** `lucide-react`.
- **Arsitektur:** Monolitik full-stack berbasis Route Handlers (`/api/*`) + Server/Client Components.

## 2. Skema Database (Prisma)
Hanya terdapat 2 model utama: `User` dan `Expense`.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "sqlite"
  url      = env("DATABASE_URL")
}

model User {
  id           String    @id @default(cuid())
  name         String
  email        String    @unique
  passwordHash String
  createdAt    DateTime  @default(now())
  expenses     Expense[]
}

model Expense {
  id        String   @id @default(cuid())
  userId    String
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  amount    Int      // Nominal bulat dalam Rupiah (> 0)
  category  String   // Nilai valid: Makan & Minum | Transport | Tagihan | Belanja | Hiburan | Lainnya
  date      DateTime // Tanggal transaksi
  note      String?  // Opsional, maks 150 karakter
  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([userId, date])
}
```

## 3. Kontrak API (Route Handlers)

Seluruh endpoint berada di `src/app/api/`, menggunakan format JSON, dan pesan error berbahasa Indonesia.

### 3.1 Autentikasi (`/api/auth/*`)
| Method | Endpoint | Deskripsi | Request Body | Response Sukses | Error Umum |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Daftar akun baru & auto-login (set HttpOnly Cookie) | `{ name, email, password }` | `201`: `{ user: { id, name, email } }` | `400` (validasi), `409` (email sudah terdaftar) |
| `POST` | `/api/auth/login` | Masuk akun & set HttpOnly Cookie | `{ email, password }` | `200`: `{ user: { id, name, email } }` | `400` (validasi), `401` (*"Email atau password salah"*) |
| `POST` | `/api/auth/logout` | Hapus HttpOnly Cookie sesi | — | `200`: `{ message: "Berhasil keluar" }` | — |
| `GET` | `/api/auth/me` | Ambil profil pengguna yang sedang login | — | `200`: `{ user: { id, name, email } }` | `401` (belum login / sesi tidak valid) |

> **Aturan Keamanan Auth:** Field `passwordHash` **tidak pernah** disertakan dalam response API mana pun.

### 3.2 Pengeluaran (`/api/expenses/*`)
Semua endpoint di bawah ini **wajib autentikasi** (`401` jika tidak ada sesi valid) dan **wajib memfilter `userId`** milik pengguna yang sedang login.

| Method | Endpoint | Deskripsi | Parameter / Body | Response Sukses | Error Umum |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/expenses` | Daftar & ringkasan pengeluaran | Query: `month=YYYY-MM` (default bulan ini), `category` (opsional, default semua) | `200`: `{ expenses: Expense[], summary: { totalAmount: number, totalCount: number, byCategory: { category: string, total: number, count: number }[] } }` | `400` (format query tidak valid), `401` |
| `POST` | `/api/expenses` | Tambah pengeluaran baru | `{ amount, category, date, note? }` | `201`: `{ expense: Expense }` | `400` (validasi), `401` |
| `PATCH` | `/api/expenses/[id]` | Edit pengeluaran milik user | `{ amount, category, date, note? }` | `200`: `{ expense: Expense }` | `400` (validasi), `401`, `404` (tidak ditemukan / bukan milik user) |
| `DELETE` | `/api/expenses/[id]` | Hapus pengeluaran milik user | — | `200`: `{ message: "Pengeluaran berhasil dihapus" }` | `401`, `404` (tidak ditemukan / bukan milik user) |

> **Catatan Ringkasan (`summary`):** Ringkasan bulanan (`totalAmount`, `totalCount`, `byCategory`) dihitung berdasarkan seluruh transaksi pengguna pada **bulan terpilih** (`month=YYYY-MM`) sehingga pengguna tetap melihat gambaran total pengeluaran bulan tersebut meski daftar sedang difilter per kategori (atau sesuai bulan terpilih). Hanya kategori yang memiliki minimal 1 transaksi di bulan tersebut yang ditampilkan di `byCategory`.

### 3.3 Format Error Response Standar
```json
{
  "error": "Pesan error singkat dalam Bahasa Indonesia",
  "fieldErrors": {
    "amount": ["Nominal harus berupa angka bulat lebih dari 0"]
  }
}
```

## 4. Format Data, Kategori & Validasi
- **Kategori Tetap (`src/lib/constants.ts`):**
  `Makan & Minum`, `Transport`, `Tagihan`, `Belanja`, `Hiburan`, `Lainnya`.
- **Helper Formatting (`src/lib/format.ts`):**
  - `formatRupiah(amount: number): string` → Menggunakan pemisah ribuan titik tanpa desimal (contoh: `25000` → `Rp 25.000`, `15000000` → `Rp 15.000.000`).
  - `formatDateID(date: Date | string): string` → Format tanggal Bahasa Indonesia singkat (contoh: `29 Des 2026`).
  - `formatMonthYearID(monthKey: string): string` → Format label bulan & tahun (contoh: `2026-12` → `Desember 2026`).
- **Validasi Input (`src/lib/validations.ts`):**
  - **Register:** `name` (string, min 1, maks 100), `email` (format email valid, lowercase & trim), `password` (min 8 karakter).
  - **Login:** `email` (format email valid), `password` (wajib diisi).
  - **Expense:** `amount` (integer `> 0`), `category` (enum 6 kategori tetap), `date` (string tanggal valid `YYYY-MM-DD`), `note` (string opsional, maks 150 karakter).

## 5. Panduan Light & Dark Mode
- **Mekanisme:** Menggunakan class `dark` pada elemen `<html>`.
- **Persistensi:** Disimpan di `localStorage` dengan key `spend-tracker-theme` (`"light"` atau `"dark"`).
- **Anti-Flicker:** Menambahkan inline `<script>` ringan di `<head>` pada `src/app/layout.tsx` untuk membaca `localStorage` dan langsung memasang class `dark` sebelum hidrasi React.
- **Standar Kontras & Token Warna (Tailwind):**
  - **Latar halaman:** `bg-slate-50 dark:bg-slate-950`
  - **Kartu / Modal / Surface:** `bg-white dark:bg-slate-900` dengan border `border-slate-200 dark:border-slate-800`
  - **Teks utama:** `text-slate-900 dark:text-slate-100`
  - **Teks sekunder:** `text-slate-600 dark:text-slate-400`
  - **Input form:** `bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`
  - **Aksi utama:** `bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-500 dark:hover:bg-emerald-600 text-white`
  - **Aksi hapus (danger):** `bg-rose-600 hover:bg-rose-700 text-white`
