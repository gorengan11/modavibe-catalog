// ModaVibe — halaman wishlist
// Menampilkan produk yang disimpan (data dari wishlist di common.js / localStorage).

const grid = document.getElementById("wishlistGrid");
const countText = document.getElementById("wishlistCount");
const clearBtn = document.getElementById("clearWishlist");

const renderWishlistPage = () => {
  const saved = wishlist.ids.map(findProduct);
  countText.textContent = `${saved.length} produk tersimpan`;
  clearBtn.classList.toggle("d-none", saved.length === 0);

  if (saved.length === 0) {
    grid.innerHTML = `
      <div class="col-12 text-center py-5 text-secondary">
        <i class="bi bi-heart fs-1 d-block mb-2" aria-hidden="true"></i>
        <p class="mb-3">Belum ada produk yang kamu simpan.</p>
        <a href="index.html#catalog" class="btn btn-dark rounded-pill px-4">Lihat katalog</a>
      </div>`;
    return;
  }

  grid.innerHTML = saved.map((p) => `
    <div class="col">
      <article class="product-card h-100 d-flex flex-column">
        <a href="product.html?id=${p.id}" class="product-img-container d-block" tabindex="-1" aria-hidden="true">
          <img src="${p.image}" alt="" loading="lazy" width="700" height="875" />
        </a>
        <div class="p-3 d-flex flex-column flex-grow-1 gap-2">
          <a href="product.html?id=${p.id}" class="h6 fw-bold text-dark text-decoration-none mb-0">${p.name}</a>
          <div>${priceTemplate(p)}</div>
          <p class="small mb-0 ${p.stock === 0 ? "text-danger" : "text-secondary"}">
            ${p.stock === 0 ? "Stok habis" : p.sizes ? "Pilih ukuran di halaman produk" : "Siap dikirim"}</p>
          <div class="d-flex gap-2 mt-auto pt-2">
            ${p.stock === 0
              ? `<a href="stores.html" class="btn btn-outline-dark rounded-pill flex-grow-1 btn-sm py-2">Cek di toko</a>`
              : p.sizes
                ? `<a href="product.html?id=${p.id}" class="btn btn-dark rounded-pill flex-grow-1 btn-sm py-2">Pilih ukuran</a>`
                : `<button type="button" class="btn btn-dark rounded-pill flex-grow-1 btn-sm py-2" data-action="move-to-cart" data-id="${p.id}">+ Keranjang</button>`}
            <button type="button" class="btn btn-light icon-btn rounded-circle" data-action="remove" data-id="${p.id}"
              aria-label="Hapus ${p.name} dari wishlist"><i class="bi bi-trash" aria-hidden="true"></i></button>
          </div>
        </div>
      </article>
    </div>`).join("");
};

grid.addEventListener("click", (e) => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;
  const { action, id } = btn.dataset;
  if (action === "remove") wishlist.toggle(id);
  // Produk tanpa ukuran langsung masuk keranjang dengan warna pertama
  if (action === "move-to-cart" && cart.add(id, { color: findProduct(id).colors[0].name })) {
    wishlist.toggle(id);
    openCart();
  }
});

clearBtn.addEventListener("click", () => {
  [...wishlist.ids].forEach((id) => wishlist.toggle(id));
  notify("Wishlist dikosongkan.");
});

document.addEventListener("wishlist:change", renderWishlistPage);
renderWishlistPage();
