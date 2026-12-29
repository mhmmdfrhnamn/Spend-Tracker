# PRD: Aplikasi Catatan Pengeluaran Pribadi

## 1. Overview & Problem Statement
Aplikasi web untuk mencatat pengeluaran harian pribadi secara cepat dan memantau total pengeluaran per bulan. Dengan akun pribadi, pengguna bisa menyimpan data pengeluarannya secara aman, terpisah dari pengguna lain, dan mengaksesnya kapan saja dari HP maupun laptop tanpa ribet membuka spreadsheet.

## 2. Target Pengguna
- **Pengguna Pribadi (Single Role):** Setiap pengguna dapat mendaftar akun sendiri untuk mengelola catatan pengeluarannya secara privat.
- Tidak ada pembagian peran (*multi-role*), tidak ada panel admin, dan tidak ada fitur berbagi data antar akun.

## 3. Ruang Lingkup (Scope)

### In-Scope (Dikerjakan pada MVP ini)
- Autentikasi akun pribadi: **Daftar (Register)**, **Masuk (Login)**, dan **Keluar (Logout)** menggunakan email & password.
- Isolasi data: setiap pengguna hanya dapat melihat dan mengelola data pengeluarannya sendiri.
- Menambahkan, melihat, mengedit, dan menghapus catatan pengeluaran (CRUD).
- Memfilter daftar pengeluaran berdasarkan **bulan/tahun** dan **kategori**.
- Menampilkan ringkasan pengeluaran pada bulan terpilih (total nominal, jumlah transaksi, dan total per kategori).
- Pengaturan tampilan **Light Mode & Dark Mode** (tombol *toggle*).

### Out-of-Scope (TIDAK Dikerjakan pada MVP ini)
- Pencatatan pendapatan / pemasukan (*income*) atau perhitungan saldo bersih.
- *Multi-role* (Admin/Staff) dan kolaborasi/berbagi catatan antar pengguna.
- Login pihak ketiga (Google OAuth, GitHub, dll.) dan fitur reset/lupa password via email.
- Fitur target anggaran (*budgeting*), pengingat (*reminder*), atau notifikasi.
- Multi-mata uang (hanya menggunakan Rupiah / IDR).
- Ekspor/impor data (CSV, Excel, PDF) dan upload foto struk.
- Kustomisasi daftar kategori oleh pengguna.

## 4. Fitur & User Stories (Functional Requirements)

### F1: Autentikasi (Daftar, Login, Logout)
> Sebagai pengguna, saya ingin mendaftar dan masuk dengan akun pribadi agar data pengeluaran saya tersimpan aman dan tidak tercampur dengan pengguna lain.

**Data yang diinput:**
- **Daftar:** Nama *(wajib)*, Email *(wajib, unik)*, Password *(wajib, minimal 8 karakter)*.
- **Login:** Email *(wajib)* dan Password *(wajib)*.
- **Logout:** Tombol keluar untuk mengakhiri sesi aktif dan kembali ke halaman login.

### F2: Tambah Pengeluaran
> Sebagai pengguna yang sudah login, saya ingin menambahkan catatan pengeluaran baru dengan cepat agar semua transaksi harian saya terdokumentasi.

**Data yang diinput:**
- **Nominal** *(wajib)*: Angka bulat dalam Rupiah (contoh: `25000`).
- **Kategori** *(wajib)*: Pilihan tetap (*fixed options*): `Makan & Minum`, `Transport`, `Tagihan`, `Belanja`, `Hiburan`, `Lainnya`.
- **Tanggal** *(wajib)*: Tanggal transaksi, default otomatis terisi tanggal hari ini.
- **Catatan** *(opsional)*: Keterangan singkat transaksi (contoh: "Kopi susu & roti").

### F3: Daftar & Filter Pengeluaran
> Sebagai pengguna, saya ingin melihat daftar pengeluaran dan menyaringnya berdasarkan bulan atau kategori agar mudah melacak ke mana uang saya pergi.

**Perilaku utama:**
- Default menampilkan pengeluaran milik pengguna pada **bulan berjalan**, diurutkan dari tanggal terbaru ke terlama.
- Tersedia filter **Bulan & Tahun** serta filter **Kategori** (default: `Semua Kategori`).
- Setiap baris transaksi menampilkan: tanggal, kategori, catatan (jika ada), dan nominal dalam format Rupiah.

### F4: Edit & Hapus Pengeluaran
> Sebagai pengguna, saya ingin mengubah atau menghapus transaksi jika ada salah ketik agar catatan saya tetap akurat.

**Perilaku utama:**
- Membuka form edit dengan data transaksi lama sudah terisi otomatis.
- Menghapus transaksi dengan dialog konfirmasi singkat sebelum data benar-benar terhapus.

### F5: Ringkasan Pengeluaran Bulanan
> Sebagai pengguna, saya ingin melihat total pengeluaran saya di bulan yang sedang dipilih agar langsung tahu seberapa besar pengeluaran saya.

**Perilaku utama:**
- Menampilkan **Total Pengeluaran** (dalam Rupiah) dan **Total Jumlah Transaksi** sesuai bulan yang dipilih.
- Menampilkan rincian total pengeluaran per kategori yang memiliki transaksi di bulan tersebut.
- Angka ringkasan otomatis ikut ter-update setiap kali ada transaksi baru, diubah, atau dihapus.

### F6: Mode Tampilan (Light Mode & Dark Mode)
> Sebagai pengguna, saya ingin mengganti tampilan antara terang dan gelap agar nyaman dilihat di berbagai kondisi cahaya.

**Perilaku utama:**
- Tersedia tombol *toggle* Light/Dark Mode yang mudah diakses di navigasi utama (termasuk di halaman login/daftar).
- Pilihan mode terakhir pengguna tetap tersimpan saat halaman di-refresh atau dibuka kembali di browser yang sama.

## 5. Acceptance Criteria & Edge Cases

### Autentikasi & Isolasi Data (F1)
- Pengguna yang belum login dan mencoba mengakses halaman utama/dashboard otomatis diarahkan (*redirect*) ke halaman login.
- Pendaftaran gagal dengan pesan error jelas jika format email tidak valid, email sudah terdaftar, atau password kurang dari 8 karakter.
- Login gagal menampilkan pesan umum yang aman (contoh: *"Email atau password salah"*) tanpa membocorkan apakah email terdaftar atau tidak.
- Pengguna A tidak boleh bisa melihat, mengedit, atau menghapus transaksi milik Pengguna B dalam kondisi apa pun.
- Sesi login tetap bertahan saat halaman di-refresh, dan langsung berakhir saat pengguna klik Logout.

### Validasi Input Transaksi (F2 & F4)
- Nominal tidak boleh kosong, `0`, bernilai negatif, atau berisi karakter selain angka.
- Kategori wajib dipilih dari daftar yang tersedia; tanggal wajib diisi dan valid.
- Catatan bersifat opsional, maksimal **150 karakter**.

### Tampilan, Dark Mode & Edge Cases (F3, F4, F5, F6)
- Setelah transaksi ditambahkan, diubah, atau dihapus, daftar transaksi dan angka ringkasan langsung ter-update tanpa perlu *refresh* manual.
- Sebelum menghapus transaksi, sistem wajib menampilkan dialog konfirmasi.
- **Empty State:** Jika belum ada transaksi di periode/kategori yang dipilih, tampilkan pesan ramah (*"Belum ada pengeluaran di periode ini"*) disertai tombol tambah pengeluaran.
- **Dark Mode:** Seluruh komponen (kartu, teks, input form, tombol, modal konfirmasi) wajib tetap memiliki kontras yang jelas dan mudah dibaca baik di Light Mode maupun Dark Mode.
- **Nominal Besar:** Layout tetap rapi meski nominal mencapai puluhan juta (`Rp 15.000.000`).

## 6. Non-Functional Requirements
- **Keamanan Dasar:** Password pengguna tidak boleh disimpan dalam bentuk teks biasa (*plaintext*) dan harus dienkripsi/di-hash.
- **Bahasa:** Seluruh label, tombol, pesan error, dan format tanggal menggunakan **Bahasa Indonesia** (contoh: `29 Des 2026`).
- **Format Mata Uang:** Seluruh nominal ditampilkan dalam format Rupiah dengan pemisah ribuan titik (`Rp 25.000`, tanpa desimal `,00`).
- **Responsiveness:** Antarmuka wajib nyaman digunakan di layar HP (*mobile-friendly*) maupun desktop.
- **Persistensi Data:** Seluruh data akun dan transaksi tersimpan di penyimpanan persisten sehingga tetap ada meski diakses dari perangkat berbeda setelah login.

## 7. Definition of Done
- Seluruh fitur **In-Scope** (F1–F6) berjalan sesuai **Acceptance Criteria**.
- Tidak ada fitur dari bagian **Out-of-Scope** yang ikut dibuat.
- Isolasi data antar akun, validasi input, *empty state*, dan kontras Light/Dark Mode sudah diuji dan bebas error.