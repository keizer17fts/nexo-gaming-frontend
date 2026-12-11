import { Link } from "react-router-dom";
export default function Footer() {
  return (
    <footer className="nexo-footer">
      <div className="nexo-wrap nexo-footer-grid">
        <div>
          <img
            className="nexo-logo"
            src="/brand/logo-nexo.png"
            alt="Nexo Gaming"
          />
          <p>Tu espacio. Tu equipo. Tu juego.</p>
        </div>
        <div>
          <h2>Explora</h2>
          <Link to="/productos">Catálogo</Link>
          <Link to="/categorias">Categorías</Link>
          <Link to="/ofertas">Ofertas</Link>
          <Link to="/blog">Guías</Link>
          <Link to="/nosotros">Nosotros</Link>
          <Link to="/contacto">Contacto</Link>
        </div>
        <div>
          <h2>Tu cuenta</h2>
          <Link to="/login">Iniciar sesión</Link>
          <Link to="/wishlist">Favoritos</Link>
          <Link to="/preguntas-frecuentes">Preguntas frecuentes</Link>
        </div>
      </div>
      <p className="nexo-wrap nexo-disclaimer">
        Proyecto académico · Compras y pagos de demostración.
      </p>
    </footer>
  );
}
