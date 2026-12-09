import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { usuariosService } from "../../services/usuariosService";
export default function EditarUsuario() {
  const { id } = useParams();
  const navegar = useNavigate();
  const [form, setForm] = useState({
    run: "",
    nombre: "",
    apellidos: "",
    correo: "",
    tipo: "Cliente",
  });
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [guardando, setGuardando] = useState(false);
  useEffect(() => {
    usuariosService
      .obtener(id)
      .then((u) =>
        setForm({
          run: u.run || "",
          nombre: u.nombre || "",
          apellidos: u.apellidos || "",
          correo: u.correo || "",
          tipo: u.tipo || "Cliente",
        }),
      )
      .catch(() => setError("No se encontró el usuario."))
      .finally(() => setCargando(false));
  }, [id]);
  function cambiar(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }
  async function guardar(e) {
    e.preventDefault();
    setError("");
    setGuardando(true);
    try {
      const original = await usuariosService.obtener(id);
      await usuariosService.actualizar(id, {
        ...original,
        ...form,
        run: form.run.trim(),
        nombre: form.nombre.trim(),
        apellidos: form.apellidos.trim(),
        correo: form.correo.trim().toLowerCase(),
      });
      navegar("/admin/usuarios");
    } catch {
      setError("No se pudieron guardar los cambios.");
    } finally {
      setGuardando(false);
    }
  }
  return (
    <section className="admin-page container-fluid py-2">
      <Link to="/admin/usuarios" className="btn btn-sm btn-outline-light mb-3">
        <i className="bi bi-arrow-left me-2" />
        Volver a usuarios
      </Link>
      <span className="admin-eyebrow d-block">CUENTAS</span>
      <h1 className="luxury-title display-5 mb-4">Editar usuario</h1>
      {cargando ? (
        <p role="status">Cargando usuario…</p>
      ) : (
        <form className="admin-panel" onSubmit={guardar}>
          <div className="row g-3">
            {[
              { name: "run", label: "RUN", type: "text" },
              { name: "nombre", label: "Nombre", type: "text" },
              { name: "apellidos", label: "Apellidos", type: "text" },
              { name: "correo", label: "Correo", type: "email" },
            ].map((c) => (
              <div className="col-md-6" key={c.name}>
                <label className="form-label" htmlFor={c.name}>
                  {c.label} *
                </label>
                <input
                  className="form-control"
                  id={c.name}
                  name={c.name}
                  type={c.type}
                  value={form[c.name]}
                  onChange={cambiar}
                  required
                />
              </div>
            ))}
            <div className="col-md-6">
              <label className="form-label" htmlFor="tipo">
                Tipo de usuario
              </label>
              <select
                className="form-select"
                id="tipo"
                name="tipo"
                value={form.tipo}
                onChange={cambiar}
              >
                <option>Cliente</option>
                <option>Vendedor</option>
                <option>Administrador</option>
              </select>
            </div>
          </div>
          {error && (
            <div className="alert alert-danger mt-3" role="alert">
              {error}
            </div>
          )}
          <button className="btn btn-luxury mt-4" disabled={guardando}>
            {guardando ? "Guardando…" : "Guardar cambios"}
          </button>
        </form>
      )}
    </section>
  );
}
