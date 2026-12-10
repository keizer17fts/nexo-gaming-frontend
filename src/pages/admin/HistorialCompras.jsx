import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { usuariosService } from "../../services/usuariosService";
import { ordenesService } from "../../services/ordenesService";
import { formatearPrecio } from "../../utils/formato";
export default function HistorialCompras() {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [ordenes, setOrdenes] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    Promise.all([usuariosService.obtener(id), ordenesService.listar()])
      .then(([u, lista]) => {
        setUsuario(u);
        setOrdenes(
          lista.filter(
            (o) =>
              String(o.usuarioId || "") === String(u.id) ||
              String(o.usuarioId || "") === String(u.run || ""),
          ),
        );
      })
      .catch(() => setError("No se pudo cargar el historial. Verifica la API."))
      .finally(() => setCargando(false));
  }, [id]);
  const total = ordenes
    .filter((o) => String(o.estado).toLowerCase() === "pagado")
    .reduce((s, o) => s + Number(o.total || 0), 0);
  return (
    <section className="admin-page container-fluid py-2">
      <Link
        to={`/admin/usuarios/${id}`}
        className="btn btn-sm btn-outline-light mb-3"
      >
        <i className="bi bi-arrow-left me-2" />
        Volver al usuario
      </Link>
      <span className="admin-eyebrow d-block">ACTIVIDAD DEL CLIENTE</span>
      <h1 className="luxury-title display-5 mb-2">Historial de compras</h1>
      {usuario && (
        <p className="text-gold-light mb-4">
          {usuario.nombre} {usuario.apellidos} · {usuario.correo}
        </p>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}
      {cargando ? (
        <p role="status">Cargando historial…</p>
      ) : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-sm-6">
              <div className="admin-stat-card">
                <span>Órdenes registradas</span>
                <strong>{ordenes.length}</strong>
              </div>
            </div>
            <div className="col-sm-6">
              <div className="admin-stat-card">
                <span>Total de compras pagadas</span>
                <strong>{formatearPrecio(total)}</strong>
              </div>
            </div>
          </div>
          <div className="admin-panel">
            <h2 className="h4 luxury-title mb-3">Órdenes del usuario</h2>
            {ordenes.length === 0 ? (
              <p>Este usuario todavía no tiene compras registradas.</p>
            ) : (
              <div className="table-responsive">
                <table className="table admin-table align-middle">
                  <thead>
                    <tr>
                      <th>N.º orden</th>
                      <th>Fecha</th>
                      <th>Estado</th>
                      <th>Productos</th>
                      <th className="text-end">Total</th>
                      <th></th>
                    </tr>
                  </thead>
                  <tbody>
                    {ordenes.map((o) => (
                      <tr key={o.id}>
                        <td>#{o.id}</td>
                        <td>
                          {o.fecha
                            ? new Date(o.fecha).toLocaleDateString("es-CL")
                            : "—"}
                        </td>
                        <td>{o.estado}</td>
                        <td>
                          {(o.items || []).reduce(
                            (s, i) => s + Number(i.cantidad || 0),
                            0,
                          )}{" "}
                          unidades
                        </td>
                        <td className="text-end">
                          {formatearPrecio(o.total || 0)}
                        </td>
                        <td>
                          <Link
                            className="btn btn-sm btn-outline-light"
                            to={`/admin/ordenes/${o.id}`}
                          >
                            Ver boleta
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
