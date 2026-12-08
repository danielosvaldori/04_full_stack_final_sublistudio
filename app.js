/* =========================================================
   SUBLISTUDIO — Lógica Vanilla JS (Módulo 1)
   Catálogo dinámico, filtros, buscador, personalizador y carrito
   ========================================================= */

// 1. CATÁLOGO BASE (Espejo de los 6 registros insertados en Supabase)
const PRODUCTS = [
    {
        id: 1,
        nombre: "Mug Mágico Sublimado 11oz",
        descripcion: "Mug cerámico de 11oz sensible al calor. Revela tu diseño personalizado al verter líquidos calientes.",
        precio: 25000,
        categoria: "Mugs",
        imagen_url: "https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 2,
        nombre: "Mug Dorado Sublimado 11oz",
        descripcion: "Mug cerámico de 11oz con acabado metálico dorado en asa e interior, ideal para regalos corporativos.",
        precio: 28000,
        categoria: "Mugs",
        imagen_url: "https://images.unsplash.com/photo-1577937927133-66ef06acdf18?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 3,
        nombre: "Camiseta Blanca Sublimable Tacto Algodón",
        descripcion: "Camiseta poliéster tacto algodón de 180g con estampado full color HD de alta durabilidad.",
        precio: 42000,
        categoria: "Camisetas",
        imagen_url: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 4,
        nombre: "Termo Acero Inoxidable 500ml",
        descripcion: "Termo térmico blanco con doble pared de acero inoxidable listo para sublimación cilíndrica 360°.",
        precio: 55000,
        categoria: "Termos",
        imagen_url: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 5,
        nombre: "Gorra Trucker Frente Blanco",
        descripcion: "Gorra con malla trasera transpirable y panel frontal acolchado especial para transferencia térmica.",
        precio: 32000,
        categoria: "Accesorios",
        imagen_url: "https://images.unsplash.com/photo-1588850561407-ed78c282e89b?auto=format&fit=crop&w=600&q=80",
    },
    {
        id: 6,
        nombre: "Mousepad Gamer Sublimado XL",
        descripcion: "Base de neopreno antideslizante de 3mm con superficie textil lisa para colores vibrantes.",
        precio: 35000,
        categoria: "Accesorios",
        imagen_url: "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=600&q=80",
    },
];

// 2. ESTADO DE LA APLICACIÓN
const STORAGE_KEY = "sublistudio_cart_v1";
let activeCategory = "Todos";
let searchTerm = "";
let cart = loadCartFromStorage();

// 3. REFERENCIAS AL DOM
const catalogGrid = document.getElementById("catalog-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const searchInput = document.getElementById("search-input");

const customizerForm = document.getElementById("customizer-form");
const customProductSelect = document.getElementById("custom-product");
const customTextInput = document.getElementById("custom-text");
const customSizeSelect = document.getElementById("custom-size");
const customColorSelect = document.getElementById("custom-color");
const customNotesInput = document.getElementById("custom-notes");
const formFeedback = document.getElementById("form-feedback");

const cartItemsContainer = document.getElementById("cart-items");
const cartCountBadge = document.getElementById("cart-count");
const summaryCount = document.getElementById("summary-count");
const summaryTotal = document.getElementById("summary-total");
const clearCartBtn = document.getElementById("clear-cart-btn");
const checkoutBtn = document.getElementById("checkout-btn");

// 4. UTILIDADES
function formatCOP(value) {
    return `$${Number(value).toLocaleString("es-CO")} COP`;
}

// Evita que texto ingresado por el usuario rompa el HTML
function escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
}

function loadCartFromStorage() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        return saved ? JSON.parse(saved) : [];
    } catch {
        return [];
    }
}

function saveCartToStorage() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
}

// 5. RENDERIZADO DEL CATÁLOGO (Filtros + Búsqueda combinados)
function renderCatalog() {
    const filtered = PRODUCTS.filter((product) => {
        const matchesCategory =
            activeCategory === "Todos" || product.categoria === activeCategory;
        const query = searchTerm.trim().toLowerCase();
        const matchesSearch =
            query === "" ||
            product.nombre.toLowerCase().includes(query) ||
            product.descripcion.toLowerCase().includes(query) ||
            product.categoria.toLowerCase().includes(query);

        return matchesCategory && matchesSearch;
    });

    if (filtered.length === 0) {
        catalogGrid.innerHTML = `
      <p class="empty-state" style="grid-column: 1 / -1;">
        No encontramos productos que coincidan con "${escapeHtml(searchTerm)}".
      </p>
    `;
        return;
    }

    catalogGrid.innerHTML = filtered
        .map(
            (product) => `
      <article class="product-card">
        <div class="product-media">
          <span class="product-badge">${escapeHtml(product.categoria)}</span>
          <img src="${product.imagen_url}" alt="${escapeHtml(product.nombre)}" loading="lazy" />
        </div>
        <div class="product-body">
          <h3>${escapeHtml(product.nombre)}</h3>
          <p>${escapeHtml(product.descripcion)}</p>
          <div class="product-footer">
            <strong class="price">${formatCOP(product.precio)}</strong>
            <button
              type="button"
              class="btn btn-primary btn-sm"
              data-action="add-to-cart"
              data-product-id="${product.id}"
            >
              Agregar
            </button>
          </div>
        </div>
      </article>
    `
        )
        .join("");
}

// Llena el <select> del formulario de personalización usando el catálogo
function populateCustomizerSelect() {
    const options = PRODUCTS.map(
        (product) =>
            `<option value="${product.id}">${escapeHtml(product.nombre)} — ${formatCOP(product.precio)}</option>`
    ).join("");

    customProductSelect.innerHTML =
        `<option value="">Selecciona un producto...</option>` + options;
}

// 6. LÓGICA DEL CARRITO
function addToCart(productId, customization = null) {
    const product = PRODUCTS.find((item) => item.id === Number(productId));
    if (!product) return;

    // Clave única: productos estándar se agrupan; personalizaciones distintas van en filas separadas
    const cartKey = customization
        ? `custom-${product.id}-${customization.texto}-${customization.talla}-${customization.color}`
        : `std-${product.id}`;

    const existingItem = cart.find((item) => item.cartKey === cartKey);

    if (existingItem) {
        existingItem.cantidad += 1;
    } else {
        cart.push({
            cartKey,
            productoId: product.id,
            nombre: product.nombre,
            precio: product.precio,
            cantidad: 1,
            personalizacion: customization,
        });
    }

    saveCartToStorage();
    renderCart();
}

function updateItemQuantity(cartKey, delta) {
    const item = cart.find((entry) => entry.cartKey === cartKey);
    if (!item) return;

    item.cantidad += delta;
    if (item.cantidad <= 0) {
        cart = cart.filter((entry) => entry.cartKey !== cartKey);
    }

    saveCartToStorage();
    renderCart();
}

function removeFromCart(cartKey) {
    cart = cart.filter((entry) => entry.cartKey !== cartKey);
    saveCartToStorage();
    renderCart();
}

function renderCart() {
    const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const totalAmount = cart.reduce(
        (acc, item) => acc + item.precio * item.cantidad,
        0
    );

    cartCountBadge.textContent = totalItems;
    summaryCount.textContent = totalItems;
    summaryTotal.textContent = formatCOP(totalAmount);

    if (cart.length === 0) {
        cartItemsContainer.innerHTML = `
      <p class="empty-state">
        Tu carrito está vacío. Agrega un producto del catálogo para comenzar.
      </p>
    `;
        return;
    }

    cartItemsContainer.innerHTML = cart
        .map((item) => {
            const customMeta = item.personalizacion
                ? `<div class="cart-item-meta">
             <strong>Personalizado:</strong> "${escapeHtml(item.personalizacion.texto)}" ·
             Talla: ${escapeHtml(item.personalizacion.talla)} ·
             Color: ${escapeHtml(item.personalizacion.color)}
             ${item.personalizacion.notas ? `· Notas: ${escapeHtml(item.personalizacion.notas)}` : ""}
           </div>`
                : `<div class="cart-item-meta">Producto estándar · ${formatCOP(item.precio)} c/u</div>`;

            return `
        <div class="cart-item">
          <div>
            <strong>${escapeHtml(item.nombre)}</strong>
            ${customMeta}
            <div class="cart-item-meta"><strong>Subtotal:</strong> ${formatCOP(item.precio * item.cantidad)}</div>
          </div>

          <div class="cart-item-actions">
            <button type="button" class="btn btn-outline-dark btn-sm" data-action="dec" data-key="${escapeHtml(item.cartKey)}" aria-label="Disminuir cantidad">−</button>
            <strong>${item.cantidad}</strong>
            <button type="button" class="btn btn-outline-dark btn-sm" data-action="inc" data-key="${escapeHtml(item.cartKey)}" aria-label="Aumentar cantidad">+</button>
            <button type="button" class="btn btn-outline-dark btn-sm" data-action="remove" data-key="${escapeHtml(item.cartKey)}">Quitar</button>
          </div>
        </div>
      `;
        })
        .join("");
}

// 7. EVENTOS DE INTERFAZ

// Filtros por categoría
filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
        filterButtons.forEach((btn) => btn.classList.remove("active"));
        button.classList.add("active");
        activeCategory = button.dataset.category;
        renderCatalog();
    });
});

// Buscador en tiempo real
searchInput.addEventListener("input", (event) => {
    searchTerm = event.target.value;
    renderCatalog();
});

// Delegación de eventos en la grilla del catálogo
catalogGrid.addEventListener("click", (event) => {
    const btn = event.target.closest('button[data-action="add-to-cart"]');
    if (!btn) return;

    addToCart(btn.dataset.productId);

    // Feedback visual breve en el botón
    const originalText = btn.textContent;
    btn.textContent = "✓ Agregado";
    setTimeout(() => {
        btn.textContent = originalText;
    }, 900);
});

// Validación y envío del formulario de personalización
customizerForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const productoId = customProductSelect.value;
    const texto = customTextInput.value.trim();
    const talla = customSizeSelect.value;
    const color = customColorSelect.value;
    const notas = customNotesInput.value.trim();

    // Validaciones básicas
    if (!productoId) {
        showFormFeedback("Por favor selecciona un producto base.", "error");
        customProductSelect.focus();
        return;
    }

    if (texto.length < 2) {
        showFormFeedback("Escribe al menos 2 caracteres para el texto a estampar.", "error");
        customTextInput.focus();
        return;
    }

    addToCart(productoId, { texto, talla, color, notas });
    showFormFeedback("✓ Producto personalizado agregado al carrito.", "success");
    customizerForm.reset();
});

function showFormFeedback(message, type) {
    formFeedback.textContent = message;
    formFeedback.className = `form-feedback ${type}`;
}

// Delegación de eventos dentro del carrito (+, -, quitar)
cartItemsContainer.addEventListener("click", (event) => {
    const btn = event.target.closest("button[data-action]");
    if (!btn) return;

    const { action, key } = btn.dataset;
    if (action === "inc") updateItemQuantity(key, 1);
    if (action === "dec") updateItemQuantity(key, -1);
    if (action === "remove") removeFromCart(key);
});

// Vaciar carrito
clearCartBtn.addEventListener("click", () => {
    if (cart.length === 0) return;
    cart = [];
    saveCartToStorage();
    renderCart();
});

// Confirmación simulada de pedido (en Bloque 2/3 se conectará al Backend Express + Supabase)
checkoutBtn.addEventListener("click", () => {
    if (cart.length === 0) {
        alert("Tu carrito está vacío. Agrega al menos un producto antes de confirmar.");
        return;
    }

    const total = cart.reduce((acc, item) => acc + item.precio * item.cantidad, 0);
    alert(
        `¡Pedido registrado en modo demo!\nTotal: ${formatCOP(total)}\n\nEn la siguiente fase este botón enviará el pedido real a tu API en Node.js + Supabase.`
    );
    cart = [];
    saveCartToStorage();
    renderCart();
});

// 8. INICIALIZACIÓN AL CARGAR LA PÁGINA
populateCustomizerSelect();
renderCatalog();
renderCart();