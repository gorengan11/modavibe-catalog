// ModaVibe — data demo (brand fiktif, bukan data toko sungguhan)
// Kalau nanti ada backend, isi file ini diganti dengan data dari API.

// originalPrice: harga sebelum diskon (null = tidak sedang promo)
// sizes: ukuran sepatu; null = produk tanpa ukuran (tas, aksesori)
const PRODUCTS = [
  {
    id: "mv-01",
    name: "Aurelia Floral Pumps",
    category: "heels",
    categoryLabel: "Heels & Sandals",
    price: 489000,
    originalPrice: 599000,
    badge: "Best Seller",
    colors: [
      { name: "Hitam", hex: "#1c1917" },
      { name: "Nude", hex: "#e7d8c9" },
      { name: "Merah Bata", hex: "#8c2d19" }
    ],
    sizes: [36, 37, 38, 39, 40],
    stock: 12,
    material: "Upper satin bermotif, insole busa 5 mm, sol karet",
    image: "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?auto=format&fit=crop&w=700&q=80",
    description: "Pump berujung runcing bermotif floral dengan hak stiletto 10 cm dan bantalan insole 5 mm untuk acara semi-formal maupun malam hari."
  },
  {
    id: "mv-02",
    name: "Solstice Structured Tote",
    category: "bags",
    categoryLabel: "Handbags & Totes",
    price: 629000,
    originalPrice: null,
    badge: "New Arrival",
    colors: [
      { name: "Cokelat Tua", hex: "#292524" },
      { name: "Krem", hex: "#d6ccc2" }
    ],
    sizes: null,
    stock: 8,
    material: "Vegan leather bertekstur, lapisan dalam kanvas",
    image: "https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=700&q=80",
    description: "Tas tote berbahan vegan leather bertekstur halus dengan kompartemen laptop 14 inci dan tali bahu yang dapat disesuaikan."
  },
  {
    id: "mv-03",
    name: "Veloce Minimalist Sneakers",
    category: "sneakers",
    categoryLabel: "Sneakers & Flats",
    price: 549000,
    originalPrice: null,
    badge: null,
    colors: [
      { name: "Putih", hex: "#ffffff" },
      { name: "Gading", hex: "#f5ebe0" }
    ],
    sizes: [36, 37, 38, 39, 40, 41],
    stock: 20,
    material: "Upper kulit sintetis, sol karet anti-selip",
    image: "https://images.unsplash.com/photo-1595950653106-6c9ebd614d3a?auto=format&fit=crop&w=700&q=80",
    description: "Sneakers kasual ultra-ringan dengan sol karet anti-selip dan desain bersih yang mudah dipadukan dengan gaya formal maupun santai."
  },
  {
    id: "mv-04",
    name: "Lumiere Crossbody Bag",
    category: "bags",
    categoryLabel: "Handbags & Totes",
    price: 389000,
    originalPrice: 459000,
    badge: "Limited",
    colors: [
      { name: "Karamel", hex: "#7f4f24" },
      { name: "Hitam", hex: "#18181b" }
    ],
    sizes: null,
    stock: 3,
    material: "Kulit sintetis, penutup magnetik berlapis emas",
    image: "https://images.unsplash.com/photo-1591561954557-26941169b49e?auto=format&fit=crop&w=700&q=80",
    description: "Tas selempang ringkas dengan penutup magnetik berlapis emas dan rantai yang dapat dilepas untuk tampilan clutch malam."
  },
  {
    id: "mv-05",
    name: "Celeste Strappy Sandals",
    category: "heels",
    categoryLabel: "Heels & Sandals",
    price: 399000,
    originalPrice: null,
    badge: null,
    colors: [
      { name: "Tan", hex: "#d4a373" },
      { name: "Hitam", hex: "#18181b" }
    ],
    sizes: [36, 37, 38, 39, 40],
    stock: 15,
    material: "Tali kulit sintetis, gesper logam, sol TPR",
    image: "https://images.unsplash.com/photo-1562273138-f46be4ebdf33?auto=format&fit=crop&w=700&q=80",
    description: "Sandal tali minimalis dengan gesper pergelangan kaki ramping, cocok untuk acara semi-formal maupun liburan akhir pekan."
  },
  {
    id: "mv-06",
    name: "Noir Classic Loafers",
    category: "sneakers",
    categoryLabel: "Sneakers & Flats",
    price: 449000,
    originalPrice: 519000,
    badge: "Editor's Pick",
    colors: [
      { name: "Hitam", hex: "#18181b" },
      { name: "Cokelat", hex: "#582f0e" }
    ],
    sizes: [36, 37, 38, 39, 40],
    stock: 0,
    material: "Upper kulit, lapisan dalam breathable",
    image: "https://images.unsplash.com/photo-1533867617858-e7b97e060509?auto=format&fit=crop&w=700&q=80",
    description: "Loafers klasik modern dengan aksen metalik halus di bagian depan dan lapisan dalam breathable."
  },
  {
    id: "mv-07",
    name: "Aether Slim Cardholder",
    category: "accessories",
    categoryLabel: "Accessories",
    price: 189000,
    originalPrice: null,
    badge: null,
    colors: [
      { name: "Hitam", hex: "#18181b" },
      { name: "Taupe", hex: "#a98467" },
      { name: "Olive", hex: "#6b705c" }
    ],
    sizes: null,
    stock: 30,
    material: "Kulit sintetis, 6 slot kartu",
    image: "https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=700&q=80",
    description: "Dompet kartu ramping dengan 6 slot kartu dan kompartemen uang lipat di bagian tengah."
  },
  {
    id: "mv-08",
    name: "Verona Sculpted Sunglasses",
    category: "accessories",
    categoryLabel: "Accessories",
    price: 279000,
    originalPrice: null,
    badge: "New Arrival",
    colors: [
      { name: "Hitam", hex: "#18181b" },
      { name: "Tortoise", hex: "#7f5539" }
    ],
    sizes: null,
    stock: 9,
    material: "Bingkai asetat, lensa UV400",
    image: "https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=700&q=80",
    description: "Kacamata hitam berbingkai asetat ringan dengan perlindungan penuh UV400."
  }
];

// Kode promo yang bisa dipakai di keranjang
// type "percent": potongan persen dari subtotal, dibatasi maxDiscount
// type "shipping": gratis ongkir walaupun belum mencapai batas minimum
const PROMOS = {
  MODAVIBE10: { type: "percent", value: 10, minSpend: 300000, maxDiscount: 100000, label: "Diskon 10% (maks. Rp100.000)" },
  HEMAT50: { type: "fixed", value: 50000, minSpend: 500000, label: "Potongan Rp50.000" },
  ONGKIRFREE: { type: "shipping", value: 0, minSpend: 0, label: "Gratis ongkir" }
};

const SHIPPING_FEE = 25000;
const FREE_SHIPPING_MIN = 500000;

// Data toko fiktif untuk halaman "Cari Toko"
// open/close: jam buka dalam format 24 jam (dipakai untuk status "Buka sekarang")
const STORES = [
  { id: "st-01", name: "ModaVibe Tunjungan", type: "Toko", mall: "Tunjungan Plaza 3, Lt. 2", city: "Surabaya", open: "10:00", close: "22:00" },
  { id: "st-02", name: "ModaVibe Pakuwon", type: "Toko", mall: "Pakuwon Mall, Lt. 1", city: "Surabaya", open: "10:00", close: "22:00" },
  { id: "st-03", name: "ModaVibe Galaxy", type: "Counter", mall: "Galaxy Mall 2, Lt. GF", city: "Surabaya", open: "10:00", close: "21:30" },
  { id: "st-04", name: "ModaVibe Sidoarjo", type: "Toko", mall: "Lippo Plaza Sidoarjo, Lt. 1", city: "Sidoarjo", open: "10:00", close: "21:30" },
  { id: "st-05", name: "ModaVibe Malang", type: "Toko", mall: "Malang Town Square, Lt. 1", city: "Malang", open: "10:00", close: "22:00" },
  { id: "st-06", name: "ModaVibe Gresik", type: "Counter", mall: "Gresik Kota Baru Mall", city: "Gresik", open: "10:00", close: "21:00" },
  { id: "st-07", name: "ModaVibe Grand Indonesia", type: "Toko", mall: "Grand Indonesia, West Mall Lt. 1", city: "Jakarta", open: "10:00", close: "22:00" },
  { id: "st-08", name: "ModaVibe Kota Kasablanka", type: "Toko", mall: "Kota Kasablanka, Lt. UG", city: "Jakarta", open: "10:00", close: "22:00" },
  { id: "st-09", name: "ModaVibe Paris Van Java", type: "Toko", mall: "Paris Van Java, Lt. GF", city: "Bandung", open: "10:00", close: "22:00" },
  { id: "st-10", name: "ModaVibe Ambarrukmo", type: "Counter", mall: "Plaza Ambarrukmo, Lt. 1", city: "Yogyakarta", open: "10:00", close: "22:00" },
  { id: "st-11", name: "ModaVibe Beachwalk", type: "Toko", mall: "Beachwalk Shopping Center, Lt. 1", city: "Denpasar", open: "10:00", close: "22:00" },
  { id: "st-12", name: "ModaVibe Trans Studio", type: "Toko", mall: "Trans Studio Mall Makassar, Lt. 1", city: "Makassar", open: "10:00", close: "22:00" }
];
