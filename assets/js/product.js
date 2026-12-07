// ModaVibe — halaman detail produk
// Produk dipilih dari URL: product.html?id=mv-01

const productId = new URLSearchParams(window.location.search).get("id");
const product = findProduct(productId);
const view = document.getElementById("productView");

// Pilihan user di halaman ini
const selection = { color: null, size: null, qty: 1, image: 0 };

// Satu foto dipotong dengan 3 cara (Unsplash mendukung parameter crop),
// supaya galeri punya beberapa sudut pandang tanpa menambah file gambar.
const galleryImages = (item) => {
  const base = item.image.split("?")[0];
  return [
    `${base}?auto=format&fit=crop&w=800&h=1000&q=80`,
    `${base}?auto=format&fit=crop&crop=top&w=800&h=800&q=80`,
    `${base}?auto=format&fit=crop&crop=bottom&w=800&h=800&q=80`
  ];
};

// ---------- Tampilan saat produk tidak ditemukan ----------
const renderNotFound = () => {
  document.title = "Produk tidak ditemukan — ModaVibe";
  view.innerHTML = `
    <div class="text-center py-5">
      <i class="bi bi-search fs-1 text-muted d-block mb-2" aria-hidden="true"></i>
      <h1 class="h4 fw-bold">Produk tidak ditemukan</h1>
      <p class="text-secondary">Link-nya mungkin salah atau produknya sudah tidak dijual.</p>
      <a href="index.html#catalog" class="btn btn-dark rounded-pill px-4">Kembali ke katalog</a>
    </div>`;
};

// ---------- Tampilan utama ----------
const renderProduct = () => {
  const images = galleryImages(product);
  const soldOut = product.stock === 0;
  document.title = `${product.name} — ModaVibe`;

  view.innerHTML = `
    <nav aria-label="breadcrumb">
      <ol class="breadcrumb small mb-4">
        <li class="breadcrumb-item"><a class="link-secondary" href="index.html">Beranda</a></li>
        <li class="breadcrumb-item"><a class="link-secondary" href="index.html?category=${product.category}#catalog">${product.categoryLabel}</a></li>
        <li class="breadcrumb-item active" aria-current="page">${product.name}</li>
      </ol>
    </nav>

    <div class="row g-4 g-lg-5">
      <!-- Galeri -->
      <div class="col-lg-7">
        <div class="d-flex flex-column-reverse flex-md-row gap-3">
          <div class="d-flex flex-md-column gap-2 gallery-thumbs" role="group" aria-label="Pilih foto">
            ${images.map((src, i) => `
              <button type="button" class="thumb-btn ${i === 0 ? "active" : ""}" data-image="${i}"
                aria-label="Foto ${i + 1} dari ${images.length}" aria-pressed="${i === 0}">
                <img src="${src}" alt="" loading="lazy" width="80" height="100" />
              </button>`).join("")}
          </div>
          <div class="gallery-main flex-grow-1 rounded-4 overflow-hidden bg-light position-relative">
            ${product.originalPrice ? `<span class="badge text-bg-danger position-absolute top-0 start-0 m-3 z-2">-${discountPercent(product)}%</span>` : ""}
            <img id="mainImage" src="${images[0]}" alt="${product.name}" class="w-100 h-100 object-fit-cover" width="800" height="1000" />
          </div>
        </div>
      </div>

      <!-- Info & pilihan -->
      <div class="col-lg-5">
        ${product.badge ? `<span class="badge text-bg-light border mb-2">${product.badge}</span>` : ""}
        <h1 class="h2 fw-bold brand-serif mb-2">${product.name}</h1>
        <div class="fs-4 mb-3">${priceTemplate(product, "fs-4")}</div>
        <p class="text-secondary">${product.description}</p>

        <form id="buyForm" class="border-top pt-3 mt-3" novalidate>
          <fieldset class="mb-3">
            <legend class="small fw-semibold mb-2">Warna: <span id="colorLabel" class="fw-normal text-secondary">Pilih warna</span></legend>
            <div class="d-flex gap-2">
              ${product.colors.map((c, i) => `
                <input type="radio" class="btn-check" name="color" id="color-${i}" value="${c.name}" ${soldOut ? "disabled" : ""} />
                <label class="color-option" for="color-${i}" title="${c.name}">
                  <span style="background:${c.hex}"></span><span class="visually-hidden">${c.name}</span>
                </label>`).join("")}
            </div>
          </fieldset>

          ${product.sizes ? `
          <fieldset class="mb-3">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <legend class="small fw-semibold mb-0 w-auto">Ukuran: <span id="sizeLabel" class="fw-normal text-secondary">Pilih ukuran</span></legend>
              <button type="button" class="btn btn-link link-dark small p-0" data-bs-toggle="modal" data-bs-target="#sizeGuideModal">
                <i class="bi bi-rulers me-1" aria-hidden="true"></i>Panduan ukuran</button>
            </div>
            <div class="d-flex flex-wrap gap-2">
              ${product.sizes.map((s) => `
                <input type="radio" class="btn-check" name="size" id="size-${s}" value="${s}" ${soldOut ? "disabled" : ""} />
                <label class="btn btn-outline-dark size-option" for="size-${s}">${s}</label>`).join("")}
            </div>
          </fieldset>` : ""}

          <div id="formError" class="small text-danger mb-2" role="alert"></div>

          <div class="d-flex align-items-center gap-2 mb-2">
            <div class="qty-stepper qty-lg flex-shrink-0" role="group" aria-label="Jumlah">
              <button type="button" data-qty="-1" aria-label="Kurangi jumlah" ${soldOut ? "disabled" : ""}>−</button>
              <span id="qtyValue" aria-live="polite">1</span>
              <button type="button" data-qty="1" aria-label="Tambah jumlah" ${soldOut ? "disabled" : ""}>+</button>
            </div>
            <button type="submit" class="btn btn-dark rounded-pill flex-grow-1 py-2 fw-semibold" ${soldOut ? "disabled" : ""}>
              <i class="bi bi-bag me-1" aria-hidden="true"></i>${soldOut ? "Stok habis" : `<span class="d-sm-none">Keranjang</span><span class="d-none d-sm-inline">Tambah ke keranjang</span>`}
            </button>
            <button type="button" id="wishlistBtn" class="btn btn-outline-dark rounded-circle icon-btn flex-shrink-0" aria-pressed="false"></button>
          </div>
          <p class="small ${product.stock > 0 && product.stock <= 5 ? "text-danger fw-semibold" : "text-secondary"} mb-0">
            ${soldOut ? "Stok online habis. Cek ketersediaan di toko terdekat." : product.stock <= 5 ? `Tinggal ${product.stock} lagi` : `Stok tersedia (${product.stock})`}
          </p>
        </form>

        <ul class="list-unstyled d-grid gap-2 small border-top pt-3 mt-3 mb-0">
          <li><i class="bi bi-truck me-2" aria-hidden="true"></i>Gratis ongkir min. belanja ${formatRupiah(FREE_SHIPPING_MIN)}</li>
          <li><i class="bi bi-arrow-repeat me-2" aria-hidden="true"></i>Tukar ukuran gratis dalam 7 hari</li>
          <li><i class="bi bi-shop me-2" aria-hidden="true"></i><a href="stores.html" class="link-dark">Coba langsung di toko terdekat</a></li>
        </ul>
      </div>
    </div>

    <!-- Tab informasi -->
    <div class="mt-5">
      <ul class="nav nav-underline border-bottom" role="tablist">
        <li class="nav-item" role="presentation">
          <button class="nav-link active text-dark" data-bs-toggle="tab" data-bs-target="#tab-detail" type="button" role="tab" aria-controls="tab-detail" aria-selected="true">Detail</button>
        </li>
        <li class="nav-item" role="presentation">
          <button class="nav-link text-dark" data-bs-toggle="tab" data-bs-target="#tab-material" type="button" role="tab" aria-controls="tab-material" aria-selected="false">Material &amp; perawatan</button>
        </li>
        <li class="nav-item" role="presentation">
          <button class="nav-link text-dark" data-bs-toggle="tab" data-bs-target="#tab-shipping" type="button" role="tab" aria-controls="tab-shipping" aria-selected="false">Pengiriman &amp; retur</button>
        </li>
      </ul>
      <div class="tab-content pt-3 small text-secondary tab-text">
        <div class="tab-pane fade show active" id="tab-detail" role="tabpanel" tabindex="0">
          <p>${product.description}</p>
          <ul class="mb-0"><li>Kategori: ${product.categoryLabel}</li><li>Pilihan warna: ${product.colors.map((c) => c.name).join(", ")}</li>
            ${product.sizes ? `<li>Ukuran: ${product.sizes[0]}–${product.sizes[product.sizes.length - 1]} (EU)</li>` : ""}</ul>
        </div>
        <div class="tab-pane fade" id="tab-material" role="tabpanel" tabindex="0">
          <p>${product.material}.</p>
          <p class="mb-0">Bersihkan dengan kain lembap, hindari sinar matahari langsung, dan simpan di dust bag saat tidak dipakai.</p>
        </div>
        <div class="tab-pane fade" id="tab-shipping" role="tabpanel" tabindex="0">
          <p>Pesanan diproses dalam 1×24 jam pada hari kerja. Ongkir ${formatRupiah(SHIPPING_FEE)}, gratis untuk belanja minimal ${formatRupiah(FREE_SHIPPING_MIN)}.</p>
          <p class="mb-0">Tukar ukuran gratis dalam 7 hari selama produk belum dipakai dan label masih terpasang.</p>
        </div>
      </div>
    </div>`;
};

// ---------- Produk terkait (kategori sama dulu, lalu produk lain) ----------
const renderRelated = () => {
  const others = PRODUCTS.filter((p) => p.id !== productId);
  const sameCategory = others.filter((p) => !product || p.category === product.category);
  const related = [...sameCategory, ...others.filter((p) => !sameCategory.includes(p))].slice(0, 4);

  document.getElementById("relatedGrid").innerHTML = related.map((p) => `
    <div class="col">
      <a href="product.html?id=${p.id}" class="related-card d-block text-decoration-none text-dark">
        <div class="ratio rounded-4 overflow-hidden bg-light mb-2" style="--bs-aspect-ratio:125%">
          <img src="${p.image}" alt="" loading="lazy" class="object-fit-cover" />
        </div>
        <span class="small fw-semibold d-block">${p.name}</span>
        <span class="small">${priceTemplate(p)}</span>
      </a>
    </div>`).join("");
};

// ---------- Interaksi ----------
const updateWishlistButton = () => {
  const btn = document.getElementById("wishlistBtn");
  const saved = wishlist.has(product.id);
  btn.setAttribute("aria-pressed", String(saved));
  btn.setAttribute("aria-label", saved ? "Hapus dari wishlist" : "Simpan ke wishlist");
  btn.innerHTML = `<i class="bi ${saved ? "bi-heart-fill text-danger" : "bi-heart"}" aria-hidden="true"></i>`;
};

const showImage = (index) => {
  selection.image = index;
  document.getElementById("mainImage").src = galleryImages(product)[index];
  document.querySelectorAll(".thumb-btn").forEach((btn) => {
    const isActive = Number(btn.dataset.image) === index;
    btn.classList.toggle("active", isActive);
    btn.setAttribute("aria-pressed", String(isActive));
  });
};

const bindEvents = () => {
  const form = document.getElementById("buyForm");
  const formError = document.getElementById("formError");

  document.querySelector(".gallery-thumbs").addEventListener("click", (e) => {
    const btn = e.target.closest(".thumb-btn");
    if (btn) showImage(Number(btn.dataset.image));
  });

  // Satu listener "change" untuk semua radio warna & ukuran
  form.addEventListener("change", (e) => {
    if (e.target.name === "color") {
      selection.color = e.target.value;
      document.getElementById("colorLabel").textContent = selection.color;
    }
    if (e.target.name === "size") {
      selection.size = Number(e.target.value);
      document.getElementById("sizeLabel").textContent = selection.size;
    }
    formError.textContent = "";
  });

  form.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-qty]");
    if (!btn) return;
    // Jumlah dibatasi antara 1 dan stok tersedia
    selection.qty = Math.min(Math.max(selection.qty + Number(btn.dataset.qty), 1), product.stock);
    document.getElementById("qtyValue").textContent = selection.qty;
  });

  // Validasi sebelum masuk keranjang: warna wajib, ukuran wajib kalau produknya punya ukuran
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const missing = [];
    if (!selection.color) missing.push("warna");
    if (product.sizes && !selection.size) missing.push("ukuran");
    if (missing.length) {
      formError.textContent = `Pilih ${missing.join(" dan ")} dulu.`;
      return;
    }
    if (cart.add(product.id, selection)) openCart();
  });

  document.getElementById("wishlistBtn").addEventListener("click", () => wishlist.toggle(product.id));
  document.addEventListener("wishlist:change", updateWishlistButton);
};

// ---------- Init ----------
if (product) {
  renderProduct();
  updateWishlistButton();
  bindEvents();
} else {
  renderNotFound();
}
renderRelated();
