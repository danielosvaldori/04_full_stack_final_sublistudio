# SubliStudio — Tienda Virtual & Personalizador de Sublimación (Full Stack JS)

Aplicación web Full Stack para la venta y personalización de productos sublimados (mugs mágicos, camisetas, termos y accesorios), desarrollada como Proyecto Final del programa **Desarrollo Web Full Stack JavaScript (ESTUD-IA / ESUMER / SAPIENCIA)**.

## Enlaces del Despliegue Público

* **Sitio Web (Frontend en Vercel):** https://04-full-stack-final-sublistudio.vercel.app
* **API REST (Backend en Render):** https://zero4-full-stack-final-sublistudio.onrender.com
* **Health Check de la API:** https://zero4-full-stack-final-sublistudio.onrender.com/api/health
* **Endpoint de Catálogo en vivo:** https://zero4-full-stack-final-sublistudio.onrender.com/api/productos

> **Nota sobre el servidor gratuito de Render:** La instancia gratuita entra en reposo tras 15 minutos de inactividad. La primera petición puede tardar entre 30 y 50 segundos mientras el servidor despierta; a partir de ese momento las respuestas son inmediatas.

---

## Arquitectura y Evolución por Módulos

El repositorio conserva la progresión técnica completa del curso organizada en carpetas independientes:

```text
├── v1-vanilla/          # Módulo 1: Prototipo en HTML5 semántico, CSS3 moderno y JavaScript Vanilla
├── frontend/            # Módulo 2: Aplicación SPA en React + Vite consumiendo la API REST propia
├── backend/             # Módulo 3: API REST en Node.js + Express conectada a PostgreSQL (Supabase)
├── 00_archivo_historico/# Respaldo de iteraciones visuales y técnicas durante el desarrollo
└── README.md            # Módulos 4 y 5: Documentación técnica, despliegue y guía de uso
```

### Stack Tecnológico

| Capa | Tecnologías |
| :--- | :--- |
| **Frontend** | React, Vite, CSS3 (Design Tokens, Flexbox, CSS Grid, Responsive), `fetch` (`async/await`), `localStorage` |
| **Backend** | Node.js (ES Modules), Express, CORS, dotenv, `@supabase/supabase-js` |
| **Base de Datos** | PostgreSQL en Supabase (esquema relacional normalizado en 6 tablas con claves foráneas) |
| **Infraestructura** | Git / GitHub (CI/CD), Vercel (Frontend) y Render (Backend) |

---

## Modelo Relacional de Base de Datos (Supabase / PostgreSQL)

La base de datos está normalizada bajo la convención de entidades en singular:

* `usuario`: Registro de usuarios/clientes de la plataforma.
* `producto`: Catálogo base de artículos sublimables (`nombre`, `descripcion`, `precio`, `categoria`, `imagen_url`).
* `carrito`: Estructura relacional para reservas temporales (`usuario_id`, `producto_id`, `cantidad`).
* `personalizacion`: Especificaciones de estampado por artículo (`texto_estampado`, `talla_o_tamano`, `color_base`, `notas`).
* `pedido`: Cabecera de la compra confirmada (`cliente_nombre`, `cliente_email`, `direccion_envio`, `total`, `estado`).
* `detalle_pedido`: Relación entre pedidos, productos y personalizaciones, preservando el `precio_unitario` histórico.

---

## Documentación de la API REST (`/backend`)

Base URL en producción: `https://zero4-full-stack-final-sublistudio.onrender.com`

| Método | Endpoint | Descripción |
| :--- | :--- | :--- |
| `GET` | `/` | Estado general del servicio y listado de endpoints disponibles. |
| `GET` | `/api/health` | Verificación de salud (*health check*) y marca de tiempo del servidor. |
| `GET` | `/api/productos` | Lista el catálogo completo desde Supabase (admite `?categoria=` y `?buscar=`). |
| `GET` | `/api/productos/:id` | Obtiene el detalle de un producto por su `id`. |
| `POST` | `/api/productos` | Crea un nuevo producto en el catálogo (`nombre`, `precio`, `categoria`, `descripcion`, `imagen_url`). |
| `GET` | `/api/pedidos` | Lista los pedidos persistentes con sus detalles, productos y personalizaciones asociadas. |
| `POST` | `/api/pedidos` | Registra un pedido real, recalcula el total de forma segura en el servidor y guarda sus personalizaciones. |
| `PATCH` | `/api/pedidos/:id` | Actualiza el estado del pedido (`pendiente`, `en_produccion`, `enviado`, `entregado`, `cancelado`). |
| `DELETE` | `/api/pedidos/:id` | Elimina un pedido y en cascada sus líneas en `detalle_pedido`. |

---

## Funcionalidades Verificables en la Aplicación

1. **Catálogo dinámico desde Supabase:** Filtrado por categorías (`Mugs`, `Camisetas`, `Termos`, `Accesorios`) y búsqueda en tiempo real desde la barra superior.
2. **Taller de Personalización:** Formulario controlado con validaciones para configurar texto a estampar, talla/capacidad, color base y notas técnicas.
3. **Carrito Persistente:** Suma/resta de cantidades, eliminación individual, cálculo de subtotales y persistencia en `localStorage` al recargar (`F5`).
4. **Checkout y Panel CRUD en vivo:** Confirmación de pedidos contra Express + Supabase (`POST`), visualización persistente tras `F5` (`GET`), cambio de estado de producción (`PATCH`) y eliminación con confirmación (`DELETE`).

---

## Ejecución en Entorno Local

### 1. Clonar el repositorio
```bash
git clone [https://github.com/danielosvaldori/04_full_stack_final_sublistudio.git](https://github.com/danielosvaldori/04_full_stack_final_sublistudio.git)
cd 04_full_stack_final_sublistudio
```

### 2. Configurar y levantar el Backend (`/backend`)
```bash
cd backend
npm install
```
Crea `backend/.env` tomando como plantilla `backend/.env.example`:
```env
PORT=3000
SUPABASE_URL=[https://tu-proyecto.supabase.co](https://tu-proyecto.supabase.co)
SUPABASE_SERVICE_ROLE_KEY=tu_clave_secreta_de_supabase
FRONTEND_URL=http://localhost:5173
```
Inicia el servidor:
```bash
npm run dev
```

### 3. Configurar y levantar el Frontend (`/frontend`)
En una segunda terminal:
```bash
cd frontend
npm install
```
Crea `frontend/.env` tomando como plantilla `frontend/.env.example`:
```env
VITE_API_URL=http://localhost:3000
```
Inicia Vite:
```bash
npm run dev
```

---

## Autor

**Daniel Osvaldo Ríos Oquendo** — Medellín, Colombia
Proyecto Final de Certificación · Desarrollo Web Full Stack JS (ESTUD-IA / ESUMER / SAPIENCIA)