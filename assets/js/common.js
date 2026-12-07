// ModaVibe — kode bersama untuk semua halaman
// Isi: helper, penyimpanan (wishlist & keranjang), navbar/footer, dan keranjang + kode promo.
// Navbar dan footer dirender dari sini supaya tidak perlu menyalin HTML yang sama ke setiap halaman.

// ---------- Helper ----------
const formatRupiah = (number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(number);

const findProduct = (id) => PRODUCTS.find((p) => p.id === id);

// Persentase diskon, contoh: 599.000 -> 489.000 = 18%
const discountPercent = (product) =>
  product.originalPrice ? Math.round((1 - product.price / product.originalPrice) * 100) : 0;

// Blok harga dipakai di kartu, quick view, dan halaman detail
const priceTemplate = (product, size = "") => `
  <span class="fw-bold text-dark ${size}">${formatRupiah(product.price)}</span>
  ${product.originalPrice
    ? `<span class="text-decoration-line-through text-secondary small ms-1">${formatRupiah(product.originalPrice)}</span>
       <span class="badge text-bg-danger ms-1">-${discountPercent(product)}%</span>`
    : ""}`;

// ---------- Penyimpanan (localStorage) ----------
// Dibungkus try/catch karena localStorage bisa diblokir di mode privat.
const storage = {
  read(key, fallback) {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value ?? fallback;
    } catch {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* abaikan: data tetap ada selama halaman terbuka */
    }
  }
};

const KEYS = { wishlist: "modavibe_wishlist", cart: "modavibe_cart", promo: "modavibe_promo" };

// ---------- Wishlist ----------
const wishlist = {
  ids: storage.read(KEYS.wishlist, []).filter((id) => findProduct(id)),
  has(id) {
    return this.ids.includes(id);
  },
  toggle(id) {
    if (this.has(id)) {
      this.ids = this.ids.filter((savedId) => savedId !== id);
      notify("Dihapus dari wishlist.");
    } else {
      this.ids.push(id);
      notify("Disimpan ke wishlist.");
    }
    storage.write(KEYS.wishlist, this.ids);
    updateHeaderBadges();
    document.dispatchEvent(new CustomEvent("wishlist:change", { detail: { id } }));
  }
};

// ---------- Keranjang ----------
// Satu baris keranjang = kombinasi produk + warna + ukuran.
// key dipakai supaya "Aurelia hitam 37" dan "Aurelia hitam 38" jadi dua baris berbeda.
const cart = {
  items: storage.read(KEYS.cart, []).filter((item) => findProduct(item.id)),
  promoCode: storage.read(KEYS.promo, null),

  save() {
    storage.write(KEYS.cart, this.items);
    storage.write(KEYS.promo, this.promoCode);
    updateHeaderBadges();
    renderCart();
  },

  add(id, { color = null, size = null, qty = 1 } = {}) {
    const product = findProduct(id);
    if (!product || product.stock === 0) {
      notify("Maaf, stok produk ini sedang habis.");
      return false;
    }
    const key = [id, color, size].join("|");
    const existing = this.items.find((item) => item.key === key);
    const currentQty = existing ? existing.qty : 0;
    const newQty = Math.min(currentQty + qty, product.stock); // tidak boleh melebihi stok

    if (existing) existing.qty = newQty;
    else this.items.push({ key, id, color, size, qty: newQty });

    this.save();
    notify(newQty === currentQty ? `Jumlah sudah maksimal (stok ${product.stock}).` : "Ditambahkan ke keranjang.");
    return true;
  },

  changeQty(key, delta) {
    const item = this.items.find((i) => i.key === key);
    if (!item) return;
    const stock = findProduct(item.id).stock;
    item.qty = Math.min(Math.max(item.qty + delta, 1), stock);
    this.save();
  },

  remove(key) {
    this.items = this.items.filter((i) => i.key !== key);
    this.save();
  },

  count() {
    return this.items.reduce((sum, item) => sum + item.qty, 0);
  },

  // Semua perhitungan harga ada di satu tempat supaya mudah dicek
  totals() {
    const subtotal = this.items.reduce((sum, item) => sum + findProduct(item.id).price * item.qty, 0);
    const promo = this.promoCode ? PROMOS[this.promoCode] : null;
    const promoValid = promo && subtotal >= promo.minSpend;

    let discount = 0;
    if (promoValid && promo.type === "percent") discount = Math.min((subtotal * promo.value) / 100, promo.maxDiscount);
    if (promoValid && promo.type === "fixed") discount = promo.value;

    const freeShipping = subtotal >= FREE_SHIPPING_MIN || (promoValid && promo.type === "shipping");
    const shipping = subtotal === 0 || freeShipping ? 0 : SHIPPING_FEE;

    return { subtotal, discount, shipping, total: subtotal - discount + shipping, promo, promoValid };
  },

  applyPromo(code) {
    const cleanCode = code.trim().toUpperCase();
    if (!PROMOS[cleanCode]) return "Kode promo tidak ditemukan.";
    this.promoCode = cleanCode;
    this.save();
    const { promoValid, promo } = this.totals();
    return promoValid ? null : `Kode tersimpan, aktif setelah belanja minimal ${formatRupiah(promo.minSpend)}.`;
  },

  removePromo() {
    this.promoCode = null;
    this.save();
  }
};

// ---------- Kerangka halaman: strip promo, navbar, footer, keranjang, toast ----------
const NAV_LINKS = [
  { href: "index.html#catalog", label: "Katalog", page: "home" },
  { href: "index.html#promo", label: "Promo", page: "promo" },
  { href: "stores.html", label: "Cari Toko", page: "stores" }
];

const renderShell = () => {
  const page = document.body.dataset.page;

  document.getElementById("site-header").innerHTML = `
    <div class="promo-strip text-center small py-2 px-3">
      <i class="bi bi-truck me-1" aria-hidden="true"></i>
      Gratis ongkir min. belanja ${formatRupiah(FREE_SHIPPING_MIN)} · Pakai kode <strong>MODAVIBE10</strong> untuk diskon 10%
    </div>
    <nav class="navbar navbar-expand-lg sticky-top bg-white border-bottom py-3">
      <div class="container">
        <a class="navbar-brand fw-bold tracking-tight fs-4 brand-serif" href="index.html">MODAVIBE.</a>
        <div class="d-flex align-items-center gap-1 order-lg-3">
          <a href="wishlist.html" class="btn icon-btn position-relative" aria-label="Wishlist">
            <i class="bi bi-heart fs-5" aria-hidden="true"></i>
            <span class="badge rounded-pill bg-dark header-badge" id="wishlistBadge">0</span>
          </a>
          <button class="btn icon-btn position-relative" type="button" data-bs-toggle="offcanvas"
            data-bs-target="#cartOffcanvas" aria-controls="cartOffcanvas" aria-label="Keranjang">
            <i class="bi bi-bag fs-5" aria-hidden="true"></i>
            <span class="badge rounded-pill bg-dark header-badge" id="cartBadge">0</span>
          </button>
          <button class="navbar-toggler border-0" type="button" data-bs-toggle="collapse" data-bs-target="#mainNav"
            aria-controls="mainNav" aria-expanded="false" aria-label="Buka menu">
            <span class="navbar-toggler-icon"></span>
          </button>
        </div>
        <div class="collapse navbar-collapse order-lg-2" id="mainNav">
          <ul class="navbar-nav mx-auto mb-2 mb-lg-0 gap-lg-3">
            ${NAV_LINKS.map(
              (link) => `<li class="nav-item">
                <a class="nav-link fw-medium ${link.page === page ? "active" : ""}" href="${link.href}"
                  ${link.page === page ? 'aria-current="page"' : ""}>${link.label}</a></li>`
            ).join("")}
          </ul>
        </div>
      </div>
    </nav>`;

  document.getElementById("site-footer").innerHTML = `
    <footer class="border-top bg-white mt-5">
      <div class="container py-5">
        <div class="row g-4">
          <div class="col-md-5">
            <strong class="brand-serif fs-5">MODAVIBE.</strong>
            <p class="text-secondary small mt-2 mb-0">Sepatu, tas, dan aksesori kontemporer.<br />
              Brand dan data di situs ini fiktif, dibuat untuk demo portofolio.</p>
          </div>
          <div class="col-6 col-md-3">
            <h2 class="h6 fw-bold">Belanja</h2>
            <ul class="list-unstyled small d-grid gap-2 mb-0">
              <li><a class="link-secondary" href="index.html#catalog">Katalog</a></li>
              <li><a class="link-secondary" href="wishlist.html">Wishlist</a></li>
              <li><a class="link-secondary" href="stores.html">Cari Toko</a></li>
            </ul>
          </div>
          <div class="col-6 col-md-4">
            <h2 class="h6 fw-bold">Tentang proyek</h2>
            <p class="text-secondary small mb-0">Dibuat dengan HTML5, CSS3, Bootstrap 5, dan JavaScript tanpa framework oleh
              <a class="link-dark" href="https://gorengan11.github.io">Muhamad Raihan</a>.</p>
          </div>
        </div>
      </div>
    </footer>`;

  document.getElementById("site-overlays").innerHTML = `
    <div class="offcanvas offcanvas-end" tabindex="-1" id="cartOffcanvas" aria-labelledby="cartTitle">
      <div class="offcanvas-header border-bottom">
        <h2 class="offcanvas-title h5 fw-bold brand-serif" id="cartTitle">Keranjang</h2>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Tutup"></button>
      </div>
      <div class="offcanvas-body d-flex flex-column p-0">
        <div id="cartItems" class="flex-grow-1 overflow-auto px-3"></div>
        <div id="cartSummary" class="border-top p-3 d-none"></div>
      </div>
    </div>
    <div class="toast-container position-fixed top-0 start-50 translate-middle-x p-3">
      <div id="actionToast" class="toast text-bg-dark border-0 rounded-3" role="status" aria-live="polite" aria-atomic="true">
        <div class="d-flex">
          <div class="toast-body small" id="toastMessage"></div>
          <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Tutup"></button>
        </div>
      </div>
    </div>`;
};

let toastInstance = null;
const notify = (message) => {
  document.getElementById("toastMessage").textContent = message;
  toastInstance = toastInstance || new bootstrap.Toast(document.getElementById("actionToast"), { delay: 2200 });
  toastInstance.show();
};

const updateHeaderBadges = () => {
  document.getElementById("wishlistBadge").textContent = wishlist.ids.length;
  document.getElementById("cartBadge").textContent = cart.count();
};

// ---------- Tampilan keranjang ----------
const cartItemTemplate = (item) => {
  const product = findProduct(item.id);
  const variant = [item.color, item.size ? `Ukuran ${item.size}` : null].filter(Boolean).join(" · ");
  return `
    <div class="d-flex gap-3 py-3 border-bottom">
      <a href="product.html?id=${product.id}" class="flex-shrink-0">
        <img src="${product.image}" alt="${product.name}" class="rounded-3 object-fit-cover bg-light" width="72" height="90" />
      </a>
      <div class="flex-grow-1">
        <div class="d-flex justify-content-between gap-2">
          <a href="product.html?id=${product.id}" class="small fw-bold text-dark text-decoration-none">${product.name}</a>
          <button type="button" class="btn btn-sm btn-link text-secondary p-0" data-cart="remove" data-key="${item.key}"
            aria-label="Hapus ${product.name} dari keranjang"><i class="bi bi-x-lg" aria-hidden="true"></i></button>
        </div>
        ${variant ? `<span class="text-secondary small d-block">${variant}</span>` : ""}
        <div class="d-flex justify-content-between align-items-center mt-2">
          <div class="qty-stepper" role="group" aria-label="Jumlah ${product.name}">
            <button type="button" data-cart="minus" data-key="${item.key}" aria-label="Kurangi" ${item.qty <= 1 ? "disabled" : ""}>−</button>
            <span aria-live="polite">${item.qty}</span>
            <button type="button" data-cart="plus" data-key="${item.key}" aria-label="Tambah" ${item.qty >= product.stock ? "disabled" : ""}>+</button>
          </div>
          <span class="small fw-semibold">${formatRupiah(product.price * item.qty)}</span>
        </div>
      </div>
    </div>`;
};

const renderCart = () => {
  const itemsBox = document.getElementById("cartItems");
  const summaryBox = document.getElementById("cartSummary");

  if (cart.items.length === 0) {
    itemsBox.innerHTML = `
      <div class="text-center py-5 text-secondary">
        <i class="bi bi-bag fs-1 d-block mb-2" aria-hidden="true"></i>
        <p class="small mb-3">Keranjangmu masih kosong.</p>
        <a href="index.html#catalog" class="btn btn-dark rounded-pill px-4">Mulai belanja</a>
      </div>`;
    summaryBox.classList.add("d-none");
    return;
  }

  itemsBox.innerHTML = cart.items.map(cartItemTemplate).join("");
  const t = cart.totals();
  const toFreeShipping = FREE_SHIPPING_MIN - t.subtotal;

  summaryBox.classList.remove("d-none");
  summaryBox.innerHTML = `
    ${toFreeShipping > 0
      ? `<p class="small mb-2">Tambah <strong>${formatRupiah(toFreeShipping)}</strong> lagi untuk gratis ongkir.</p>
         <div class="progress mb-3" role="progressbar" aria-label="Progres gratis ongkir"
           aria-valuenow="${Math.round((t.subtotal / FREE_SHIPPING_MIN) * 100)}" aria-valuemin="0" aria-valuemax="100" style="height:6px">
           <div class="progress-bar bg-dark" style="width:${(t.subtotal / FREE_SHIPPING_MIN) * 100}%"></div></div>`
      : `<p class="small mb-3 text-success"><i class="bi bi-check-circle me-1" aria-hidden="true"></i>Kamu dapat gratis ongkir.</p>`}

    ${cart.promoCode
      ? `<div class="d-flex justify-content-between align-items-center bg-light rounded-3 px-3 py-2 mb-3 small">
           <span><i class="bi bi-ticket-perforated me-1" aria-hidden="true"></i><strong>${cart.promoCode}</strong>
             ${t.promoValid ? "" : `<span class="text-danger d-block">Min. belanja ${formatRupiah(t.promo.minSpend)}</span>`}</span>
           <button type="button" class="btn btn-sm btn-link text-secondary p-0" data-cart="remove-promo">Hapus</button>
         </div>`
      : `<form id="promoForm" class="mb-3" novalidate>
           <label for="promoInput" class="form-label small fw-semibold mb-1">Kode promo</label>
           <div class="input-group">
             <input id="promoInput" class="form-control text-uppercase" placeholder="Contoh: MODAVIBE10" autocomplete="off" />
             <button class="btn btn-outline-dark" type="submit">Pakai</button>
           </div>
           <div id="promoError" class="small text-danger mt-1" role="alert"></div>
           <div class="small text-secondary mt-1">Coba: MODAVIBE10 · HEMAT50 · ONGKIRFREE</div>
         </form>`}

    <dl class="row small mb-2">
      <dt class="col-7 fw-normal text-secondary">Subtotal</dt><dd class="col-5 text-end mb-1">${formatRupiah(t.subtotal)}</dd>
      ${t.discount ? `<dt class="col-7 fw-normal text-secondary">Diskon promo</dt><dd class="col-5 text-end mb-1 text-success">−${formatRupiah(t.discount)}</dd>` : ""}
      <dt class="col-7 fw-normal text-secondary">Ongkir</dt><dd class="col-5 text-end mb-1">${t.shipping ? formatRupiah(t.shipping) : "Gratis"}</dd>
      <dt class="col-7">Total</dt><dd class="col-5 text-end mb-0 fw-bold">${formatRupiah(t.total)}</dd>
    </dl>
    <button type="button" class="btn btn-dark w-100 rounded-pill py-2 fw-semibold" data-cart="checkout">Checkout</button>`;
};

// Satu listener untuk semua tombol di dalam keranjang (event delegation)
const bindCartEvents = () => {
  const offcanvas = document.getElementById("cartOffcanvas");

  offcanvas.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-cart]");
    if (!btn) return;
    const { cart: action, key } = btn.dataset;
    if (action === "plus") cart.changeQty(key, 1);
    if (action === "minus") cart.changeQty(key, -1);
    if (action === "remove") cart.remove(key);
    if (action === "remove-promo") cart.removePromo();
    if (action === "checkout") notify("Ini toko demo, jadi tidak ada pembayaran sungguhan.");
  });

  offcanvas.addEventListener("submit", (e) => {
    if (e.target.id !== "promoForm") return;
    e.preventDefault();
    const code = document.getElementById("promoInput").value;
    if (!code.trim()) {
      document.getElementById("promoError").textContent = "Masukkan kode promo dulu.";
      return;
    }
    const message = cart.applyPromo(code);
    if (message && !cart.promoCode) document.getElementById("promoError").textContent = message;
    else notify(message || "Kode promo dipakai.");
  });
};

const openCart = () => bootstrap.Offcanvas.getOrCreateInstance(document.getElementById("cartOffcanvas")).show();

// Gambar gagal dimuat -> sembunyikan ikon gambar rusak, tampilkan latar abu-abu
document.addEventListener("error", (e) => {
  if (e.target.tagName === "IMG") e.target.classList.add("img-failed");
}, true);

// ---------- Init (dijalankan di setiap halaman) ----------
renderShell();
bindCartEvents();
updateHeaderBadges();
renderCart();
