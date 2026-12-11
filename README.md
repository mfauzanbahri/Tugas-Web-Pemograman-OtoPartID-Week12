# OtoPartID – Fullstack (Bab 12: Testing + Optimisasi Performa)

Muhammad Fauzan Bahri · 103022400011 · SE4804

OtoPartID adalah aplikasi katalog dan pembanding harga sparepart kendaraan yang melanjutkan proyek fullstack (React + Vite di frontend, NestJS + Prisma + PostgreSQL dengan JWT Auth di backend).
Pada **Bab 12**, fokus pengembangan adalah menambahkan **unit test** pada fungsi JavaScript murni memakai **Vitest** (pola Arrange-Act-Assert) serta melakukan **audit dan optimisasi performa frontend** menggunakan Chrome Lighthouse.

## Struktur repository

```
backend/           API NestJS + Prisma + PostgreSQL + JWT Auth (port 3000)
frontend/          Aplikasi React + Vite + Vitest (port 5173)
docs/screenshots/  Screenshot hasil unit test, audit Lighthouse, desktop, dan mobile
```

## Cara menjalankan

```bash
# Menjalankan unit test frontend (Vitest)
cd frontend
npm install
npm test

# Menjalankan aplikasi frontend
npm run dev
```

*(Untuk menjalankan backend NestJS + PostgreSQL beserta autentikasi JWT, lihat konfigurasi di `backend/.env.example`, lalu jalankan `npm install`, `npx prisma migrate dev`, `npx prisma db seed`, dan `npm run start:dev` di folder `backend/`.)*

---

## 1. Unit Testing Fungsi JavaScript Murni (Vitest)

Tiga fungsi murni dipilih dari `frontend/src/utils/sparepartLogic.js` dan diuji di `frontend/src/utils/sparepartLogic.test.js` memakai **Vitest** dengan pola **Arrange-Act-Assert** (5 test case per fungsi, total **15 test case**).

### Kontrak fungsi

1. **`validasiFormSparepart(form)`**
   - **Seharusnya:** Memvalidasi field form tambah/ubah sparepart (`nama`, `merek`, `kategori`, `kendaraan`, `harga`, `toko`), memangkas spasi di awal/akhir, mengonversi `harga` menjadi bilangan bulat, dan mengembalikan `{ valid: true, pesan: '', data }`.
   - **Tidak seharusnya:** Meloloskan input kosong/spasi saja, `nama` kurang dari 3 atau lebih dari 100 karakter, kategori di luar daftar yang diizinkan, `harga` nol/negatif/desimal/bukan angka, atau mengubah objek `form` asli.

2. **`hitungRingkasanSparepart(daftar)`**
   - **Seharusnya:** Menghitung statistik katalog `{ total, termurah, rataRata, jumlahKategori }` secara akurat dengan rata-rata dibulatkan ke bilangan bulat terdekat.
   - **Tidak seharusnya:** Mengembalikan `NaN` atau `Infinity`, atau melempar error saat menerima daftar kosong (`[]`), input bukan array (`null`/`undefined`), maupun item dengan harga tidak valid.

3. **`filterSparepart(daftar, { kataKunci, kategori, hanyaTersedia })`**
   - **Seharusnya:** Menyaring daftar sparepart secara *case-insensitive* pada `nama`, `merek`, `kendaraan`, dan `toko`, dikombinasikan dengan filter kategori serta status ketersediaan stok, dan mengembalikan array baru tanpa memutasi array input.
   - **Tidak seharusnya:** Gagal karena perbedaan huruf besar/kecil atau spasi berlebih, memutasi array asal, atau crash saat menerima input daftar bukan array.

### Hasil run unit test (15/15 lulus)

![Hasil unit test Vitest](docs/screenshots/unit-test-vitest.png)

---

## 2. Audit Performa (Lighthouse) dan Optimisasi

### Kondisi sebelum optimisasi

Audit Lighthouse dijalankan pada build production (`vite preview`) halaman utama OtoPartID dengan 24 item katalog:
- **Skor:** Performance **100**, Accessibility **100**, Best Practices **96**, SEO **82**
- **Metrik utama:** FCP **1,5 s**, LCP **1,5 s**, Speed Index **1,5 s**, TBT **0 ms**, CLS **0**, Total elemen DOM **575 elemen** (`div.daftar-grid` merender 24 kartu sekaligus)
- **Rekomendasi teratas Lighthouse:**
  1. **Render-blocking requests** — stylesheet Google Fonts memblokir render awal (estimasi penghematan **850 ms**).
  2. **Browser errors were logged to the console** — pemanggilan fetch backend otomatis saat mode preview tanpa server aktif menurunkan Best Practices ke 96.
  3. **Document does not have a meta description** & `robots.txt` belum tersedia (menurunkan skor SEO ke 82).

![Audit Lighthouse sebelum optimisasi](docs/screenshots/lighthouse-sebelum.png)

### Optimisasi yang diterapkan

1. **Menghindari render ulang berlebihan di React** (`App.jsx`, `RingkasanSparepart.jsx`, `KartuSparepart.jsx`, `DaftarSparepart.jsx`):
   - Membungkus perhitungan `filterSparepart`, potongan pagination, dan `hitungRingkasanSparepart` dengan `useMemo`.
   - Membungkus handler (`simpanSparepart`, `hapusDariDaftar`, `mulaiEdit`, `batalEdit`, `muatLebihBanyak`) dengan `useCallback`, serta komponen kartu dan ringkasan dengan `React.memo` dan `key={sparepart.id}` yang stabil.
2. **Debouncing pada input pencarian** (`frontend/src/hooks/useDebounce.js`):
   - Menunda eksekusi penyaringan selama **300 ms** setelah pengguna berhenti mengetik agar `filterSparepart` tidak berjalan pada setiap ketikan tombol.
3. **Pagination / "Muat lebih banyak"** (`App.jsx` & `DaftarSparepart.jsx`):
   - Merender **6 kartu awal** alih-alih seluruh 24 kartu sekaligus ke DOM, disertai tombol **Muat lebih banyak** untuk menampilkan 6 item berikutnya secara bertahap.
4. **Optimisasi resource render-blocking & code splitting** (`index.html`, `App.jsx`, `public/robots.txt`):
   - Memuat Google Fonts secara non-blocking (`rel="preload"` + `media="print" onload="this.media='all'"`), memisahkan komponen `TokoRekanan` memakai `React.lazy` + `Suspense`, serta menambahkan `<meta name="description">` dan `robots.txt`.

### Perbandingan sebelum vs sesudah optimisasi

| Metrik Lighthouse | Sebelum | Sesudah | Perubahan |
|---|---:|---:|---|
| Performance | 100 | 100 | Tetap maksimal |
| Accessibility | 100 | 100 | Tetap maksimal |
| Best Practices | 96 | **100** | +4 |
| SEO | 82 | **100** | +18 |
| First Contentful Paint (FCP) | 1,5 s | **0,8 s** | Lebih cepat 47% |
| Largest Contentful Paint (LCP) | 1,5 s | **0,8 s** | Lebih cepat 47% |
| Speed Index | 1,5 s | **0,8 s** | Lebih cepat 47% |
| Estimasi render-blocking | 850 ms | **60 ms** | Turun 93% |
| Total elemen DOM awal | 575 | **308** | Berkurang 46% |

![Audit Lighthouse sesudah optimisasi](docs/screenshots/lighthouse-sesudah.png)

**Kenapa perubahan ini berdampak:** Menghilangkan stylesheet Google Fonts yang memblokir render membuat browser langsung menggambar konten utama sehingga FCP, LCP, dan Speed Index turun dari **1,5 s menjadi 0,8 s**. Di sisi runtime React, pagination **Muat lebih banyak** memangkas hampir separuh node DOM awal (575 → 308), sedangkan kombinasi `useDebounce`, `useMemo`, `useCallback`, dan `React.memo` mencegah eksekusi ulang filter serta re-render kartu yang tidak berubah saat pengguna mengetik di kolom pencarian.

---

## 3. Tampilan Aplikasi (Desktop & Mobile)

### Tampilan Desktop

![Tampilan Desktop OtoPartID](docs/screenshots/tampilan-desktop.png)

### Tampilan Mobile

![Tampilan Mobile OtoPartID](docs/screenshots/tampilan-mobile.png)
