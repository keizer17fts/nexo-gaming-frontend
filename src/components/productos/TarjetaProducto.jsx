import { useState } from "react";
import { useCarrito } from "../../context/CarritoContext";
import { Link } from "react-router-dom";
import { useWishlist } from "../../context/WishlistContext";
import { clp } from "../../utils/formato";
export default function TarjetaProducto({ producto: p, columna = "" }) {
  const { alternar, estaEnWishlist } = useWishlist();
  const { agregar } = useCarrito();
  const [aviso, setAviso] = useState("");
  return (
    <article className={"nexo-card " + columna}>
      <button
        className="nexo-heart"
        aria-label="Agregar a favoritos"
        aria-pressed={estaEnWishlist(p.id)}
        onClick={() => alternar(p.id)}
      >
        <i className={"bi bi-heart" + (estaEnWishlist(p.id) ? "-fill" : "")} />
      </button>
      <Link to={"/productos/" + p.id}>
        <img
          loading="lazy"
          src={p.imagen || "/brand/sin-imagen.svg"}
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = "/brand/sin-imagen.svg";
          }}
          alt={p.nombre}
        />
        <div className="nexo-card-body">
          <small>{p.marca}</small>
          <h3>{p.nombre}</h3>
          <p>
            <span className="nexo-swatch" style={{ background: p.colorHex }} />
            {p.color}
          </p>
          {p.descuentoOferta > 0 && (
            <div>
              <del>{clp(p.precio)}</del>{" "}
              <span className="nexo-discount">−{p.descuentoOferta}%</span>
            </div>
          )}
          <strong>{clp(p.precioFinal ?? p.precio)}</strong>
          <span className="nexo-stock">
            {p.stock > 0 ? "Disponible" : "Agotado"}
          </span>
        </div>
      </Link>
      <div className="nexo-card-action">
        <button
          className="btn btn-luxury w-100"
          disabled={p.stock < 1}
          aria-label={"Agregar " + p.nombre + " al carrito"}
          onClick={() => {
            const r = agregar(p, 1);
            setAviso(
              r.ok
                ? "Agregado al carrito."
                : "No quedan más unidades disponibles.",
            );
          }}
        >
          {p.stock > 0 ? "Agregar al carrito" : "Agotado"}
        </button>
        <span className="small d-block mt-2" role="status">
          {aviso}
        </span>
      </div>
    </article>
  );
}
