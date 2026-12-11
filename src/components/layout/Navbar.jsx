import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useCarrito } from "../../context/CarritoContext";
import { useWishlist } from "../../context/WishlistContext";
import { useAuth } from "../../context/AuthContext";
export default function Navbar() {
  const [abierto, setAbierto] = useState(false),
    [q, setQ] = useState("");
  const navigate = useNavigate();
  const { cantidad } = useCarrito();
  const wish = useWishlist();
  const { usuario, cerrarSesion } = useAuth();
  const [cuentaAbierta, setCuentaAbierta] = useState(false);
  const cuentaRef = useRef(null);
  const botonCuenta = useRef(null);
  const panel = usuario?.tipo === "Cliente" ? "/mi-cuenta" : "/admin";

  useEffect(() => {
    const cerrarFuera = (event) => {
      if (!cuentaRef.current?.contains(event.target)) setCuentaAbierta(false);
    };
    document.addEventListener("pointerdown", cerrarFuera);
    return () => document.removeEventListener("pointerdown", cerrarFuera);
  }, []);

  function salir() {
    setCuentaAbierta(false);
    cerrarSesion();
    navigate("/", { replace: true });
  }
  return (
    <>
      <div className="nexo-strip">Tu próximo setup empieza aquí</div>
      <div className="nexo-header">
        <div className="nexo-wrap nexo-bar">
          <Link to="/" aria-label="Nexo Gaming, inicio">
            <img
              className="nexo-logo"
              src="/brand/logo-nexo.png"
              alt="Nexo Gaming"
            />
          </Link>
          <form
            className="nexo-search"
            onSubmit={(e) => {
              e.preventDefault();
              navigate("/productos?buscar=" + encodeURIComponent(q));
            }}
          >
            <input
              aria-label="Buscar productos"
              placeholder="¿Qué le falta a tu setup?"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />
            <button aria-label="Buscar">
              <i className="bi bi-search" />
            </button>
          </form>
          {usuario ? (
            <div
              className="nexo-account"
              ref={cuentaRef}
              onPointerEnter={(event) => {
                if (event.pointerType === "mouse") setCuentaAbierta(true);
              }}
              onPointerLeave={() => {
                if (!cuentaRef.current?.contains(document.activeElement)) setCuentaAbierta(false);
              }}
              onBlur={(event) => {
                if (!event.currentTarget.contains(event.relatedTarget)) setCuentaAbierta(false);
              }}
              onKeyDown={(event) => {
                if (event.key === "Escape") {
                  setCuentaAbierta(false);
                  botonCuenta.current?.focus();
                }
              }}
            >
              <button
                ref={botonCuenta}
                type="button"
                className="nexo-account-trigger"
                aria-label="Mi cuenta"
                aria-expanded={cuentaAbierta}
                aria-controls="nexo-menu-cuenta"
                onClick={() => setCuentaAbierta(true)}
              >
                <i className="bi bi-person" aria-hidden="true" />
              </button>
              {cuentaAbierta && (
                <div className="nexo-account-menu" id="nexo-menu-cuenta">
                  <p>{usuario.nombre || usuario.correo}</p>
                  <Link to={panel} onClick={() => setCuentaAbierta(false)}>
                    <i className="bi bi-grid" aria-hidden="true" /> Ingresar a panel
                  </Link>
                  <button type="button" onClick={salir}>
                    <i className="bi bi-box-arrow-right" aria-hidden="true" /> Cerrar sesión
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link to="/login" aria-label="Mi cuenta">
              <i className="bi bi-person" aria-hidden="true" />
            </Link>
          )}
          <Link to="/wishlist" aria-label="Favoritos">
            <i className="bi bi-heart" />
            <small>{wish.cantidad}</small>
          </Link>
          <Link to="/carrito" aria-label="Carrito">
            <i className="bi bi-bag" />
            <small>{cantidad}</small>
          </Link>
          <button
            className="nexo-toggle"
            aria-label="Abrir menú"
            aria-expanded={abierto}
            onClick={() => setAbierto(!abierto)}
          >
            <i className="bi bi-list" />
          </button>
        </div>
        <nav
          className={"nexo-nav " + (abierto ? "abierto" : "")}
          aria-label="Categorías"
        >
          {[
            ["Todos los productos", ""],
            ["Teclados", "teclados"],
            ["Mouse", "mouse"],
            ["Audio", "audio"],
            ["Mousepads", "mousepads"],
          ].map(([t, c]) => (
            <Link
              key={t}
              onClick={() => setAbierto(false)}
              to={"/productos" + (c ? "?categoria=" + c : "")}
            >
              {t}
            </Link>
          ))}
          {[
            ["/categorias", "Categorías"],
            ["/ofertas", "Ofertas"],
            ["/blog", "Guías"],
            ["/contacto", "Contacto"],
          ].map(([ruta, texto]) => (
            <Link key={ruta} to={ruta} onClick={() => setAbierto(false)}>
              {texto}
            </Link>
          ))}
        </nav>
      </div>
    </>
  );
}
