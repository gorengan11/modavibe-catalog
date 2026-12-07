// ModaVibe — halaman Cari Toko
// Fitur: cari nama toko/mal/kota, filter kota, filter "buka sekarang", dan link rute Google Maps.

const storeGrid = document.getElementById("storeGrid");
const storeCount = document.getElementById("storeCount");
const storeEmpty = document.getElementById("storeEmpty");
const storeSearch = document.getElementById("storeSearch");
const cityFilter = document.getElementById("cityFilter");
const openNowInput = document.getElementById("openNow");

const filters = { keyword: "", city: "all", openNow: false };

// "10:00" -> 600 (menit sejak tengah malam), supaya jam mudah dibandingkan
const toMinutes = (time) => {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
};

const isOpenNow = (store, now = new Date()) => {
  const current = now.getHours() * 60 + now.getMinutes();
  return current >= toMinutes(store.open) && current < toMinutes(store.close);
};

// Link pencarian Google Maps resmi: tidak butuh API key
const mapsUrl = (store) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${store.mall}, ${store.city}`)}`;

// Isi dropdown kota dari data (tanpa duplikat, urut abjad)
const fillCityOptions = () => {
  const cities = [...new Set(STORES.map((s) => s.city))].sort();
  cityFilter.insertAdjacentHTML("beforeend", cities.map((c) => `<option value="${c}">${c}</option>`).join(""));
};

const getVisibleStores = () => {
  const keyword = filters.keyword.trim().toLowerCase();
  return STORES.filter((store) => {
    const text = `${store.name} ${store.mall} ${store.city}`.toLowerCase();
    return (
      text.includes(keyword) &&
      (filters.city === "all" || store.city === filters.city) &&
      (!filters.openNow || isOpenNow(store))
    );
  });
};

const storeCardTemplate = (store) => {
  const open = isOpenNow(store);
  return `
    <div class="col">
      <article class="store-card h-100 rounded-4 p-4 d-flex flex-column">
        <div class="d-flex justify-content-between align-items-start gap-2 mb-2">
          <span class="badge text-bg-light border">${store.type}</span>
          <span class="small fw-semibold ${open ? "text-success" : "text-secondary"}">
            <i class="bi bi-circle-fill me-1 status-dot" aria-hidden="true"></i>${open ? "Buka sekarang" : "Tutup"}
          </span>
        </div>
        <h2 class="h6 fw-bold mb-1">${store.name}</h2>
        <p class="small text-secondary mb-1"><i class="bi bi-geo-alt me-1" aria-hidden="true"></i>${store.mall}, ${store.city}</p>
        <p class="small text-secondary mb-3"><i class="bi bi-clock me-1" aria-hidden="true"></i>Setiap hari ${store.open}–${store.close}</p>
        <a href="${mapsUrl(store)}" target="_blank" rel="noopener" class="btn btn-outline-dark rounded-pill btn-sm py-2 mt-auto">
          <i class="bi bi-map me-1" aria-hidden="true"></i>Buka di Google Maps<span class="visually-hidden"> (tab baru)</span>
        </a>
      </article>
    </div>`;
};

const renderStores = () => {
  const visible = getVisibleStores();
  storeCount.textContent = `${visible.length} toko ditemukan`;
  storeEmpty.classList.toggle("d-none", visible.length > 0);
  storeGrid.innerHTML = visible.map(storeCardTemplate).join("");
};

storeSearch.addEventListener("input", (e) => {
  filters.keyword = e.target.value;
  renderStores();
});

cityFilter.addEventListener("change", (e) => {
  filters.city = e.target.value;
  renderStores();
});

openNowInput.addEventListener("change", (e) => {
  filters.openNow = e.target.checked;
  renderStores();
});

document.getElementById("storeReset").addEventListener("click", () => {
  Object.assign(filters, { keyword: "", city: "all", openNow: false });
  storeSearch.value = "";
  cityFilter.value = "all";
  openNowInput.checked = false;
  renderStores();
});

fillCityOptions();
renderStores();
