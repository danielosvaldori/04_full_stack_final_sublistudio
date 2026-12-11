import { useState } from "react";
import { formatCOP } from "../utils/format";

export function ProductCard({ product, onAddToCart }) {
    const [added, setAdded] = useState(false);

    function handleAdd() {
        onAddToCart(product);
        setAdded(true);
        setTimeout(() => setAdded(false), 900);
    }

    return (
        <article className="product-card">
            <div className="product-media">
                <span className="product-badge">{product.categoria}</span>
                <img src={product.imagen_url} alt={product.nombre} loading="lazy" />
            </div>

            <div className="product-body">
                <h3>{product.nombre}</h3>
                <p>{product.descripcion}</p>

                <div className="product-footer">
                    <strong className="price">{formatCOP(product.precio)}</strong>
                    <button type="button" className="btn btn-primary btn-sm" onClick={handleAdd}>
                        {added ? "✓ Agregado" : "Agregar"}
                    </button>
                </div>
            </div>
        </article>
    );
}