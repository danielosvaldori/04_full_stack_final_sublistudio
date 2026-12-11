import { useState } from "react";
import { formatCOP } from "../utils/format";

export function CustomizerForm({ products, onAddToCart }) {
    const [productoId, setProductoId] = useState("");
    const [textoEstampado, setTextoEstampado] = useState("");
    const [talla, setTalla] = useState("Estándar");
    const [colorBase, setColorBase] = useState("Blanco");
    const [notas, setNotas] = useState("");
    const [feedback, setFeedback] = useState({ message: "", type: "" });

    function handleSubmit(event) {
        event.preventDefault();

        if (!productoId) {
            setFeedback({
                message: "Por favor selecciona un producto base.",
                type: "error",
            });
            return;
        }

        if (textoEstampado.trim().length < 2) {
            setFeedback({
                message: "Escribe al menos 2 caracteres para el texto a estampar.",
                type: "error",
            });
            return;
        }

        const selectedProduct = products.find((p) => p.id === Number(productoId));
        if (!selectedProduct) return;

        onAddToCart(selectedProduct, {
            texto_estampado: textoEstampado.trim(),
            talla_o_tamano: talla,
            color_base: colorBase,
            notas: notas.trim(),
        });

        setFeedback({
            message: "✓ Producto personalizado agregado al carrito.",
            type: "success",
        });

        // Reinicia el formulario tras agregar
        setProductoId("");
        setTextoEstampado("");
        setTalla("Estándar");
        setColorBase("Blanco");
        setNotas("");
    }

    return (
        <section id="personalizar" className="section section-dark">
            <div className="container">
                <div className="section-header">
                    <div>
                        <span className="eyebrow">Taller de Estampado</span>
                        <h2>Personaliza tu Producto</h2>
                        <p className="section-subtitle">
                            Configura texto, talla, color base y notas técnicas antes de llevarlo al carrito.
                        </p>
                    </div>
                </div>

                <form className="customizer-form" onSubmit={handleSubmit} noValidate>
                    <div className="form-grid">
                        <div className="form-group">
                            <label htmlFor="custom-product">Producto base</label>
                            <select
                                id="custom-product"
                                value={productoId}
                                onChange={(e) => setProductoId(e.target.value)}
                            >
                                <option value="">Selecciona un producto...</option>
                                {products.map((product) => (
                                    <option key={product.id} value={product.id}>
                                        {product.nombre} — {formatCOP(product.precio)}
                                    </option>
                                ))}
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="custom-text">Texto o frase a estampar</label>
                            <input
                                type="text"
                                id="custom-text"
                                placeholder="Ej: Edición Limitada · Medellín 2026"
                                maxLength={60}
                                value={textoEstampado}
                                onChange={(e) => setTextoEstampado(e.target.value)}
                            />
                        </div>

                        <div className="form-group">
                            <label htmlFor="custom-size">Talla / Capacidad</label>
                            <select
                                id="custom-size"
                                value={talla}
                                onChange={(e) => setTalla(e.target.value)}
                            >
                                <option value="Estándar">Estándar / 11oz</option>
                                <option value="S">Talla S</option>
                                <option value="M">Talla M</option>
                                <option value="L">Talla L</option>
                                <option value="XL">Talla XL</option>
                            </select>
                        </div>

                        <div className="form-group">
                            <label htmlFor="custom-color">Color base</label>
                            <select
                                id="custom-color"
                                value={colorBase}
                                onChange={(e) => setColorBase(e.target.value)}
                            >
                                <option value="Blanco">Blanco</option>
                                <option value="Negro Mágico">Negro Mágico</option>
                                <option value="Dorado">Dorado</option>
                            </select>
                        </div>
                    </div>

                    <div className="form-group">
                        <label htmlFor="custom-notes">
                            Notas de diseño o URL de imagen de referencia (opcional)
                        </label>
                        <textarea
                            id="custom-notes"
                            rows={2}
                            placeholder="Ej: Logo centrado en alta resolución, fondo transparente..."
                            value={notas}
                            onChange={(e) => setNotas(e.target.value)}
                        />
                    </div>

                    <p className={`form-feedback ${feedback.type}`} aria-live="polite">
                        {feedback.message}
                    </p>

                    <button type="submit" className="btn btn-primary">
                        Agregar Personalización al Carrito
                    </button>
                </form>
            </div>
        </section>
    );
}