import { formatCOP } from "../utils/format";

const STATUS_OPTIONS = [
    { value: "pendiente", label: "Pendiente" },
    { value: "en_produccion", label: "En producción" },
    { value: "enviado", label: "Enviado" },
    { value: "entregado", label: "Entregado" },
    { value: "cancelado", label: "Cancelado" },
];

export function OrdersPanel({
    orders,
    loading,
    error,
    onReload,
    onStatusChange,
    onDeleteOrder,
}) {
    return (
        <section
            id="pedidos"
            className="section section-light"
            style={{ borderTop: "1px solid var(--border-light)" }}
        >
            <div className="container">
                <div className="section-header">
                    <div>
                        <h2>Panel de Pedidos (Supabase en vivo)</h2>
                        <p className="section-subtitle">
                            Gestiona los pedidos persistentes: cambia su estado de producción (PATCH) o elimínalos (DELETE).
                        </p>
                    </div>
                    <button
                        type="button"
                        className="btn btn-outline-dark btn-sm"
                        onClick={onReload}
                    >
                        ↻ Actualizar lista
                    </button>
                </div>

                {loading && <div className="status-box">Cargando pedidos registrados...</div>}

                {!loading && error && (
                    <div className="status-box status-error">
                        <p>Error: {error}</p>
                        <button type="button" className="btn btn-primary btn-sm" onClick={onReload}>
                            Reintentar
                        </button>
                    </div>
                )}

                {!loading && !error && orders.length === 0 && (
                    <div className="status-box">
                        Aún no hay pedidos registrados. Confirma uno desde el carrito para verlo persistir aquí.
                    </div>
                )}

                {!loading && !error && orders.length > 0 && (
                    <div className="orders-grid">
                        {orders.map((order) => (
                            <article key={order.id} className="order-card">
                                <div className="order-header">
                                    <strong>Pedido #{order.id}</strong>
                                    <span className="order-status-badge">{order.estado}</span>
                                </div>

                                <div>
                                    <p>
                                        <strong>{order.cliente_nombre}</strong> · {order.cliente_email}
                                    </p>
                                    <p className="cart-item-meta">
                                        Envío: {order.direccion_envio || "Recoger en taller"}
                                    </p>
                                    <p className="cart-item-meta">
                                        Fecha: {new Date(order.created_at).toLocaleString("es-CO")}
                                    </p>
                                </div>

                                <ul className="order-items-list">
                                    {(order.detalle_pedido || []).map((det) => (
                                        <li key={det.id}>
                                            • <strong>{det.cantidad}x</strong>{" "}
                                            {det.producto?.nombre || "Producto"} ({formatCOP(det.precio_unitario)})
                                            {det.personalizacion?.texto_estampado && (
                                                <span>
                                                    {" "}
                                                    — Estampado: &ldquo;{det.personalizacion.texto_estampado}&rdquo; (
                                                    {det.personalizacion.talla_o_tamano}, {det.personalizacion.color_base})
                                                </span>
                                            )}
                                        </li>
                                    ))}
                                </ul>

                                <div className="summary-row">
                                    <span>Total confirmado</span>
                                    <strong>{formatCOP(order.total)}</strong>
                                </div>

                                <div className="order-controls">
                                    <div className="form-group" style={{ flex: 1 }}>
                                        <label htmlFor={`status-${order.id}`} className="sr-only">
                                            Cambiar estado del pedido #{order.id}
                                        </label>
                                        <select
                                            id={`status-${order.id}`}
                                            value={order.estado}
                                            onChange={(e) => onStatusChange(order.id, e.target.value)}
                                        >
                                            {STATUS_OPTIONS.map((opt) => (
                                                <option key={opt.value} value={opt.value}>
                                                    {opt.label}
                                                </option>
                                            ))}
                                        </select>
                                    </div>

                                    <button
                                        type="button"
                                        className="btn btn-danger btn-sm"
                                        onClick={() => onDeleteOrder(order.id)}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </div>
        </section>
    );
}