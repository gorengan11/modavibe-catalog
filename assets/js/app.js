// ModaVibe — catalog logic (Vanilla JS, no framework)
// Alur: state -> render. Setiap interaksi mengubah state, lalu memanggil render yang relevan.

const VALID_CATEGORIES = ["all", "heels", "sneakers", "bags", "accessories"];
const STORAGE_KEY = "modavibe_wishlist";

// ---------- Storage (dibungkus try/catch: localStorage bisa diblokir di mode privat) ----------
const loadWishlist = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
};

const saveWishlist = (ids) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    /* abaikan: wishlist tetap jalan selama halaman terbuka */
  }
};

// ---------- State ----------
const state = {
  category: "all",
  search: "",
  sort: "featured",
  wishlist: loadWishlist()
};

// ---------- Elemen DOM ----------
const productGrid = document.getElementById("productGrid");
const emptyState = document.getElementById("emptyState");
const resultCount = document.getElementById("resultCount");
const searchInput = document.getElementById("searchInput");
const sortSelect = document.getElementById("sortSelect");
const filterButtons = document.querySelectorAll(".filter-btn");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

const wishlistBadge = document.getElementById("wishlistBadge");
const wishlistItemsContainer = document.getElementById("wishlistItemsContainer");
const wishlistFooter = document.getElementById("wishlistFooter");
const wishlistTotal = document.getElementById("wishlistTotal");
const clearWishlistBtn = document.getElementById("clearWishlistBtn");

const quickViewModal = new bootstrap.Modal(document.getElementById("quickViewModal"));
const modalWishlistBtn = document.getElementById("modalWishlistBtn");
const actionToast = new bootstrap.Toast(document.getElementById("actionToast"), { delay: 2200 });

let activeModalProductId = null;

// ---------- Helper ----------
const formatRupiah = (number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(number);

const notify = (message) => {
  document.getElementById("toastMessage").textContent = message;
  actionToast.show();
};

const isSaved = (id) => state.wishlist.includes(id);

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

// ---------- Render katalog ----------
const getVisibleProducts = () => {
  const keyword = state.search.trim().toLowerCase();
  const filtered = PRODUCTS.filter((item) => {
    const matchCategory = state.category === "all" || item.category === state.category;
    const matchSearch =
      item.name.toLowerCase().includes(keyword) || item.categoryLabel.toLowerCase().includes(keyword);
    return matchCategory && matchSearch;
  });

  if (state.sort === "price-asc") filtered.sort((a, b) => a.price - b.price);
  if (state.sort === "price-desc") filtered.sort((a, b) => b.price - a.price);
  return filtered;
};

const productCardTemplate = (product) => {
  const saved = isSaved(product.id);
  const swatches = product.colors
    .map((hex) => `<span class="swatch-dot" style="background:${hex};"></span>`)
    .join("");

  return `
    <div class="col">
      <article class="product-card h-100 d-flex flex-column">
        <div class="product-img-container">
          ${product.badge ? `<span class="badge text-bg-dark position-absolute top-0 start-0 m-3 z-2">${product.badge}</span>` : ""}
          <button type="button"
            class="card-wishlist-btn ${saved ? "saved" : ""}"
            data-action="toggle-wishlist" data-id="${product.id}"
            aria-pressed="${saved}"
            aria-label="Simpan ${product.name} ke wishlist">
            <i class="bi ${saved ? "bi-heart-fill" : "bi-heart"}" aria-hidden="true"></i>
          </button>
          <img src="${product.image}" alt="${product.name}" loading="lazy" width="700" height="875" />
          <button type="button"
            class="btn btn-light rounded-pill fw-semibold shadow-sm quick-view-trigger"
            data-action="quick-view" data-id="${product.id}">
            <i class="bi bi-eye me-1" aria-hidden="true"></i> Quick View
          </button>
        </div>
        <div class="p-3 d-flex flex-column flex-grow-1 justify-content-between">
          <div>
            <span class="text-muted small d-block mb-1">${product.categoryLabel}</span>
            <h3 class="h6 fw-bold mb-2">${product.name}</h3>
          </div>
          <div class="d-flex justify-content-between align-items-center pt-2">
            <span class="fw-bold text-dark">${formatRupiah(product.price)}</span>
            <div class="d-flex gap-1" aria-label="${product.colors.length} pilihan warna">${swatches}</div>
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
  const saved = isSaved(id);
  productGrid.querySelectorAll(`[data-action="toggle-wishlist"][data-id="${id}"]`).forEach((btn) => {
    btn.classList.toggle("saved", saved);
    btn.setAttribute("aria-pressed", String(saved));
    btn.querySelector("i").className = `bi ${saved ? "bi-heart-fill" : "bi-heart"}`;
  });
};

// ---------- Wishlist ----------
const renderWishlist = () => {
  wishlistBadge.textContent = state.wishlist.length;
  const savedProducts = PRODUCTS.filter((p) => isSaved(p.id));

  if (savedProducts.length === 0) {
    wishlistItemsContainer.innerHTML = `
      <div class="text-center py-5 text-secondary">
        <i class="bi bi-heart fs-1 d-block mb-2 text-muted" aria-hidden="true"></i>
        <p class="small mb-0">Belum ada item yang disimpan.</p>
      </div>`;
    wishlistFooter.classList.add("d-none");
    return;
  }

  wishlistFooter.classList.remove("d-none");
  wishlistTotal.textContent = formatRupiah(savedProducts.reduce((sum, item) => sum + item.price, 0));
  wishlistItemsContainer.innerHTML = savedProducts
    .map(
      (item) => `
      <div class="d-flex align-items-center gap-3 py-3 border-bottom">
        <img src="${item.image}" alt="${item.name}" class="rounded-3 object-fit-cover" width="64" height="80" />
        <div class="flex-grow-1">
          <h6 class="small fw-bold mb-1">${item.name}</h6>
          <span class="text-secondary small d-block">${formatRupiah(item.price)}</span>
        </div>
        <button type="button" class="btn btn-light text-danger rounded-circle icon-btn"
          data-action="toggle-wishlist" data-id="${item.id}" aria-label="Hapus ${item.name} dari wishlist">
          <i class="bi bi-trash" aria-hidden="true"></i>
        </button>
      </div>`
    )
    .join("");
};

const updateModalWishlistButton = () => {
  if (!activeModalProductId) return;
  const saved = isSaved(activeModalProductId);
  modalWishlistBtn.setAttribute("aria-pressed", String(saved));
  modalWishlistBtn.innerHTML = saved
    ? `<i class="bi bi-heart-fill text-danger me-1" aria-hidden="true"></i> Saved in Wishlist`
    : `<i class="bi bi-heart me-1" aria-hidden="true"></i> Save to Wishlist`;
};

const toggleWishlist = (id) => {
  if (isSaved(id)) {
    state.wishlist = state.wishlist.filter((savedId) => savedId !== id);
    notify("Dihapus dari wishlist.");
  } else {
    state.wishlist.push(id);
    notify("Disimpan ke wishlist.");
  }
  saveWishlist(state.wishlist);
  syncWishlistButtons(id);
  renderWishlist();
  updateModalWishlistButton();
};

// ---------- Quick View ----------
const openQuickView = (id) => {
  const product = PRODUCTS.find((p) => p.id === id);
  if (!product) return;
  activeModalProductId = id;

  const modalImg = document.getElementById("modalImg");
  modalImg.src = product.image;
  modalImg.alt = product.name;
  document.getElementById("modalCategory").textContent = product.categoryLabel;
  document.getElementById("modalTitle").textContent = product.name;
  document.getElementById("modalPrice").textContent = formatRupiah(product.price);
  document.getElementById("modalDesc").textContent = product.description;
  document.getElementById("modalColors").innerHTML = product.colors
    .map((hex) => `<span class="color-swatch" style="background-color:${hex};"></span>`)
    .join("");

  updateModalWishlistButton();
  quickViewModal.show();
};

// ---------- Event listeners ----------
// Event delegation: satu listener di grid untuk semua kartu,
// jadi tidak perlu onclick di setiap tombol.
productGrid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  if (btn.dataset.action === "toggle-wishlist") toggleWishlist(btn.dataset.id);
  if (btn.dataset.action === "quick-view") openQuickView(btn.dataset.id);
});

wishlistItemsContainer.addEventListener("click", (e) => {
  const btn = e.target.closest('[data-action="toggle-wishlist"]');
  if (btn) toggleWishlist(btn.dataset.id);
});

modalWishlistBtn.addEventListener("click", () => {
  if (activeModalProductId) toggleWishlist(activeModalProductId);
});

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => setCategory(btn.dataset.category));
});

document.querySelectorAll("[data-lookbook-category]").forEach((btn) => {
  btn.addEventListener("click", () => {
    setCategory(btn.dataset.lookbookCategory);
    document.getElementById("catalog").scrollIntoView({ behavior: "smooth" });
  });
});

searchInput.addEventListener("input", (e) => {
  state.search = e.target.value;
  renderProducts();
});

sortSelect.addEventListener("change", (e) => {
  state.sort = e.target.value;
  renderProducts();
});

resetFiltersBtn.addEventListener("click", () => {
  state.search = "";
  state.sort = "featured";
  searchInput.value = "";
  sortSelect.value = "featured";
  setCategory("all");
});

clearWishlistBtn.addEventListener("click", () => {
  state.wishlist = [];
  saveWishlist(state.wishlist);
  renderProducts();
  renderWishlist();
  updateModalWishlistButton();
  notify("Semua item wishlist dikosongkan.");
});

// Tombol Back/Forward browser: baca ulang kategori dari URL
window.addEventListener("popstate", () => setCategory(readCategoryFromUrl(), { updateUrl: false }));

// Gambar gagal dimuat -> tampilkan placeholder, bukan ikon gambar rusak
document.addEventListener(
  "error",
  (e) => {
    if (e.target.tagName === "IMG") e.target.classList.add("img-failed");
  },
  true
);

// ---------- Init ----------
setCategory(readCategoryFromUrl(), { updateUrl: false });
renderWishlist();
