import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { supabase } from "./supabaseClient.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// === MIDDLEWARES ===
// Permite peticiones desde tu frontend local (Vite) y desde Vercel en producción
app.use(
    cors({
        origin: process.env.FRONTEND_URL ? process.env.FRONTEND_URL.split(",") : "*",
    })
);
// Permite leer cuerpos JSON en peticiones POST y PATCH
app.use(express.json());

// === RUTA RAÍZ (Resumen público de la API) ===
app.get("/", (req, res) => {
    res.json({
        service: "SubliStudio API REST",
        status: "online",
        endpoints: [
            "GET /api/health",
            "GET /api/productos",
            "POST /api/productos",
            "GET /api/pedidos",
            "POST /api/pedidos",
            "PATCH /api/pedidos/:id",
            "DELETE /api/pedidos/:id",
        ],
    });
});

// === RUTA DE SALUD (Health Check) ===
app.get("/api/health", (req, res) => {
    res.json({
        ok: true,
        service: "SubliStudio API",
        timestamp: new Date().toISOString(),
    });
});

// =========================================================
// ENDPOINTS DE PRODUCTOS (Catálogo)
// =========================================================

// GET /api/productos — Listar productos (soporta ?categoria=Mugs&buscar=magico)
app.get("/api/productos", async (req, res) => {
    try {
        const { categoria, buscar } = req.query;

        let query = supabase
            .from("producto")
            .select("*")
            .order("id", { ascending: true });

        if (categoria && categoria !== "Todos") {
            query = query.eq("categoria", categoria);
        }

        if (buscar && buscar.trim() !== "") {
            query = query.ilike("nombre", `%${buscar.trim()}%`);
        }

        const { data, error } = await query;
        if (error) throw error;

        res.json(data);
    } catch (err) {
        console.error("Error en GET /api/productos:", err.message);
        res.status(500).json({ error: "No se pudieron cargar los productos." });
    }
});

// GET /api/productos/:id — Consultar un producto específico
app.get("/api/productos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabase
            .from("producto")
            .select("*")
            .eq("id", id)
            .single();

        if (error) {
            return res.status(404).json({ error: "Producto no encontrado." });
        }

        res.json(data);
    } catch (err) {
        console.error("Error en GET /api/productos/:id:", err.message);
        res.status(500).json({ error: "Error consultando el producto." });
    }
});

// POST /api/productos — Crear un nuevo producto en el catálogo
app.post("/api/productos", async (req, res) => {
    try {
        const { nombre, descripcion, precio, categoria, imagen_url } = req.body;

        if (!nombre || !precio || !categoria) {
            return res.status(400).json({
                error: "Los campos nombre, precio y categoria son obligatorios.",
            });
        }

        const { data, error } = await supabase
            .from("producto")
            .insert([{ nombre, descripcion, precio: Number(precio), categoria, imagen_url }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json(data);
    } catch (err) {
        console.error("Error en POST /api/productos:", err.message);
        res.status(500).json({ error: "No se pudo crear el producto." });
    }
});

// =========================================================
// ENDPOINTS DE PEDIDOS + PERSONALIZACIONES (CRUD Completo)
// =========================================================

// GET /api/pedidos — Listar pedidos con sus detalles, productos y personalizaciones
app.get("/api/pedidos", async (req, res) => {
    try {
        const { data, error } = await supabase
            .from("pedido")
            .select(`
        *,
        detalle_pedido (
          id,
          cantidad,
          precio_unitario,
          producto ( id, nombre, categoria, imagen_url ),
          personalizacion ( id, texto_estampado, talla_o_tamano, color_base, notas )
        )
      `)
            .order("created_at", { ascending: false });

        if (error) throw error;

        res.json(data);
    } catch (err) {
        console.error("Error en GET /api/pedidos:", err.message);
        res.status(500).json({ error: "No se pudieron obtener los pedidos." });
    }
});

// POST /api/pedidos — Crear pedido real calculando totales desde Supabase
app.post("/api/pedidos", async (req, res) => {
    try {
        const { cliente_nombre, cliente_email, direccion_envio, items } = req.body;

        // 1. Validación básica de entrada
        if (!cliente_nombre || !cliente_email || !Array.isArray(items) || items.length === 0) {
            return res.status(400).json({
                error: "Debes enviar cliente_nombre, cliente_email y al menos un artículo en items.",
            });
        }

        // 2. Consultar precios reales desde la BD para evitar manipulación desde el cliente
        const productIds = [...new Set(items.map((item) => Number(item.producto_id)))];
        const { data: dbProducts, error: prodError } = await supabase
            .from("producto")
            .select("id, precio")
            .in("id", productIds);

        if (prodError) throw prodError;

        const priceMap = new Map(dbProducts.map((p) => [p.id, Number(p.precio)]));

        let totalCalculado = 0;
        for (const item of items) {
            const precioReal = priceMap.get(Number(item.producto_id));
            const cantidad = Number(item.cantidad) || 1;
            if (precioReal === undefined || cantidad < 1) {
                return res.status(400).json({
                    error: `Producto inválido o cantidad incorrecta (producto_id: ${item.producto_id}).`,
                });
            }
            totalCalculado += precioReal * cantidad;
        }

        // 3. Crear cabecera en tabla pedido
        const { data: pedidoCreado, error: pedidoError } = await supabase
            .from("pedido")
            .insert([
                {
                    cliente_nombre: cliente_nombre.trim(),
                    cliente_email: cliente_email.trim(),
                    direccion_envio: direccion_envio?.trim() || "Recoger en taller",
                    total: totalCalculado,
                    estado: "pendiente",
                },
            ])
            .select()
            .single();

        if (pedidoError) throw pedidoError;

        // 4. Insertar personalizaciones (si aplican) y líneas de detalle_pedido
        for (const item of items) {
            let personalizacionId = null;

            if (item.personalizacion && item.personalizacion.texto_estampado) {
                const { data: persCreada, error: persError } = await supabase
                    .from("personalizacion")
                    .insert([
                        {
                            producto_id: Number(item.producto_id),
                            texto_estampado: item.personalizacion.texto_estampado,
                            talla_o_tamano: item.personalizacion.talla_o_tamano || "Estándar",
                            color_base: item.personalizacion.color_base || "Blanco",
                            notas: item.personalizacion.notas || null,
                        },
                    ])
                    .select()
                    .single();

                if (persError) throw persError;
                personalizacionId = persCreada.id;
            }

            const { error: detError } = await supabase.from("detalle_pedido").insert([
                {
                    pedido_id: pedidoCreado.id,
                    producto_id: Number(item.producto_id),
                    personalizacion_id: personalizacionId,
                    cantidad: Number(item.cantidad) || 1,
                    precio_unitario: priceMap.get(Number(item.producto_id)),
                },
            ]);

            if (detError) throw detError;
        }

        res.status(201).json({
            mensaje: "Pedido registrado exitosamente en Supabase.",
            pedido: pedidoCreado,
        });
    } catch (err) {
        console.error("Error en POST /api/pedidos:", err.message);
        res.status(500).json({ error: "No se pudo registrar el pedido." });
    }
});

// PATCH /api/pedidos/:id — Actualizar estado de un pedido
app.patch("/api/pedidos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { estado } = req.body;
        const estadosValidos = ["pendiente", "en_produccion", "enviado", "entregado", "cancelado"];

        if (!estadosValidos.includes(estado)) {
            return res.status(400).json({
                error: `Estado inválido. Usa uno de: ${estadosValidos.join(", ")}`,
            });
        }

        const { data, error } = await supabase
            .from("pedido")
            .update({ estado })
            .eq("id", id)
            .select()
            .single();

        if (error || !data) {
            return res.status(404).json({ error: "Pedido no encontrado." });
        }

        res.json({ mensaje: "Estado actualizado.", pedido: data });
    } catch (err) {
        console.error("Error en PATCH /api/pedidos/:id:", err.message);
        res.status(500).json({ error: "No se pudo actualizar el pedido." });
    }
});

// DELETE /api/pedidos/:id — Eliminar un pedido (ON DELETE CASCADE borra su detalle_pedido)
app.delete("/api/pedidos/:id", async (req, res) => {
    try {
        const { id } = req.params;
        const { data, error } = await supabase
            .from("pedido")
            .delete()
            .eq("id", id)
            .select()
            .single();

        if (error || !data) {
            return res.status(404).json({ error: "Pedido no encontrado." });
        }

        res.json({ mensaje: `Pedido #${id} eliminado correctamente.` });
    } catch (err) {
        console.error("Error en DELETE /api/pedidos/:id:", err.message);
        res.status(500).json({ error: "No se pudo eliminar el pedido." });
    }
});

// === INICIAR SERVIDOR ===
app.listen(PORT, () => {
    console.log(`🚀 Servidor SubliStudio corriendo en http://localhost:${PORT}`);
});