import { useState } from "react";
import { useRecurso } from "../../hooks/useRecurso";
import { ofertasService } from "../../services/ofertasService";
import { productosService } from "../../services/productosService";
import { clp } from "../../utils/formato";
const vacia = {
  productoId: "",
  descuento: 10,
  etiqueta: "",
  vigenteHasta: "",
  activa: true,
};
export default function OfertasAdmin() {
  const ofertas = useRecurso(ofertasService),
    productos = useRecurso(productosService);
  const [form, setForm] = useState(vacia),
    [id, setId] = useState(null),
    [error, setError] = useState(""),
    [guardando, setGuardando] = useState(false);
  function cambiar(e) {
    const { name, value, checked, type } = e.target;
    setForm((f) => ({ ...f, [name]: type === "checkbox" ? checked : value }));
  }
  async function guardar(e) {
    e.preventDefault();
    setGuardando(true);
    setError("");
    try {
      const datos = {
        ...form,
        productoId: Number(form.productoId),
        descuento: Number(form.descuento),
        vigenteHasta: form.vigenteHasta || null,
      };
      if (id) await ofertasService.actualizar(id, datos);
      else await ofertasService.crear(datos);
      setId(null);
      setForm(vacia);
      await ofertas.recargar();
      await productos.recargar();
    } catch (e) {
      setError(e.cuerpo?.mensaje || e.message);
    } finally {
      setGuardando(false);
    }
  }
  async function borrar(id) {
    if (
      !window.confirm(
        "¿Eliminar esta oferta? El producto conservará su precio base.",
      )
    )
      return;
    try {
      await ofertasService.eliminar(id);
      await ofertas.recargar();
      await productos.recargar();
    } catch (e) {
      setError(e.cuerpo?.mensaje || e.message);
    }
  }
  return (
    <section className="admin-page">
      <h1>Ofertas</h1>
      <p>
        Define descuentos por variante. Si hay varias ofertas vigentes para el
        mismo producto, se utiliza el mayor descuento.
      </p>
      {(error || ofertas.error || productos.error) && (
        <p className="alert alert-danger" role="alert">
          {error || ofertas.error || productos.error}
        </p>
      )}
      <form className="admin-panel mb-4" onSubmit={guardar}>
        <h2 className="h4">{id ? "Editar oferta" : "Nueva oferta"}</h2>
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="oferta-producto">Producto y color</label>
            <select
              id="oferta-producto"
              className="form-select"
              name="productoId"
              required
              value={form.productoId}
              onChange={cambiar}
            >
              <option value="">Seleccionar producto</option>
              {productos.datos.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.codigo} — {p.nombre}
                </option>
              ))}
            </select>
          </div>
          <div className="col-md-3">
            <label htmlFor="oferta-descuento">Descuento (%)</label>
            <input
              id="oferta-descuento"
              className="form-control"
              name="descuento"
              type="number"
              min="1"
              max="90"
              step="1"
              required
              value={form.descuento}
              onChange={cambiar}
            />
          </div>
          <div className="col-md-3">
            <label htmlFor="oferta-fecha">Válida hasta (opcional)</label>
            <input
              id="oferta-fecha"
              className="form-control"
              name="vigenteHasta"
              type="date"
              value={form.vigenteHasta}
              onChange={cambiar}
            />
          </div>
          <div className="col-md-8">
            <label htmlFor="oferta-etiqueta">Nombre de la campaña</label>
            <input
              id="oferta-etiqueta"
              className="form-control"
              name="etiqueta"
              maxLength="100"
              value={form.etiqueta}
              onChange={cambiar}
            />
          </div>
          <div className="col-md-4 align-self-end">
            <label>
              <input
                className="form-check-input me-2"
                type="checkbox"
                name="activa"
                checked={form.activa}
                onChange={cambiar}
              />
              Activa
            </label>
          </div>
        </div>
        <div className="d-flex gap-2 mt-3">
          <button
            className="btn btn-luxury"
            disabled={guardando || productos.cargando}
          >
            {guardando ? "Guardando…" : "Guardar oferta"}
          </button>
          {id && (
            <button
              type="button"
              className="btn btn-outline-primary"
              onClick={() => {
                setId(null);
                setForm(vacia);
              }}
            >
              Cancelar edición
            </button>
          )}
        </div>
      </form>
      {ofertas.cargando ? (
        <p role="status">Cargando ofertas…</p>
      ) : (
        <div className="admin-panel table-responsive">
          <table className="table align-middle">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Descuento</th>
                <th>Precio base</th>
                <th>Vigencia</th>
                <th>Estado</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {ofertas.datos.map((o) => {
                const p = productos.datos.find(
                  (p) => String(p.id) === String(o.productoId),
                );
                return (
                  <tr key={o.id}>
                    <td>
                      {p?.nombre || o.productoId}
                      <small className="d-block">{o.etiqueta}</small>
                    </td>
                    <td>{o.descuento}%</td>
                    <td>{clp(p?.precio || 0)}</td>
                    <td>{o.vigenteHasta || "Sin fecha límite"}</td>
                    <td>
                      {!o.activa
                        ? "Inactiva"
                        : o.vigenteHasta &&
                            o.vigenteHasta <
                              new Date().toLocaleDateString("en-CA")
                          ? "Vencida"
                          : "Activa"}
                    </td>
                    <td>
                      <button
                        className="btn btn-sm btn-outline-primary me-2"
                        onClick={() => {
                          setId(o.id);
                          setForm({ ...o, vigenteHasta: o.vigenteHasta || "" });
                          window.scrollTo(0, 0);
                        }}
                      >
                        Editar
                      </button>
                      <button
                        className="btn btn-sm btn-outline-danger"
                        onClick={() => borrar(o.id)}
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!ofertas.datos.length && <p>No hay ofertas creadas.</p>}
        </div>
      )}
    </section>
  );
}
