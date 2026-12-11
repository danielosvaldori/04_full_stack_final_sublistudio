import { useState } from "react";
import { formatCOP } from "../utils/format";

export function CartSection({
    cart,
    onUpdateQuantity,
    onRemoveItem,
    onClearCart,
    onSubmitOrder,
    submittingOrder,
}) {
    const [clienteNombre, setClienteNombre] = useState("");
    const [clienteEmail, setClienteEmail] = useState("");
    const [direccionEnvio, setDireccionEnvio] = useState("");
    const [feedback, setFeedback] = useState({ message: "", type: "" });

    const totalItems = cart.reduce((acc, item) => acc + item.cantidad, 0);
    const totalAmount = cart.reduce(
        (acc, item) => acc + item.precio * item.cantidad,
        0
    );

    async function handleCheckout(event) {
        event.preventDefault();

        if (cart.length === 0) {
            setFeedback({
                message: "Tu carrito está vacío. Agrega al menos un producto.",
                type: "error",
            });
            return;
        }

        if (clienteNombre.trim().length < 2) {
            setFeedback({
                message: "Ingresa el nombre del cliente para registrar el pedido.",
                type: "error",
            });
            return;
        }

        if (!clienteEmail.includes("@")) {
            setFeedback({
                message: "Ingresa un correo electrónico válido.",
                type: "error",
            });
            return;
        }

        setFeedback({ message: "", type: "" });

        const result = await onSubmitOrder({
            cliente_nombre: clienteNombre.trim(),
            cliente_email: clienteEmail.trim(),
            direccion_envio: direccionEnvio.trim() || "Recoger en taller",
            items: cart.map((item) => ({
                producto_id: item.producto_id,
                cantidad: item.cantidad,
                personalizacion: item.personalizacion,
            })),
        });

        if (result.ok) {
            setFeedback({
                message: `✓ Pedido #${result.pedido.id} guardado en Supabase por ${formatCOP(result.pedido.total)}.`,
                type: "success",
            });
            setClienteNombre("");
            setClienteEmail("");
            setDireccionEnvio("");
        } else {
            setFeedback({
                message: `Error: ${result.error}`,
                type: "error",
            });
        }
    }

    return (
        <section id="carrito" className="section section-light">
            <div className="container">
                <div className="section-header">
                    <div>
                        <h2>Tu Carrito</h2>
                        <p className="section-subtitle">
                            Revisa tus productos y envía el pedido real a nuestra base de datos.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        onClick={onClearCart}
                        disabled={cart.length === 0}
                    >
                        Vaciar Carrito
                    </button>
                </div>

                <div className="cart-layout">
                    <div className="cart-items">
                        {cart.length === 0 ? (
                            <p className="empty-state">
                                Tu carrito está vacío. Agrega un producto del catálogo o personaliza uno arriba.
                            </p>
                        ) : (
                            cart.map((item) => (
                                <div key={item.cartKey} className="cart-item">
                                    <div>
                                        <strong>{item.nombre}</strong>
                                        {item.personalizacion ? (
                                            <div className="cart-item-meta">
                                                <strong>Personalizado:</strong> &ldquo;{item.personalizacion.texto_estampado}&rdquo; ·{" "}
                                                Talla: {item.personalizacion.talla_o_tamano} ·{" "}
                                                Color: {item.personalizacion.color_base}
                                                {item.personalizacion.notas
                                                    ? ` · Notas: ${item.personalizacion.notas}`
                                                    : ""}
                                            </div>
                                        ) : (
                                            <div className="cart-item-meta">
                                                Producto estándar · {formatCOP(item.precio)} c/u
                                            </div>
                                        )}
                                        <div className="cart-item-meta">
                                            <strong>Subtotal:</strong> {formatCOP(item.precio * item.cantidad)}
                                        </div>
                                    </div>

                                    <div className="cart-item-actions">
                                        <button
                                            type="button"
                                            className="btn btn-outline-dark btn-sm"
                                            onClick={() => onUpdateQuantity(item.cartKey, -1)}
                                            aria-label="Disminuir cantidad"
                                        >
                                            −
                                        </button>
                                        <strong>{item.cantidad}</strong>
                                        <button
                                            type="button"
                                            className="btn btn-outline-dark btn-sm"
                                            onClick={() => onUpdateQuantity(item.cartKey, 1)}
                                            aria-label="Aumentar cantidad"
                                        >
                                            +
                                        </button>
                                        <button
                                            type="button"
                                            className="btn btn-outline-dark btn-sm"
                                            onClick={() => onRemoveItem(item.cartKey)}
                                        >
                                            Quitar
                                        </button>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>

                    <aside className="cart-summary">
                        <h3>Confirmar Pedido</h3>

                        <div className="summary-row">
                            <span>Artículos</span>
                            <strong>{totalItems}</strong>
                        </div>
                        <div className="summary-row summary-total">
                            <span>Total estimado</span>
                            <strong>{formatCOP(totalAmount)}</strong>
                        </div>

                        <form className="checkout-fields" onSubmit={handleCheckout} noValidate>
                            <div className="form-group">
                                <label htmlFor="cliente-nombre">Nombre completo</label>
                                <input
                                    id="cliente-nombre"
                                    type="text"
                                    placeholder="Ej: Laura Gómez"
                                    value={clienteNombre}
                                    onChange={(e) => setClienteNombre(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="cliente-email">Correo electrónico</label>
                                <input
                                    id="cliente-email"
                                    type="email"
                                    placeholder="Ej: laura@correo.com"
                                    value={clienteEmail}
                                    onChange={(e) => setClienteEmail(e.target.value)}
                                />
                            </div>

                            <div className="form-group">
                                <label htmlFor="cliente-direccion">Dirección de envío (opcional)</label>
                                <input
                                    id="cliente-direccion"
                                    type="text"
                                    placeholder="Ej: Cra 43A #1-50, Medellín"
                                    value={direccionEnvio}
                                    onChange={(e) => setDireccionEnvio(e.target.value)}
                                />
                            </div>

                            {feedback.message && (
                                <p className={`form-feedback ${feedback.type}`} aria-live="polite">
                                    {feedback.message}
                                </p>
                            )}

                            <button
                                type="submit"
                                className="btn btn-primary btn-full"
                                disabled={submittingOrder || cart.length === 0}
                            >
                                {submittingOrder ? "Enviando pedido..." : "Confirmar y Guardar Pedido"}
                            </button>
                        </form>
                    </aside>
                </div>
            </div>
        </section>
    );
}