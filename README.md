# ModaVibe — Responsive Fashion Catalog

A mobile-first fashion and footwear catalog built with HTML5, CSS3, Bootstrap 5, and vanilla JavaScript. No framework, no build step.

**Live demo:** _add your Vercel / GitHub Pages link_

## Features

- Responsive product grid: 1 column on phones, 2 on tablets, 4 on desktop (Bootstrap grid)
- Category filters synced to the URL (`?category=bags`), so filtered views can be shared and the browser Back button works
- Instant search and price sorting
- Quick View modal and wishlist drawer (Bootstrap modal, offcanvas, toast)
- Wishlist saved in `localStorage`, so it survives a page reload
- Product images locked to a 4:5 ratio with a loading placeholder, so cards keep their size while photos load
- Buttons at least 44px tall for touch, visible keyboard focus, and reduced motion respected

## Structure

```
modavibe-catalog/
├── index.html          # layout and Bootstrap components
├── assets/css/style.css
├── assets/js/data.js   # product data (8 items)
└── assets/js/app.js    # filtering, search, wishlist, quick view
```

## Run locally

Open `index.html` in a browser, or serve the folder with any static server (for example the VS Code Live Server extension).

Product photos are loaded from Unsplash.
