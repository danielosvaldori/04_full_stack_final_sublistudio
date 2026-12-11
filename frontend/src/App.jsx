import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ProductCard } from "./components/ProductCard";
import { CustomizerForm } from "./components/CustomizerForm";
import { CartSection } from "./components/CartSection";
import { OrdersPanel } from "./components/OrdersPanel";
import {
  getProductos,
  getPedidos,
  createPedido,
  updatePedidoEstado,
  deletePedido,
} from "./services/api";

const CATEGORIES = ["Todos", "Mugs", "Camisetas", "Termos", "Accesorios"];
const CART_STORAGE_KEY = "sublistudio_cart_react_v1";

export default function App() {
  // Catálogo desde Supabase
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productsError, setProductsError] = useState(null);

  // Pedidos persistentes desde Supabase
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [ordersError, setOrdersError] = useState(null);
  const [submittingOrder, setSubmittingOrder] = useState(false);

  // Estado interactivo de tienda
  const [activeCategory, setActiveCategory] = useState("Todos");
  const [searchTerm, setSearchTerm] = useState("");
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Si el navegador restringe almacenamiento local, el carrito sigue operando en RAM
    }
  }, [cart]);

  async function loadProducts() {
    try {
      setLoadingProducts(true);
      setProductsError(null);
      const data = await getProductos();
      setProducts(data);
    } catch (err) {
      setProductsError(
        err.message || "No se pudo conectar con la API de SubliStudio."
      );
    } finally {
      setLoadingProducts(false);
    }
  }

  async function loadOrders() {
    try {
      setLoadingOrders(true);
      setOrdersError(null);
      const data = await getPedidos();
      setOrders(data);
    } catch (err) {
      setOrdersError(err.message || "No se pudieron cargar los pedidos.");
    } finally {
      setLoadingOrders(false);
    }
  }

  useEffect(() => {
    loadProducts();
    loadOrders();
  }, []);

  // === Operaciones del carrito ===
  function handleAddToCart(product, customization = null) {
    const cartKey = customization
      ? `custom-${product.id}-${customization.texto_estampado}-${customization.talla_o_tamano}-${customization.color_base}`
      : `std-${product.id}`;

    setCart((prevCart) => {
      const existing = prevCart.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prevCart.map((item) =>
          item.cartKey === cartKey
            ? { ...item, cantidad: item.cantidad + 1 }
            : item
        );
      }

      return [
        ...prevCart,
        {
          cartKey,
          producto_id: product.id,
          nombre: product.nombre,
          precio: Number(product.precio),
          cantidad: 1,
          personalizacion: customization,
        },
      ];
    });
  }

  function handleUpdateQuantity(cartKey, delta) {
    setCart((prevCart) =>
      prevCart
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, cantidad: item.cantidad + delta }
            : item
        )
        .filter((item) => item.cantidad > 0)
    );
  }

  function handleRemoveItem(cartKey) {
    setCart((prevCart) => prevCart.filter((item) => item.cartKey !== cartKey));
  }

  function handleClearCart() {
    setCart([]);
  }

  // === Operaciones CRUD reales contra Express + Supabase ===
  async function handleSubmitOrder(payload) {
    try {
      setSubmittingOrder(true);
      const response = await createPedido(payload);
      setCart([]);
      await loadOrders();
      return { ok: true, pedido: response.pedido };
    } catch (err) {
      return { ok: false, error: err.message || "No se pudo guardar el pedido." };
    } finally {
      setSubmittingOrder(false);
    }
  }

  async function handleStatusChange(orderId, newStatus) {
    try {
      await updatePedidoEstado(orderId, newStatus);
      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, estado: newStatus } : order
        )
      );
    } catch (err) {
      alert(`No se pudo actualizar el estado: ${err.message}`);
    }
  }

  async function handleDeleteOrder(orderId) {
    const confirmed = window.confirm(
      `¿Eliminar definitivamente el Pedido #${orderId} de la base de datos?`
    );
    if (!confirmed) return;

    try {
      await deletePedido(orderId);
      setOrders((prev) => prev.filter((order) => order.id !== orderId));
    } catch (err) {
      alert(`No se pudo eliminar el pedido: ${err.message}`);
    }
  }

  const filteredProducts = products.filter((product) => {
    const matchesCategory =
      activeCategory === "Todos" || product.categoria === activeCategory;
    const query = searchTerm.trim().toLowerCase();
    const matchesSearch =
      query === "" ||
      product.nombre.toLowerCase().includes(query) ||
      (product.descripcion || "").toLowerCase().includes(query) ||
      product.categoria.toLowerCase().includes(query);

    return matchesCategory && matchesSearch;
  });

  const totalCartItems = cart.reduce((acc, item) => acc + item.cantidad, 0);

  return (
    <>
      <Header
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        cartCount={totalCartItems}
      />

      <main>
        <Hero />

        <section id="productos" className="section section-light">
          <div className="container">
            <div className="section-header">
              <div>
                <h2>Catálogo de Productos</h2>
                <p className="section-subtitle">
                  Datos cargados en tiempo real desde Node.js + Express + Supabase.
                </p>
              </div>

              <div className="filters" role="group" aria-label="Filtrar por categoría">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    type="button"
                    className={`filter-btn ${activeCategory === category ? "active" : ""}`}
                    onClick={() => setActiveCategory(category)}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {loadingProducts && (
              <div className="status-box">Cargando catálogo desde Supabase...</div>
            )}

            {!loadingProducts && productsError && (
              <div className="status-box status-error">
                <p>Error: {productsError}</p>
                <button type="button" className="btn btn-primary btn-sm" onClick={loadProducts}>
                  Reintentar conexión
                </button>
              </div>
            )}

            {!loadingProducts && !productsError && filteredProducts.length === 0 && (
              <div className="status-box">
                No encontramos productos para esa búsqueda o categoría.
              </div>
            )}

            {!loadingProducts && !productsError && filteredProducts.length > 0 && (
              <div className="catalog-grid">
                {filteredProducts.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    onAddToCart={handleAddToCart}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        <CustomizerForm products={products} onAddToCart={handleAddToCart} />

        <CartSection
          cart={cart}
          onUpdateQuantity={handleUpdateQuantity}
          onRemoveItem={handleRemoveItem}
          onClearCart={handleClearCart}
          onSubmitOrder={handleSubmitOrder}
          submittingOrder={submittingOrder}
        />

        <OrdersPanel
          orders={orders}
          loading={loadingOrders}
          error={ordersError}
          onReload={loadOrders}
          onStatusChange={handleStatusChange}
          onDeleteOrder={handleDeleteOrder}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-content">
          <div className="brand">
            SUBLI<span className="brand-accent">STUDIO</span>
          </div>
          <p>Proyecto Final Full Stack JS (ESTUD-IA / ESUMER / SAPIENCIA) · Medellín, Colombia</p>
        </div>
      </footer>
    </>
  );
}