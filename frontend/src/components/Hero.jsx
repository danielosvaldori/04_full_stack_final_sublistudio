export function Hero() {
    return (
        <section id="hero" className="hero">
            <div className="container hero-grid">
                <div className="hero-content">
                    <span className="eyebrow">Diseño Independiente · Sublimación Profesional</span>
                    <h1>
                        Estampa tus ideas en <span className="text-accent">productos que duran</span>
                    </h1>
                    <p>
                        Mugs mágicos, camisetas tacto algodón, termos y accesorios personalizados a todo color.
                        Elige un artículo del catálogo o crea tu diseño a medida en segundos.
                    </p>
                    <div className="hero-actions">
                        <a href="#productos" className="btn btn-primary">
                            Explorar Catálogo
                        </a>
                        <a href="#personalizar" className="btn btn-outline-light">
                            Crear Diseño Propio
                        </a>
                    </div>
                </div>

                <aside className="hero-showcase" aria-label="Destacado de la semana">
                    <span className="showcase-tag">Más Vendido</span>
                    <img
                        src="https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=600&q=80"
                        alt="Mug Mágico Personalizado 11oz"
                    />
                    <div className="showcase-info">
                        <strong>Mug Mágico 11oz</strong>
                        <span>Desde $25.000 COP</span>
                    </div>
                </aside>
            </div>
        </section>
    );
}