const products = [
  {
    id: "polera-urban",
    name: "Polera Urban Fit",
    category: "Ropa",
    price: 24990,
    oldPrice: 32990,
    rating: 4.8,
    stock: 14,
    sale: true,
    tag: "Oferta",
    image: "assets/Items%20Wintopay%20v1/polera1.jpg",
    description: "Algodon suave, calce moderno y terminaciones premium para uso diario."
  },
  {
    id: "poleron-core",
    name: "Poleron Core Heavy",
    category: "Ropa",
    price: 44990,
    oldPrice: 54990,
    rating: 4.9,
    stock: 8,
    sale: true,
    tag: "Bestseller",
    image: "assets/Items%20Wintopay%20v1/poleron1.jpg",
    description: "Felpa densa, capucha estructurada y bolsillo amplio con look sofisticado."
  },
  {
    id: "gorra-studio",
    name: "Gorra Studio",
    category: "Accesorios",
    price: 18990,
    oldPrice: null,
    rating: 4.6,
    stock: 21,
    sale: false,
    tag: "Nuevo",
    image: "assets/Items%20Wintopay%20v1/gorra1.jpg",
    description: "Paneles firmes, ajuste trasero y bordado minimalista para completar el outfit."
  },
  {
    id: "calcetines-pack",
    name: "Pack Calcetines Daily",
    category: "Accesorios",
    price: 9990,
    oldPrice: 12990,
    rating: 4.5,
    stock: 0,
    sale: true,
    tag: "Agotado",
    image: "assets/Items%20Wintopay%20v1/calcetines1.jpg",
    description: "Pack esencial con tejido respirable y refuerzo en talon y punta."
  },
  {
    id: "smartphone-pro",
    name: "Smartphone Pro Edge",
    category: "Tecnologia",
    price: 599990,
    oldPrice: null,
    rating: 4.7,
    stock: 5,
    sale: false,
    tag: "Premium",
    image: "assets/Items%20Wintopay%20v1/Celu1.jpg",
    description: "Pantalla brillante, camara versatil y bateria para todo el dia."
  },
  {
    id: "taza-ceramica",
    name: "Taza Ceramica Signature",
    category: "Hogar",
    price: 7990,
    oldPrice: null,
    rating: 4.4,
    stock: 32,
    sale: false,
    tag: "Stock",
    image: "assets/Items%20Wintopay%20v1/taza1.jpg",
    description: "Ceramica esmaltada, formato comodo y diseno limpio para oficina o casa."
  }
];

const formatMoney = (value) => new Intl.NumberFormat("es-CL", {
  style: "currency",
  currency: "CLP",
  maximumFractionDigits: 0
}).format(value);

const state = {
  category: "Todos",
  query: "",
  maxPrice: 599990,
  stockOnly: false,
  saleOnly: false,
  sort: "featured",
  cart: []
};

const productGrid = document.querySelector("#productGrid");
const productCount = document.querySelector("#productCount");
const searchInput = document.querySelector("#searchInput");
const priceRange = document.querySelector("#priceRange");
const priceOutput = document.querySelector("#priceOutput");
const stockOnly = document.querySelector("#stockOnly");
const saleOnly = document.querySelector("#saleOnly");
const sortSelect = document.querySelector("#sortSelect");
const cartDrawer = document.querySelector("#cartDrawer");
const cartItems = document.querySelector("#cartItems");
const cartCount = document.querySelector("#cartCount");
const cartSubtotal = document.querySelector("#cartSubtotal");
const cartTotal = document.querySelector("#cartTotal");
const previewSubtotal = document.querySelector("#previewSubtotal");
const previewTotal = document.querySelector("#previewTotal");
const quickView = document.querySelector("#quickView");
const quickViewContent = document.querySelector("#quickViewContent");

function getFilteredProducts() {
  const query = state.query.trim().toLowerCase();
  return products
    .filter((product) => state.category === "Todos" || product.category === state.category)
    .filter((product) => product.price <= state.maxPrice)
    .filter((product) => !state.stockOnly || product.stock > 0)
    .filter((product) => !state.saleOnly || product.sale)
    .filter((product) => {
      if (!query) return true;
      return [product.name, product.category, product.tag].join(" ").toLowerCase().includes(query);
    })
    .sort((a, b) => {
      if (state.sort === "price-low") return a.price - b.price;
      if (state.sort === "price-high") return b.price - a.price;
      if (state.sort === "rating") return b.rating - a.rating;
      return Number(b.sale) - Number(a.sale) || b.rating - a.rating;
    });
}

function renderProducts() {
  const visibleProducts = getFilteredProducts();
  productCount.textContent = `${visibleProducts.length} producto${visibleProducts.length === 1 ? "" : "s"}`;

  if (!visibleProducts.length) {
    productGrid.innerHTML = `<div class="empty-state">No hay productos con esos filtros.</div>`;
    return;
  }

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-media">
        <img src="${product.image}" alt="${product.name}">
        <span class="badge">${product.tag}</span>
      </div>
      <div class="product-info">
        <div class="meta-row">
          <span>${product.category}</span>
          <span>${product.rating.toFixed(1)} / 5</span>
        </div>
        <h3>${product.name}</h3>
        <div class="price-row">
          <strong>${formatMoney(product.price)}</strong>
          ${product.oldPrice ? `<span class="old-price">${formatMoney(product.oldPrice)}</span>` : ""}
        </div>
        <div class="product-actions">
          <button type="button" data-add="${product.id}" ${product.stock === 0 ? "disabled" : ""}>${product.stock === 0 ? "Agotado" : "Agregar"}</button>
          <button type="button" data-view="${product.id}" aria-label="Vista rapida de ${product.name}">+</button>
        </div>
      </div>
    </article>
  `).join("");
}

function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product || product.stock === 0) return;
  const existing = state.cart.find((item) => item.id === productId);
  if (existing) {
    existing.quantity += 1;
  } else {
    state.cart.push({ ...product, quantity: 1 });
  }
  renderCart();
  openCart();
}

function updateQuantity(productId, delta) {
  const item = state.cart.find((cartItem) => cartItem.id === productId);
  if (!item) return;
  item.quantity += delta;
  if (item.quantity <= 0) {
    state.cart = state.cart.filter((cartItem) => cartItem.id !== productId);
  }
  renderCart();
}

function renderCart() {
  const totalItems = state.cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountedTotal = subtotal > 0 ? Math.round(subtotal * 0.9) : 0;

  cartCount.textContent = totalItems;
  cartSubtotal.textContent = formatMoney(subtotal);
  cartTotal.textContent = formatMoney(discountedTotal);
  previewSubtotal.textContent = formatMoney(subtotal);
  previewTotal.textContent = formatMoney(discountedTotal);

  if (!state.cart.length) {
    cartItems.innerHTML = `<div class="empty-state">Tu carrito esta vacio.</div>`;
    return;
  }

  cartItems.innerHTML = state.cart.map((item) => `
    <article class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div>
        <h3>${item.name}</h3>
        <span>${formatMoney(item.price)}</span>
        <div class="quantity">
          <button type="button" data-qty="${item.id}" data-delta="-1" aria-label="Restar unidad">-</button>
          <strong>${item.quantity}</strong>
          <button type="button" data-qty="${item.id}" data-delta="1" aria-label="Sumar unidad">+</button>
        </div>
      </div>
      <button class="remove-item" type="button" data-remove="${item.id}" aria-label="Eliminar ${item.name}">x</button>
    </article>
  `).join("");
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  document.body.classList.add("drawer-open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  document.body.classList.remove("drawer-open");
}

function openQuickView(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;
  quickViewContent.innerHTML = `
    <div class="quick-view-layout">
      <img src="${product.image}" alt="${product.name}">
      <div class="quick-view-copy">
        <p class="eyebrow">${product.category}</p>
        <h2>${product.name}</h2>
        <p>${product.description}</p>
        <div class="price-row">
          <strong>${formatMoney(product.price)}</strong>
          <span>${product.rating.toFixed(1)} / 5</span>
        </div>
        <button type="button" data-add="${product.id}" ${product.stock === 0 ? "disabled" : ""}>${product.stock === 0 ? "Agotado" : "Agregar al carrito"}</button>
      </div>
    </div>
  `;
  quickView.showModal();
}

document.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  const viewButton = event.target.closest("[data-view]");
  const quantityButton = event.target.closest("[data-qty]");
  const removeButton = event.target.closest("[data-remove]");
  const collectionLink = event.target.closest("[data-filter-link]");

  if (addButton) addToCart(addButton.dataset.add);
  if (viewButton) openQuickView(viewButton.dataset.view);
  if (quantityButton) updateQuantity(quantityButton.dataset.qty, Number(quantityButton.dataset.delta));
  if (removeButton) {
    state.cart = state.cart.filter((item) => item.id !== removeButton.dataset.remove);
    renderCart();
  }
  if (collectionLink) {
    const category = collectionLink.dataset.filterLink;
    document.querySelector(`input[name="category"][value="${category}"]`).checked = true;
    state.category = category;
    renderProducts();
  }
});

document.querySelectorAll('input[name="category"]').forEach((input) => {
  input.addEventListener("change", () => {
    state.category = input.value;
    renderProducts();
  });
});

searchInput.addEventListener("input", () => {
  state.query = searchInput.value;
  renderProducts();
});

priceRange.addEventListener("input", () => {
  state.maxPrice = Number(priceRange.value);
  priceOutput.textContent = formatMoney(state.maxPrice);
  renderProducts();
});

stockOnly.addEventListener("change", () => {
  state.stockOnly = stockOnly.checked;
  renderProducts();
});

saleOnly.addEventListener("change", () => {
  state.saleOnly = saleOnly.checked;
  renderProducts();
});

sortSelect.addEventListener("change", () => {
  state.sort = sortSelect.value;
  renderProducts();
});

document.querySelector("#clearFilters").addEventListener("click", () => {
  state.category = "Todos";
  state.query = "";
  state.maxPrice = 599990;
  state.stockOnly = false;
  state.saleOnly = false;
  state.sort = "featured";
  document.querySelector('input[name="category"][value="Todos"]').checked = true;
  searchInput.value = "";
  priceRange.value = state.maxPrice;
  priceOutput.textContent = formatMoney(state.maxPrice);
  stockOnly.checked = false;
  saleOnly.checked = false;
  sortSelect.value = state.sort;
  renderProducts();
});

document.querySelector("#cartToggle").addEventListener("click", openCart);
document.querySelector("#closeCart").addEventListener("click", closeCart);
document.querySelector("#closeQuickView").addEventListener("click", () => quickView.close());
document.querySelector("#searchToggle").addEventListener("click", () => {
  document.querySelector("#catalogo").scrollIntoView({ behavior: "smooth" });
  searchInput.focus();
});

quickView.addEventListener("click", (event) => {
  if (event.target === quickView) quickView.close();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closeCart();
});

renderProducts();
renderCart();
