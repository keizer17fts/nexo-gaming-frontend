import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { usuariosService } from "../../services/usuariosService";
export default function DetalleUsuario() {
  const { id } = useParams();
  const [usuario, setUsuario] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    usuariosService
      .obtener(id)
      .then(setUsuario)
      .catch(() => setError("No se encontró el usuario."));
  }, [id]);
  return (
    <section className="admin-page container-fluid py-2">
      <Link to="/admin/usuarios" className="btn btn-sm btn-outline-light mb-3">
        <i className="bi bi-arrow-left me-2" />
        Volver a usuarios
      </Link>
      <span className="admin-eyebrow d-block">CUENTA</span>
      <h1 className="luxury-title display-5 mb-4">Detalle de usuario</h1>
      {error ? (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      ) : !usuario ? (
        <p role="status">Cargando usuario…</p>
      ) : (
        <div className="admin-panel">
          <h2 className="h4 luxury-title">
            {usuario.nombre} {usuario.apellidos}
          </h2>
          <dl className="row mt-3">
            <dt className="col-sm-3">RUN</dt>
            <dd className="col-sm-9">{usuario.run || "Pendiente"}</dd>
            <dt className="col-sm-3">Correo</dt>
            <dd className="col-sm-9">{usuario.correo}</dd>
            <dt className="col-sm-3">Tipo</dt>
            <dd className="col-sm-9">{usuario.tipo || "Cliente"}</dd>
            <dt className="col-sm-3">Región</dt>
            <dd className="col-sm-9">{usuario.region || "No informada"}</dd>
            <dt className="col-sm-3">Comuna</dt>
            <dd className="col-sm-9">{usuario.comuna || "No informada"}</dd>
          </dl>
          <div className="d-flex flex-wrap gap-2">
            <Link
              className="btn btn-luxury"
              to={`/admin/usuarios/${usuario.id}/compras`}
            >
              Ver historial de compras
            </Link>
            <Link
              className="btn btn-outline-light"
              to={`/admin/usuarios/${usuario.id}/editar`}
            >
              Editar usuario
            </Link>
          </div>
        </div>
      )}
    </section>
  );
}
