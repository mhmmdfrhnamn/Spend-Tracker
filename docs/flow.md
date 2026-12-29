# Flow: Aplikasi Catatan Pengeluaran Pribadi

## 1. Peta Halaman & Aturan Akses (Route Guard)
Aplikasi hanya memiliki 3 halaman utama (ditambah modal/dialog di dalam Dashboard):
- `/login` — Halaman Masuk (Publik)
- `/register` — Halaman Daftar Akun Baru (Publik)
- `/` (Dashboard) — Halaman Utama berisi Ringkasan, Filter, dan Daftar Pengeluaran (Terproteksi / Wajib Login)

**Aturan Redirect:**
- Jika pengguna **belum login** mengakses `/`, sistem otomatis mengarahkan ke `/login`.
- Jika pengguna **sudah login** mengakses `/login` atau `/register`, sistem otomatis mengarahkan ke `/`.

## 2. Diagram Alur Utama (Autentikasi & Dashboard)

```mermaid
flowchart TD
    A["Buka Aplikasi"] --> B{"Sudah Login?"}
    B -- "Tidak" --> C["Halaman /login"]
    C --> D{"Punya Akun?"}
    D -- "Belum" --> E["Halaman /register"]
    E --> F{"Validasi & Daftar OK?"}
    F -- "Gagal" --> E
    F -- "Berhasil" --> G["Auto-Login & Masuk Dashboard (/)"]
    D -- "Sudah" --> H{"Validasi & Login OK?"}
    H -- "Gagal" --> C
    H -- "Berhasil" --> G
    B -- "Ya" --> G
    G --> I["Tampilkan Ringkasan & Daftar Bulan Ini"]
```

## 3. Alur Fitur Pengeluaran di Dashboard (F2–F5)

```mermaid
flowchart TD
    D["Dashboard (/)"] --> F["Ubah Filter Bulan/Tahun atau Kategori"]
    F --> API1["GET /api/expenses?month=YYYY-MM&category=..."]
    API1 --> R["Update Ringkasan & Daftar Transaksi"]

    D --> T["Klik 'Tambah Pengeluaran'"]
    T --> M1["Buka Modal Form (Default Tanggal Hari Ini)"]
    M1 --> V1{"Validasi Zod OK?"}
    V1 -- "Gagal" --> M1
    V1 -- "Berhasil" --> API2["POST /api/expenses"]
    API2 --> R

    D --> E["Klik 'Edit' pada Transaksi"]
    E --> M2["Buka Modal Form (Terisi Data Lama)"]
    M2 --> V2{"Validasi Zod OK?"}
    V2 -- "Gagal" --> M2
    V2 -- "Berhasil" --> API3["PATCH /api/expenses/[id]"]
    API3 --> R

    D --> H["Klik 'Hapus' pada Transaksi"]
    H --> M3["Buka Modal Konfirmasi Hapus"]
    M3 -- "Batal" --> D
    M3 -- "Konfirmasi Hapus" --> API4["DELETE /api/expenses/[id]"]
    API4 --> R
```

## 4. Alur Mode Tampilan Light & Dark Mode (F6)
- Tombol *toggle* Light/Dark Mode tersedia di header Dashboard, halaman `/login`, dan halaman `/register`.
- Saat halaman pertama kali dimuat, aplikasi membaca preferensi dari `localStorage` (default: mengikuti preferensi sistem atau Light Mode jika belum tersimpan) dan langsung menerapkan class `dark` pada elemen `<html>` sebelum render agar tidak terjadi kedipan (*flash*).
- Saat pengguna mengklik *toggle*, mode langsung berubah dan preferensi baru disimpan ke `localStorage`.

## 5. Penanganan State & Error UI
- **Loading State:** Menampilkan indikator memuat (*skeleton* atau teks *"Memuat data..."*) saat mengambil data pengeluaran, serta menonaktifkan tombol submit (*"Menyimpan..."*, *"Memproses..."*) untuk mencegah pengiriman ganda.
- **Empty State:** Jika tidak ada transaksi pada bulan/kategori yang dipilih, tampilkan pesan ramah *"Belum ada pengeluaran di periode ini"* disertai tombol **Tambah Pengeluaran**.
- **Error Validasi Input:** Tampilkan pesan error spesifik di bawah masing-masing field dalam Bahasa Indonesia (contoh: *"Nominal harus lebih dari 0"*, *"Password minimal 8 karakter"*, *"Catatan maksimal 150 karakter"*).
- **Error Autentikasi:**
  - Login gagal menampilkan pesan umum *"Email atau password salah"*.
  - Register dengan email yang sudah ada menampilkan *"Email sudah terdaftar"*.
  - Jika API mengembalikan status `401 Unauthorized` (sesi habis/tidak valid), pengguna langsung diarahkan ke `/login`.
- **Error Jaringan / Server:** Tampilkan banner/notifikasi error dalam Bahasa Indonesia (*"Terjadi kesalahan pada server. Silakan coba lagi."*) tanpa menghilangkan input form pengguna.
