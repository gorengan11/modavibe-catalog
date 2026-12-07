// ModaVibe — halaman katalog (beranda)
// Alur: state -> render. Setiap interaksi mengubah state, lalu memanggil render yang relevan.
// Wishlist, keranjang, dan helper harga ada di common.js.

const VALID_CATEGORIES = ["all", "heels", "sneakers", "bags", "accessories"];

// ---------- State ----------
const state = { category: "all", search: "", sort: "featured", promoOnly: false };

// ---------- Elemen DOM ----------
const productGrid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const resultCount = document.getElementById("resultCount");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const promoOnlyInput = document.getElementById("promoOnly");
const filterButtons = document.querySelectorAll(".filter-btn");

const quickViewModal = new bootstrap.Modal(document.getElementById("quickViewModal"));
const modalWishlistBtn = document.getElementById("modalWishlistBtn");
let activeModalProductId = null;

// ---------- Kartu promo ----------
// Diambil dari objek PROMOS di data.js, jadi menambah promo cukup di satu tempat.
const renderPromoCards = () => {
  document.getElementById("promoCards").innerHTML = Object.entries(PROMOS)
    .map(([code, promo]) => `
      <div class="col-md-4">
        <div class="promo-card h-100 rounded-4 p-4 d-flex flex-column justify-content-between">
          <div>
            <span class="small text-uppercase tracking-wider opacity-75">Kode promo</span>
            <p class="h4 fw-bold my-1">${promo.label}</p>
            <p class="small mb-3 opacity-75">${promo.minSpend ? `Min. belanja ${formatRupiah(promo.minSpend)}` : "Tanpa minimum belanja"}</p>
          </div>
          <button type="button" class="btn btn-light rounded-pill fw-semibold align-self-start" data-copy-code="${code}">
            <i class="bi bi-copy me-1" aria-hidden="true"></i> ${code}
          </button>
        </div>
      </div>`)
    .join("");
};

// ---------- URL <-> state ----------
// Kategori disimpan di URL (?category=bags) supaya link bisa dibagikan.
// Tombol Back browser ditangani lewat event "popstate".
const readCategoryFromUrl = () => {
  const param = new URLSearchParams(window.location.search).get("category");
  return VALID_CATEGORIES.includes(param) ? param : "all";
};

const pushCategoryToUrl = () => {
  const url = new URL(window.location);
  if (state.category === "all") url.searchParams.delete("category");
  else url.searchParams.set("category", state.category);
  window.history.pushState({ category: state.category }, "", url);
};

const updateActiveFilterButton = () => {
  filterButtons.forEach((btn) => {
    const isMatch = btn.dataset.category === state.category;
    btn.classList.toggle("active", isMatch);
    btn.classList.toggle("btn-dark", isMatch);
    btn.classList.toggle("btn-outline-secondary", !isMatch);
    btn.setAttribute("aria-pressed", String(isMatch));
  });
};

const setCategory = (category, { updateUrl = true } = {}) => {
  state.category = VALID_CATEGORIES.includes(category) ? category : "all";
  updateActiveFilterButton();
  if (updateUrl) pushCategoryToUrl();
  renderProducts();
};

// ---------- Filter, cari, urutkan ----------
const getVisibleProducts = () => {
  const keyword = state.search.trim().toLowerCase();
  const filtered = PRODUCTS.filter((item) => {
    const matchCategory = state.category === "all" || item.category === state.category;
    const matchSearch = item.name.toLowerCase().includes(keyword) || item.categoryLabel.toLowerCase().includes(keyword);
    const matchPromo = !state.promoOnly || item.originalPrice !== null;
    return matchCategory && matchSearch && matchPromo;
  });

  if (state.sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  if (state.sort === "discount") filtered.sort((a, b) => discountPercent(b) - discountPercent(a));
  return filtered;
};

// ---------- Kartu produk ----------
const productCardTemplate = (product) => {
  const saved = wishlist.has(product.id);
  const soldOut = product.stock === 0;
  const swatches = product.colors
    .map((c) => `<span class="swatch-dot" style="background:${c.hex};" title="${c.name}"></span>`)
    .join("");

  return `
    <div class="col">
      <article class="product-card h-100 d-flex flex-column ${soldOut ? "is-sold-out" : ""}">
        <div class="product-img-container">
          ${soldOut
            ? `<span class="badge text-bg-secondary position-absolute top-0 start-0 m-3 z-2">Stok habis</span>`
            : product.badge ? `<span class="badge text-bg-dark position-absolute top-0 start-0 m-3 z-2">${product.badge}</span>` : ""}
          <button type="button" class="card-wishlist-btn ${saved ? "saved" : ""}"
            data-action="toggle-wishlist" data-id="${product.id}" aria-pressed="${saved}"
            aria-label="Simpan ${product.name} ke wishlist">
            <i class="bi ${saved ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i>
          </button>
          <a href="product.html?id=${product.id}" tabindex="-1" aria-hidden="true">
            <img src="${product.image}" alt="" loading="lazy" width="700" height="875" />
          </a>
          <button type="button" class="btn btn-light rounded-pill fw-semibold shadow-sm quick-view-trigger"
            data-action="quick-view" data-id="${product.id}">
            <i class="bi bi-eye me-1" aria-hidden="true"></i> Quick View
          </button>
        </div>
        <div class="p-3 d-flex flex-column flex-grow-1 justify-content-between">
          <div>
            <span class="text-muted small d-block mb-1">${product.categoryLabel}</span>
            <h3 class="h6 fw-bold mb-2">
              <a href="product.html?id=${product.id}" class="stretched-title text-dark text-decoration-none">${product.name}</a>
            </h3>
          </div>
          <div class="d-flex justify-content-between align-items-end gap-2 pt-2">
            <div>${priceTemplate(product)}</div>
            <div class="d-flex gap-1 flex-shrink-0" aria-label="${product.colors.length} pilihan warna">${swatches}</div>
          </div>
        </div>
      </article>
    </div>`;
};

const renderProducts = () => {
  const visible = getVisibleProducts();
  resultCount.textContent = `Menampilkan ${visible.length} dari ${PRODUCTS.length} produk`;
  const isEmpty = visible.length === 0;
  emptyState.classList.toggle("d-none", !isEmpty);
  productGrid.innerHTML = isEmpty ? "" : visible.map(productCardTemplate).join("");
};

// Update tombol hati yang sudah ada, TANPA render ulang seluruh grid
// (render ulang membuat fokus keyboard hilang).
const syncWishlistButtons = (id) => {
  const saved = wishlist.has(id);
  productGrid.querySelectorAll(`[data-action="toggle-wishlist"][data-id="${id}"]`).forEach((btn) => {
    btn.classList.toggle("saved", saved);
    btn.setAttribute("aria-pressed", String(saved));
    btn.querySelector("i").className = `bi ${saved ? "bi-heart-fill" : "bi-heart"}`;
  });
};

// ---------- Quick View ----------
const updateModalWishlistButton = () => {
  if (!activeModalProductId) return;
  const saved = wishlist.has(activeModalProductId);
  modalWishlistBtn.setAttribute("aria-pressed", String(saved));
  modalWishlistBtn.innerHTML = saved
    ? `<i class="bi bi-heart-fill text-danger me-1" aria-hidden="true"></i> Tersimpan di wishlist`
    : `<i class="bi bi-heart me-1" aria-hidden="true"></i> Simpan ke wishlist`;
};

const openQuickView = (id) => {
  const product = findProduct(id);
  if (!product) return;
  activeModalProductId = id;

  const modalImg = document.getElementById("modalImg");
  modalImg.src = product.image;
  modalImg.alt = product.name;
  document.getElementById("modalCategory").textContent = product.categoryLabel;
  document.getElementById("modalTitle").textContent = product.name;
  document.getElementById("modalPrice").innerHTML = priceTemplate(product, "fs-5");
  document.getElementById("modalDesc").textContent = product.description;
  document.getElementById("modalColors").innerHTML = product.colors
    .map((c) => `<span class="color-swatch" style="background-color:${c.hex};" title="${c.name}"></span>`)
    .join("");
  document.getElementById("modalDetailLink").href = `product.html?id=${product.id}`;

  updateModalWishlistButton();
  quickViewModal.show();
};

// ---------- Event listeners ----------
// Event delegation: satu listener di grid untuk semua kartu.
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  if (btn.dataset.action === "toggle-wishlist") wishlist.toggle(btn.dataset.id);
  if (btn.dataset.action === "quick-view") openQuickView(btn.dataset.id);
});

// common.js mengirim event ini setiap kali wishlist berubah
document.addEventListener("wishlist:change", (e) => {
  syncWishlistButtons(e.detail.id);
  updateModalWishlistButton();
});

modalWishlistBtn.addEventListener("click", () => {
  if (activeModalProductId) wishlist.toggle(activeModalProductId);
});

filterButtons.forEach((btn) => btn.addEventListener("click", () => setCategory(btn.dataset.category)));

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderProducts();
});

promoOnlyInput.addEventListener("change", (e) => {
  state.promoOnly = e.target.checked;
  renderProducts();
});

document.querySelector("[data-show-promo-products]").addEventListener("click", () => {
  promoOnlyInput.checked = true;
  state.promoOnly = true;
  state.sort = "discount";
  sortSelect.value = "discount";
  setCategory("all");
  document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("resetFiltersBtn").addEventListener("click", () => {
  Object.assign(state, { search: "", sort: "featured", promoOnly: false });
  searchInput.value = "";
  sortSelect.value = "featured";
  promoOnlyInput.checked = false;
  setCategory("all");
});

// Salin kode promo ke clipboard
document.getElementById("promoCards").addEventListener("click", async (e) => {
  const btn = e.target.closest("[data-copy-code]");
  if (!btn) return;
  try {
    await navigator.clipboard.writeText(btn.dataset.copyCode);
    notify(`Kode ${btn.dataset.copyCode} disalin. Tempel di keranjang saat checkout.`);
  } catch {
    notify(`Kode promo: ${btn.dataset.copyCode}`);
  }
});

window.addEventListener("popstate", () => setCategory(readCategoryFromUrl(), { updateUrl: false }));

// ---------- Init ----------
renderPromoCards();
setCategory(readCategoryFromUrl(), { updateUrl: false });
