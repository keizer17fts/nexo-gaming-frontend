import { useState } from "react";
import { useRecurso } from "../../hooks/useRecurso";
import { mensajesService } from "../../services/mensajesService";
export default function MensajesAdmin() {
  const { datos, cargando, error, recargar } = useRecurso(mensajesService);
  const [filtro, setFiltro] = useState("Todos"),
    [aviso, setAviso] = useState(""),
    [ocupado, setOcupado] = useState(null);
  async function estado(m, e) {
    setOcupado(m.id);
    setAviso("");
    try {
      await mensajesService.modificar(m.id, { estado: e });
      await recargar();
    } catch (e) {
      setAviso(e.cuerpo?.mensaje || e.message);
    } finally {
      setOcupado(null);
    }
  }
  return (
    <section className="admin-page">
      <h1>Mensajes de contacto</h1>
      <p>
        Revisa las consultas enviadas desde la tienda y registra su seguimiento.
      </p>
      <label htmlFor="filtro-mensajes">Estado</label>
      <select
        id="filtro-mensajes"
        className="form-select mb-4"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
      >
        {["Todos", "Nuevo", "Leído", "Respondido"].map((v) => (
          <option key={v}>{v}</option>
        ))}
      </select>
      {(error || aviso) && <p role="alert">{error || aviso}</p>}
      {cargando ? (
        <p role="status">Cargando mensajes…</p>
      ) : (
        <>
          {datos
            .filter((m) => filtro === "Todos" || m.estado === filtro)
            .map((m) => (
              <article className="admin-panel mb-3" key={m.id}>
                <div className="d-flex justify-content-between flex-wrap">
                  <h2 className="h4">{m.asunto}</h2>
                  <span>{m.estado}</span>
                </div>
                <p>
                  <strong>{m.nombre}</strong> — {m.correo}
                </p>
                <p style={{ whiteSpace: "pre-wrap" }}>{m.mensaje}</p>
                <p className="small">
                  {new Date(m.fecha).toLocaleString("es-CL")}
                </p>
                <div className="d-flex flex-wrap gap-2">
                  {["Nuevo", "Leído", "Respondido"]
                    .filter((v) => v !== m.estado)
                    .map((v) => (
                      <button
                        key={v}
                        disabled={ocupado === m.id}
                        className="btn btn-outline-primary btn-sm"
                        onClick={() => estado(m, v)}
                      >
                        Marcar como {v.toLowerCase()}
                      </button>
                    ))}
                </div>
              </article>
            ))}
          {!datos.some((m) => filtro === "Todos" || m.estado === filtro) && (
            <p>No hay mensajes en este estado.</p>
          )}
        </>
      )}
    </section>
  );
}
