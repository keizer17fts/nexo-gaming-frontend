import { useEffect, useState } from "react";
import { AdminTableSkeleton } from "../../components/skeleton/LuxurySkeletons";
import { Link } from "react-router-dom";
import { productosService } from "../../services/productosService";
import { formatearPrecio } from "../../utils/formato";
export default function ProductosCriticos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);
  useEffect(() => {
    setCargando(true);
    setError("");
    productosService
      .listar()
      .then((data) =>
        setProductos(
          data.filter(
            (p) => Number(p.stock || 0) <= Number(p.stockCritico ?? 2),
          ),
        ),
      )
      .catch(() => setError("No fue posible consultar el inventario."))
      .finally(() => setCargando(false));
  }, [recarga]);
  return (
    <section className="admin-page container-fluid py-2">
      <Link to="/admin/productos" className="btn btn-sm btn-outline-light mb-3">
        <i className="bi bi-arrow-left me-2" />
        Volver a productos
      </Link>
      <div className="mb-4">
        <span className="admin-eyebrow">CONTROL DE INVENTARIO</span>
        <h1 className="luxury-title display-5">Productos críticos</h1>
        <p className="text-gold-light">
          Fragancias que alcanzaron el umbral mínimo de stock y requieren
          reposición.
        </p>
      </div>
      <div className="admin-panel">
        {error && (
          <div
            role="alert"
            className="alert alert-warning d-flex flex-wrap gap-3 align-items-center"
          >
            <span>{error}</span>
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={() => setRecarga((n) => n + 1)}
            >
              Reintentar
            </button>
          </div>
        )}
        {cargando ? (
          <AdminTableSkeleton filas={5} columnas={6} showFilters={false} />
        ) : error ? null : productos.length ? (
          <div className="table-responsive">
            <table className="table admin-table align-middle">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>SKU</th>
                  <th className="text-end">Stock actual</th>
                  <th className="text-end">Mínimo</th>
                  <th className="text-end">Precio</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {productos.map((p) => (
                  <tr key={p.id}>
                    <td className="fw-semibold">
                      {p.nombre}
                      <small className="d-block text-secondary">
                        {p.marca}
                      </small>
                    </td>
                    <td>{p.codigo || p.id}</td>
                    <td className="text-end">
                      <span className="badge text-bg-danger">
                        {p.stock ?? 0}
                      </span>
                    </td>
                    <td className="text-end">{p.stockCritico ?? 2}</td>
                    <td className="text-end">{formatearPrecio(p.precio)}</td>
                    <td className="text-end">
                      <Link
                        className="btn btn-sm btn-luxury"
                        to={`/admin/productos/${p.id}/editar`}
                      >
                        Actualizar stock
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="admin-empty-state">
            <i className="bi bi-check-circle" />
            <h2 className="h5 luxury-title">Inventario saludable</h2>
            <p className="mb-0">No hay productos bajo su umbral de stock.</p>
          </div>
        )}
        <p className="small text-gold-light mt-3 mb-0">
          Productos que requieren atención: {productos.length}
        </p>
      </div>
    </section>
  );
}
