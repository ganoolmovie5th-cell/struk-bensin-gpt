# Struk Bensin

Editor struk BBM berbahasa Indonesia, dengan login administrator, pratinjau langsung, dan cetak thermal 58 mm (opsional 80 mm). Aplikasi mandiri; bukan situs resmi Pertamina. Isi hanya transaksi yang benar dan berhak Anda kelola.

## Menjalankan lokal

Gunakan Node.js 22. Tidak memerlukan dependency tambahan.

```sh
cp .env.example .env.local
# Isi ADMIN_PASSWORD dan SESSION_SECRET di .env.local
npm run dev
```

Buka http://localhost:3000. Username default `administrator`. Password tidak disimpan di Git. Salinan lokal yang disiapkan memiliki `.env.local` sesuai kredensial pemilik.

## Deploy ke Vercel

1. Import repository `ganoolmovie5th-cell/struk-bensin-gpt`, branch `main`.
2. Framework preset **Other**, root directory repository, Node.js **22.x**. Build `npm run build`, output `public` (sudah diatur di `vercel.json`).
3. Tambahkan environment variables di Vercel sebelum deploy:
   - `ADMIN_USERNAME`: `administrator`
   - `ADMIN_PASSWORD`: password yang diberikan pemilik; minimum 12 karakter.
   - `SESSION_SECRET`: nilai acak minimum 32 karakter. Buat dengan `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - `SITE_URL`: `https://struk-bensin.web.id`
4. Deploy, lalu tambahkan domain `struk-bensin.web.id` pada pengaturan Domains. Ikuti record DNS yang ditampilkan Vercel untuk domain tersebut.
5. Aktifkan rate limiting Vercel Firewall untuk POST `/api/login` (misalnya 5 percobaan / 15 menit per IP). Limiter aplikasi hanya berlaku per instance, bukan global.
6. Uji login pada domain produksi dan cetak satu struk percobaan. Jika mengganti environment variables, lakukan redeploy.

Login dan logout menerima kedua domain resmi HTTPS: `struk-bensin.web.id` dan `www.struk-bensin.web.id`, termasuk jika `SITE_URL` diakhiri garis miring. Domain lain tetap ditolak kecuali dikonfigurasi secara eksplisit. Login pada URL deployment Vercel juga didukung melalui `VERCEL_URL`. Alias tambahan perlu dijadikan `SITE_URL` agar pemeriksaan Origin mengizinkannya. Sitemap dan canonical memakai domain utama yang diminta.

Referensi: [Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js), [konfigurasi proyek](https://vercel.com/docs/project-configuration).

## Cetak 58 mm

Pilih printer thermal dan ukuran kertas 58 mm pada driver, skala 100%, margin 0, serta matikan header/footer browser. Aplikasi menghitung tinggi halaman dari konten. Jika driver mengabaikan ukuran CSS, pilih panjang kertas yang cukup di driver. Gunakan ukuran huruf 10–12 px untuk kalibrasi. Tombol cetak juga mendukung Save as PDF browser.

Seluruh 19 kolom bisa diedit. Tombol hitung mengisi total non subsidi, subsidi, dibayar konsumen, dan cash dari volume × harga. Penghitungan tidak otomatis menimpa edit manual. Cash mengikuti total konsumen ketika tombol hitung ditekan; ubah manual jika berbeda. Harga dan subsidi tidak diambil dari sumber harga terkini.

Layout mengikuti foto referensi. Font, logo vektor, kerapatan tinta, area cetak, dan hasil printer tidak dijamin identik 100%. Uji fisik diperlukan, terutama printer 58 mm dengan area cetak efektif lebih sempit. Foto referensi asli tidak disertakan dalam repository.

## Halaman dan aset

- `/`: login; pengguna yang sudah login diarahkan ke editor.
- `/editor`: editor terproteksi dan `noindex`.
- `/privacy-policy`: kebijakan privasi.
- URL tak dikenal: halaman 404 dengan status HTTP 404.
- `/robots.txt`, `/sitemap.xml`: indeks halaman publik, editor/API dikecualikan.
- Meta title, description, canonical, Open Graph dan Twitter card.
- OG PNG 1200×630; SVG/ICO favicon, PNG 16/32/180/192/512, Apple touch icon, manifest.
- Semua ikon informatif memakai label aksesibel; ikon dekoratif disembunyikan dari pembaca layar.

## Data dan keamanan

Data struk hanya berada di memori browser, tidak disimpan dalam database/localStorage. Muat ulang meniadakan perubahan. Cookie sesi bertanda tangan, HttpOnly, SameSite=Strict, Secure di produksi, berlaku 8 jam. Logout menghapus cookie browser; token yang sudah dicuri tetap berlaku sampai kedaluwarsa. Rotasi `SESSION_SECRET` mencabut semua sesi. Gunakan HTTPS dan jangan masukkan `.env.local` ke Git.

Tidak ada registrasi, pemulihan password lewat email, riwayat transaksi, atau database. Tidak ada analitik pihak ketiga. Log teknis penyedia hosting mengikuti pengaturannya.

## Verifikasi

```sh
npm test
npm run build
```

Tes mencakup perhitungan nominal/desimal, escaping input, autentikasi, token rusak/kedaluwarsa, pembatasan percobaan, CSRF Origin, logout, halaman privat, 404, dan SEO. Build memeriksa metadata dan kelengkapan aset. Pengujian browser mencakup login, 19 input, hitung, edit manual, reset, tombol cetak, dan tampilan 390 px tanpa overflow.

Belum diuji: printer fisik, deployment Vercel produksi, dan DNS domain.
