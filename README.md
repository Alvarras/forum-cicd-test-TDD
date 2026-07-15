# Forum API - Menjadi Back-End Developer Expert dengan JavaScript

Proyek ini adalah submission untuk kelas **Menjadi Back-End Developer Expert dengan JavaScript** di Dicoding. Proyek ini mengimplementasikan sistem Forum API menggunakan **Node.js**, **Express**, dan **PostgreSQL** dengan menerapkan **Clean Architecture** serta **Test-Driven Development (TDD)** dengan cakupan pengujian 100%.

---

## 🚀 Fitur & Kriteria Submission (Target: Bintang 5)

### 📌 Kriteria Utama (Wajib)

#### 1. Registrasi & Autentikasi Pengguna (Bawaan Starter Project)
* `POST /users` - Registrasi pengguna baru.
* `POST /authentications` - Login (menghasilkan Access Token & Refresh Token).
* `PUT /authentications` - Memperbarui Access Token menggunakan Refresh Token.
* `DELETE /authentications` - Logout.

#### 2. Kriteria 1: Menambahkan Thread
* **Route:** `POST /threads`
* **Payload:** `{ "title": "string", "body": "string" }`
* **Ketentuan:** * Membutuhkan Authentication (Access Token).
    * Mengembalikan status `201` dan data `addedThread` jika berhasil.
    * Mengembalikan status `400` jika properti payload tidak lengkap/tidak sesuai.

#### 3. Kriteria 2: Menambahkan Komentar pada Thread
* **Route:** `POST /threads/{threadId}/comments`
* **Payload:** `{ "content": "string" }`
* **Ketentuan:** * Membutuhkan Authentication (Access Token).
    * Mengembalikan status `401` jika tidak menyertakan token autentikasi yang valid.
    * Mengembalikan status `404` jika `threadId` tidak ditemukan di database.
    * Mengembalikan status `400` jika payload kosong/tidak sesuai format.

#### 4. Kriteria 3: Menghapus Komentar pada Thread (Soft Delete)
* **Route:** `DELETE /threads/{threadId}/comments/{commentId}`
* **Ketentuan:** * Membutuhkan Authentication (Access Token).
    * Hanya bisa dihapus oleh **pemilik komentar** (jika bukan pemilik, kembalikan `403 Forbidden`).
    * Mengembalikan `404` jika thread atau komentar tidak ditemukan.
    * Menerapkan **Soft Delete** menggunakan kolom indikator (misal: `is_delete = true`).

#### 5. Kriteria 4: Melihat Detail Thread
* **Route:** `GET /threads/{threadId}`
* **Ketentuan:**
    * **Resource Terbuka** (tidak membutuhkan access token).
    * Menampilkan detail thread beserta seluruh daftar komentarnya secara *ascending* (ASC) berdasarkan waktu dibuat.
    * Komentar yang sudah di-soft delete harus menampilkan konten: `**komentar telah dihapus**`.

#### 6. Kriteria 5 & 6: Automation Testing & Clean Architecture
* **Clean Architecture:** Struktur kode wajib terbagi menjadi 4 layer:
    1.  `Entities`: Model bisnis inti (struktur data/validasi payload).
    2.  `Use Cases`: Alur bisnis logika aplikasi.
    3.  `Interface Adapters`: Penghubung (Repository DB dan Handler/Controller HTTP).
    4.  `Frameworks & Drivers`: Lapisan terluar (Express Server, Database Postgres, dsb).
* **Automation Testing:** * **Unit Testing:** Diwajibkan pada layer *Entities* dan *Use Cases*.
    * **Integration Testing:** Diwajibkan pada layer *Repository* untuk menguji interaksi ke database.

---

### ⭐ Kriteria Opsional & Improvisasi (Syarat Nilai Maksimal / Bintang 5)

Untuk mendapatkan nilai sempurna, proyek ini telah mengimplementasikan seluruh saran berikut:

* **Fitur Balasan Komentar (Replies):**
    * `POST /threads/{threadId}/comments/{commentId}/replies` - Menambahkan balasan (Restricted, `201`).
    * `DELETE /threads/{threadId}/comments/{commentId}/replies/{replyId}` - Menghapus balasan secara soft delete (Hanya pemilik balasan, `203` -> `403` jika bukan pemilik).
    * Balasan yang dihapus akan menampilkan konten `**balasan telah dihapus**` pada detail thread, terurut secara *ascending*.
* **Functional Test / Server Test:** Melakukan pengujian menyeluruh pada level HTTP server (`Express`) untuk resource thread, comment, dan replies menggunakan `supertest` atau sejenisnya.
* **100% Test Coverage:** Menjamin seluruh baris kode, cabang (*branches*), dan fungsi teruji sepenuhnya.
* **Clean Code & Style Guide:** Mematuhi standarisasi gaya penulisan kode yang konsisten (ESLint).

---

## 🛠️ Persiapan dan Menjalankan Proyek

### 1. Environment Variables Configuration
Buat berkas `.env` pada root directory dan sesuaikan konfigurasinya:

```env
# Server configuration
HOST=localhost
PORT=5000

# PostgreSQL Configuration (Production/Development)
PGUSER=developer
PGHOST=localhost
PGPASSWORD=supersecretpassword
PGDATABASE=forumapi
PGPORT=5432

# PostgreSQL Configuration (Testing)
PGUSER_TEST=developer
PGHOST_TEST=localhost
PGPASSWORD_TEST=supersecretpassword
PGDATABASE_TEST=forumapi_test
PGPORT_TEST=5432

# JWT Token Access
ACCESS_TOKEN_KEY=kunci_rahasia_access_token_anda
REFRESH_TOKEN_KEY=kunci_rahasia_refresh_token_anda
ACCCESS_TOKEN_AGE=3600
```

### 2. Database Migration

Pastikan Anda membuat dua database di PostgreSQL (`forumapi` dan `forumapi_test`), lalu jalankan migrasi database:

```bash
# Menjalankan migrasi untuk database utama
npm run migrate up

# Menjalankan migrasi untuk database testing
npm run migrate:test up
```

### 3. Perintah Skrip (Scripts)

Gunakan perintah di bawah ini untuk menjalankan atau menguji aplikasi:

* **Menjalankan Aplikasi (Mode Development):**
```bash
npm run start:dev
```

* **Menjalankan Seluruh Pengujian (Unit, Integration, Functional):**
```bash
npm run test
```

* **Melihat Presentase Test Coverage:**
```bash
npm run test:coverage
```

---

## 📇 Pengujian dengan Postman

1. Impor file berkas `Forum API V1 Postman Collection.json` dan `Environment Test.json` ke aplikasi Postman Anda.
2. Pilih environment yang sesuai di pojok kanan atas Postman.
3. Gunakan **Collection Runner** untuk menguji seluruh request secara otomatis dan berurutan agar tidak terjadi eror akibat data *miss-match*.
4. *Tips:* Jika pengujian Postman gagal padahal logika sudah benar, bersihkan database testing Anda menggunakan perintah psql `TRUNCATE` karena kemungkinan ada data sisa pengujian sebelumnya yang kotor.
