import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useProducto } from "../../hooks/useProducto";
import { useRecurso } from "../../hooks/useRecurso";
import { productosService } from "../../services/productosService";
import { useCarrito } from "../../context/CarritoContext";
import { useWishlist } from "../../context/WishlistContext";
import { variantesDe } from "../../utils/catalogoGamer";
import ComplementosProducto, {
  AvisoReposicion,
} from "../../components/detalle/ComplementosProducto";
import { clp } from "../../utils/formato";
export default function DetalleProducto() {
  const { id } = useParams();
  const {
    producto: p,
    cargando,
    error,
    noEncontrado,
    recargar,
  } = useProducto(id);
  const { datos = [] } = useRecurso(productosService);
  const { agregar } = useCarrito();
  const wish = useWishlist();
  const [foto, setFoto] = useState(0),
    [cantidad, setCantidad] = useState(1),
    [aviso, setAviso] = useState("");
  useEffect(() => {
    setFoto(0);
    setCantidad(1);
    setAviso("");
  }, [id]);
  if (cargando)
    return (
      <p className="nexo-wrap nexo-section" role="status">
        Cargando producto…
      </p>
    );
  if (error || noEncontrado || !p)
    return (
      <section className="nexo-wrap nexo-section">
        <h1>
          {noEncontrado
            ? "Producto no encontrado"
            : "No se pudo cargar el producto"}
        </h1>
        <button onClick={recargar}>Reintentar</button>
      </section>
    );
  const fotos = [...new Set([p.imagen, ...(p.galeria || [])].filter(Boolean))];
  return (
    <section className="nexo-wrap nexo-section">
      <nav aria-label="Ruta">
        <Link to="/productos">Productos</Link> / {p.nombre}
      </nav>
      <div className="nexo-detail">
        <div>
          <img
            className="nexo-main-photo"
            src={fotos[foto] || "/brand/sin-imagen.svg"}
            alt={p.nombre}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "/brand/sin-imagen.svg";
            }}
          />
          <div className="nexo-thumbs">
            {fotos.map((src, i) => (
              <button
                key={src}
                aria-label={"Ver imagen " + (i + 1)}
                aria-pressed={foto === i}
                onClick={() => setFoto(i)}
              >
                <img src={src} alt="" />
              </button>
            ))}
          </div>
        </div>
        <div>
          <p>
            {p.marca} · SKU {p.codigo}
          </p>
          <h1>{p.nombre}</h1>
          <p>{p.descripcion}</p>
          {p.descuentoOferta > 0 && (
            <p>
              <del>{clp(p.precio)}</del>{" "}
              <span className="nexo-discount">−{p.descuentoOferta}%</span>
            </p>
          )}
          <strong className="nexo-price">
            {clp(p.precioFinal ?? p.precio)}
          </strong>
          <p>{p.stock > 0 ? p.stock + " unidades disponibles" : "Agotado"}</p>
          <h2 className="h6">Color: {p.color}</h2>
          <div className="nexo-variants">
            {variantesDe(datos, p).map((v) => (
              <Link
                key={v.id}
                to={"/productos/" + v.id}
                aria-current={String(v.id) === String(id) ? "true" : undefined}
              >
                <span
                  className="nexo-swatch"
                  style={{ background: v.colorHex }}
                />
                {v.color}
                {v.stock === 0 ? " · Agotado" : ""}
              </Link>
            ))}
          </div>
          <div className="nexo-buy">
            <label>
              Cantidad
              <input
                aria-label="Cantidad"
                type="number"
                min="1"
                max={p.stock || 1}
                value={cantidad}
                onChange={(e) => setCantidad(Number(e.target.value))}
              />
            </label>
            <button
              className="btn btn-luxury"
              aria-label="Agregar al carrito"
              disabled={p.stock < 1}
              onClick={() => {
                const r = agregar(p, cantidad);
                setAviso(
                  r.ok
                    ? "Producto agregado al carrito."
                    : "Revisa la cantidad y el stock disponible.",
                );
              }}
            >
              Agregar al carrito
            </button>
          </div>
          <p role="status">{aviso}</p>
          <button
            className="btn btn-outline-primary"
            aria-pressed={wish.estaEnWishlist(p.id)}
            onClick={() => wish.alternar(p.id)}
          >
            {wish.estaEnWishlist(p.id)
              ? "Quitar de favoritos"
              : "Agregar a favoritos"}
          </button>
          {p.stock < 1 && <AvisoReposicion key={p.id} productoId={p.id} />}
          <p className="small mt-3">
            Compra de demostración. No se realizan cobros reales.
          </p>
        </div>
      </div>
      <section className="nexo-specs">
        <h2>Conoce tu próximo equipo</h2>
        <p>{p.historia || p.descripcion}</p>
        <dl>
          {Object.entries(p.especificaciones || {}).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{String(v)}</dd>
            </div>
          ))}
        </dl>
        {p.fuente && (
          <a href={p.fuente} target="_blank" rel="noreferrer">
            Especificaciones del fabricante
          </a>
        )}
      </section>
      <ComplementosProducto producto={p} productos={datos} />
    </section>
  );
}
