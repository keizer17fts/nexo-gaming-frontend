import { useAuth } from "../../context/AuthContext";
import { Navigate, useLocation, Outlet } from "react-router-dom";
import Footer from "./Footer";
import Navbar from "./Navbar";
import ScrollToTop from "./ScrollToTop";

// Marco de todas las páginas públicas: navbar arriba, footer abajo y la página en medio.
// El fondo (luxury-bg) está en <body> (index.html), igual que en el HTML original.
export default function LayoutTienda() {
  const { esVendedor } = useAuth();
  const { pathname } = useLocation();
  if (esVendedor && pathname !== "/logout")
    return <Navigate replace to="/admin/productos" />;
  return (
    <div className="d-flex flex-column min-vh-100">
      <ScrollToTop />
      <a className="maison-skip-link" href="#contenido-principal">
        Saltar al contenido
      </a>
      <header>
        <Navbar />
      </header>

      <main id="contenido-principal" tabIndex={-1} className="flex-grow-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
