import { Link, useParams } from "react-router-dom";
import { useProducto } from "../../hooks/useProducto";
import { useAuth } from "../../context/AuthContext";
import { clp } from "../../utils/formato";
export default function DetalleProductoAdmin() {
  const { id } = useParams();
  const { producto: p, cargando, error } = useProducto(id);
  const { esAdministrador } = useAuth();
  if (cargando) return <p role="status">Cargando…</p>;
  if (error || !p) return <p role="alert">No se pudo cargar el producto.</p>;
  return (
    <section>
      <Link to="/admin/productos">Volver</Link>
      <h1>{p.nombre}</h1>
      <div className="nexo-detail">
        <img
          className="nexo-main-photo"
          src={p.imagen || "/brand/sin-imagen.svg"}
          alt={p.nombre}
        />
        <div>
          <p>SKU: {p.codigo}</p>
          <p>Marca: {p.marca}</p>
          <p>Modelo: {p.modelo}</p>
          <p>Color: {p.color}</p>
          <p>Precio: {clp(p.precio)}</p>
          <p>Stock: {p.stock}</p>
          <p>Umbral crítico: {p.stockCritico ?? 2}</p>
          <p>Categoría: {p.categoria}</p>
          {p.stock <= (p.stockCritico ?? 2) && (
            <p className="alert alert-warning">
              Este producto requiere reposición.
            </p>
          )}
          {p.descuentoOferta > 0 && (
            <p>
              Oferta vigente: {p.descuentoOferta}% — {clp(p.precioFinal)}
            </p>
          )}
          <p>{p.descripcion}</p>
          {esAdministrador && (
            <Link
              className="btn btn-luxury"
              to={`/admin/productos/${id}/editar`}
            >
              Editar producto
            </Link>
          )}
        </div>
      </div>
      <section className="nexo-specs">
        <h2>Ficha técnica</h2>
        <p>{p.historia || p.descripcion}</p>
        <dl>
          {Object.entries(p.especificaciones || {}).map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{String(v)}</dd>
            </div>
          ))}
        </dl>
        <Link to={"/productos/" + p.id}>Ver ficha en la tienda</Link>
      </section>
    </section>
  );
}
