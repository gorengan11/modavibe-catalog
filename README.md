# ModaVibe — Demo Toko Online Sepatu & Tas

Toko online demo untuk brand fiktif sepatu, tas, dan aksesori. Dibangun dengan HTML5, CSS3, Bootstrap 5, dan JavaScript tanpa framework, tanpa build step.

**Live demo:** https://gorengan11.github.io/modavibe-catalog/

> Brand, produk, toko, dan kode promo di proyek ini fiktif, dibuat untuk portofolio. Checkout tidak memproses pembayaran.

## Halaman & fitur

| Halaman | Fitur |
|---|---|
| **Katalog** (`index.html`) | Filter kategori yang tersimpan di URL (`?category=bags`, tombol Back berfungsi), pencarian instan, urutkan harga atau diskon terbesar, filter "hanya produk diskon", Quick View, kartu kode promo yang bisa disalin |
| **Detail produk** (`product.html?id=mv-01`) | Galeri dengan thumbnail, pilih warna dan ukuran (wajib sebelum masuk keranjang), jumlah dibatasi stok, panduan ukuran, tab informasi, produk terkait, tampilan stok habis dan produk tidak ditemukan |
| **Wishlist** (`wishlist.html`) | Daftar produk tersimpan, pindahkan ke keranjang, hapus satu atau semua |
| **Cari Toko** (`stores.html`) | Cari toko/mal/kota, filter kota, filter "buka sekarang" dari jam buka, link rute Google Maps |
| **Keranjang** (di semua halaman) | Ubah jumlah, hapus item, kode promo (persen, potongan tetap, gratis ongkir) dengan syarat minimum belanja, progres menuju gratis ongkir |

Wishlist, keranjang, dan kode promo disimpan di `localStorage`, jadi tetap ada setelah halaman dimuat ulang.

## Struktur

```
modavibe-catalog/
├── index.html            # katalog + promo
├── product.html          # detail produk
├── wishlist.html
├── stores.html           # cari toko
├── assets/css/style.css
└── assets/js/
    ├── data.js           # data produk, promo, dan toko (pengganti API)
    ├── common.js         # navbar, footer, wishlist, keranjang, promo (dipakai semua halaman)
    ├── app.js            # logika katalog
    ├── product.js        # logika halaman detail
    ├── wishlist.js
    └── stores.js
```

## Keputusan teknis

- **Pola state → render.** Setiap interaksi mengubah data (state), lalu fungsi render menggambar ulang bagian yang berubah.
- **Navbar, footer, dan keranjang dirender dari `common.js`** supaya tidak ada HTML yang disalin ke empat halaman.
- **Event delegation:** satu listener di wadah (grid, keranjang) untuk semua tombol di dalamnya.
- **Perhitungan harga di satu fungsi** (`cart.totals()`): subtotal, diskon promo, ongkir, total.
- **Aksesibilitas:** tombol minimal 44px, fokus keyboard terlihat, label untuk pembaca layar, `aria-live` untuk jumlah hasil.
- **Performa:** gambar dikunci rasio 4:5 dengan placeholder supaya layout tidak bergeser, `loading="lazy"` untuk gambar di bawah layar.

## Menjalankan

Buka `index.html` di browser, atau jalankan folder ini dengan static server (misalnya ekstensi Live Server di VS Code).

Foto produk dari Unsplash.
