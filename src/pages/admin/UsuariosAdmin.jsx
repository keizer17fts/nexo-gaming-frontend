import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { AdminTableSkeleton } from "../../components/skeleton/LuxurySkeletons";
import { usuariosService } from "../../services/usuariosService";

export default function UsuariosAdmin() {
  const [usuarios, setUsuarios] = useState([]);
  const [busqueda, setBusqueda] = useState("");
  const [tipo, setTipo] = useState("Todos");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  const cargar = useCallback(async () => {
    setCargando(true);
    setError("");
    try {
      setUsuarios(await usuariosService.listar());
    } catch {
      setError("No se pudieron cargar los usuarios. Verifica la API.");
    } finally {
      setCargando(false);
    }
  }, []);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const filtrados = usuarios.filter(
    (u) =>
      `${u.nombre || ""} ${u.apellidos || ""} ${u.correo || ""} ${u.run || ""}`
        .toLowerCase()
        .includes(busqueda.toLowerCase()) &&
      (tipo === "Todos" || u.tipo === tipo),
  );

  return (
    <section className="admin-page container-fluid py-2">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <span className="admin-eyebrow d-block">GESTIÓN DE CUENTAS</span>
          <h1 className="luxury-title display-5">Usuarios</h1>
          <p className="text-gold-light mb-0">
            Administra cuentas y revisa el historial de compras.
          </p>
        </div>
        <Link className="btn btn-luxury" to="/admin/usuarios/nuevo">
          <i className="bi bi-person-plus me-2" />
          Nuevo usuario
        </Link>
      </div>

      {error && (
        <div
          role="alert"
          className="alert alert-danger d-flex flex-wrap align-items-center gap-2"
        >
          {error}
          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={cargar}
            disabled={cargando}
          >
            Reintentar
          </button>
        </div>
      )}

      {cargando ? (
        <AdminTableSkeleton filas={6} columnas={5} />
      ) : (
        <div className="admin-panel">
          <div className="row g-3 mb-3">
            <div className="col-md-8">
              <label className="form-label" htmlFor="buscarUsuario">
                Buscar usuario
              </label>
              <input
                id="buscarUsuario"
                className="form-control"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Nombre, RUN o correo"
              />
            </div>
            <div className="col-md-4">
              <label className="form-label" htmlFor="tipoUsuario">
                Tipo de usuario
              </label>
              <select
                id="tipoUsuario"
                className="form-select"
                value={tipo}
                onChange={(e) => setTipo(e.target.value)}
              >
                <option>Todos</option>
                <option>Administrador</option>
                <option>Vendedor</option>
                <option>Cliente</option>
              </select>
            </div>
          </div>

          {error ? (
            <p>No se pudo mostrar el listado de usuarios.</p>
          ) : filtrados.length === 0 ? (
            <p>No se encontraron usuarios.</p>
          ) : (
            <div className="table-responsive">
              <table className="table admin-table align-middle">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>RUN</th>
                    <th>Correo</th>
                    <th>Tipo</th>
                    <th className="text-end">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((u) => (
                    <tr key={u.id}>
                      <td className="fw-semibold">
                        {u.nombre} {u.apellidos}
                      </td>
                      <td>{u.run || "Pendiente"}</td>
                      <td>{u.correo}</td>
                      <td>
                        <span className="badge text-bg-secondary">
                          {u.tipo || "Cliente"}
                        </span>
                      </td>
                      <td className="text-end text-nowrap">
                        <Link
                          className="btn btn-sm btn-outline-light me-2"
                          to={`/admin/usuarios/${u.id}`}
                        >
                          Ver
                        </Link>
                        <Link
                          className="btn btn-sm btn-outline-light"
                          to={`/admin/usuarios/${u.id}/editar`}
                          aria-label={`Editar ${u.nombre}`}
                        >
                          <i className="bi bi-pencil" />
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
