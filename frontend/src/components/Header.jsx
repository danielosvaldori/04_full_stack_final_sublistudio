export function Header({ searchTerm, onSearchChange, cartCount }) {
    return (
        <>
            <div className="promo-bar">
                <div className="container promo-content">
                    <span>
                        <strong>ENVÍO GRATIS</strong> en pedidos superiores a $120.000 COP · Estampado HD Epson L1800
                    </span>
                    <a href="#personalizar" className="promo-link">
                        Personaliza el tuyo →
                    </a>
                </div>
            </div>

            <header className="site-header">
                <div className="container header-content">
                    <a href="#hero" className="brand">
                        SUBLI<span className="brand-accent">STUDIO</span>
                    </a>

                    <div className="header-search">
                        <label htmlFor="search-input" className="sr-only">
                            Buscar productos
                        </label>
                        <input
                            type="search"
                            id="search-input"
                            placeholder="Buscar mugs, camisetas, termos..."
                            value={searchTerm}
                            onChange={(e) => onSearchChange(e.target.value)}
                        />
                    </div>

                    <nav className="main-nav" aria-label="Navegación principal">
                        <a href="#productos">Catálogo</a>
                        <a href="#personalizar">Personalizar</a>
                        <a href="#pedidos">Pedidos</a>
                        <a href="#carrito" className="nav-cart">
                            Carrito <span className="badge">{cartCount}</span>
                        </a>
                    </nav>
                </div>
            </header>
        </>
    );
}