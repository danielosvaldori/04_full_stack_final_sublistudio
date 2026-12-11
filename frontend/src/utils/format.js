export function formatCOP(value) {
    return `$${Number(value || 0).toLocaleString("es-CO")} COP`;
}