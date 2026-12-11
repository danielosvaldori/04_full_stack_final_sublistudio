import { useEffect, useState } from "react";
import { Header } from "./components/Header";
import { Hero } from "./components/Hero";
import { ProductCard } from "./components/ProductCard";
import { getProductos } from "./services/api";

const CATEGORIES = ["Todos", "Mugs", "Camisetas", "Termos", "Accesorios"];

export default function App() {
    const [products, setProducts] = useState([]);
    const [loadingProducts, setLoadingProducts] = useState(true);
    const [productsError, setProductsError] = useState(null);

    const [activeCategory, setActiveCategory] = useState("Todos");
    const [searchTerm, setSearchTerm] = useState("");
    const [cart, setCart] = useState([]);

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

    useEffect(() => {
        loadProducts();
    }, []);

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