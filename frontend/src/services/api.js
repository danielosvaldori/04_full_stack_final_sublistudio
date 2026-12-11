const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000";

async function request(endpoint, options = {}) {
    const response = await fetch(`${API_URL}${endpoint}`, {
        headers: {
            "Content-Type": "application/json",
            ...options.headers,
        },
        ...options,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(data.error || `Error HTTP ${response.status}`);
    }

    return data;
}

export function getProductos() {
    return request("/api/productos");
}

export function getPedidos() {
    return request("/api/pedidos");
}

export function createPedido(payload) {
    return request("/api/pedidos", {
        method: "POST",
        body: JSON.stringify(payload),
    });
}

export function updatePedidoEstado(id, estado) {
    return request(`/api/pedidos/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ estado }),
    });
}

export function deletePedido(id) {
    return request(`/api/pedidos/${id}`, {
        method: "DELETE",
    });
}