import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { productosService } from "../../services/productosService";
import { categoriasService } from "../../services/categoriasService";
const vacio = {
  codigo: "",
  nombre: "",
  marca: "",
  modelo: "",
  color: "",
  colorHex: "#25272b",
  precio: "",
  stock: "",
  stockCritico: 2,
  categoria: "",
  imagen: "",
  descripcion: "",
  historia: "",
  fuente: "",
};
export default function ProductoForm({ modo = "nuevo" }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState(vacio),
    [categorias, setCategorias] = useState([]),
    [galeria, setGaleria] = useState(""),
    [spec, setSpec] = useState(""),
    [error, setError] = useState(""),
    [cargando, setCargando] = useState(modo === "editar"),
    [guardando, setGuardando] = useState(false);
  useEffect(() => {
    let activo = true;
    categoriasService
      .listar()
      .then((d) => {
        if (activo) setCategorias(d);
      })
      .catch(() => {
        if (activo) setError("No se pudieron cargar las categorías.");
      });
    if (modo === "editar")
      productosService
        .obtener(id)
        .then((p) => {
          if (!activo) return;
          setForm({ ...vacio, ...p });
          setGaleria((p.galeria || []).join("\n"));
          setSpec(
            Object.entries(p.especificaciones || {})
              .map(([k, v]) => `${k}: ${v}`)
              .join("\n"),
          );
        })
        .catch(() => {
          if (activo) setError("No se pudo cargar el producto.");
        })
        .finally(() => {
          if (activo) setCargando(false);
        });
    return () => {
      activo = false;
    };
  }, [id, modo]);
  function cambiar(e) {
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));
  }
  async function guardar(e) {
    e.preventDefault();
    setError("");
    const especificaciones = {};
    for (const linea of spec.split("\n").filter((l) => l.trim())) {
      const i = linea.indexOf(":");
      if (i < 1) {
        setError("Escribe cada especificación como Característica: valor.");
        return;
      }
      especificaciones[linea.slice(0, i).trim()] = linea.slice(i + 1).trim();
    }
    const datos = {
      ...form,
      precio: Number(form.precio),
      stock: Number(form.stock),
      stockCritico: Number(form.stockCritico),
      galeria: galeria
        .split("\n")
        .map((x) => x.trim())
        .filter(Boolean),
      especificaciones,
    };
    if (
      [datos.precio, datos.stock, datos.stockCritico].some(
        (n) => !Number.isInteger(n) || n < 0,
      )
    ) {
      setError("Precio y existencias deben ser números enteros no negativos.");
      return;
    }
    setGuardando(true);
    try {
      if (modo === "editar") await productosService.actualizar(id, datos);
      else await productosService.crear(datos);
      navigate("/admin/productos", { replace: true });
    } catch (e) {
      setError(e.cuerpo?.mensaje || e.message || "No se pudo guardar.");
    } finally {
      setGuardando(false);
    }
  }
  if (cargando) return <p role="status">Cargando producto…</p>;
  return (
    <section className="admin-page">
      <Link to="/admin/productos">Volver a productos</Link>
      <h1 className="mt-3">
        {modo === "editar" ? "Editar producto" : "Nuevo producto"}
      </h1>
      <p>
        Cada color se registra con un SKU y stock propios. Usa el mismo modelo y
        marca para agrupar variantes.
      </p>
      <form onSubmit={guardar} className="admin-panel">
        <div className="row g-3">
          {[
            ["codigo", "Código SKU", "text", true],
            ["nombre", "Nombre", "text", true],
            ["marca", "Marca", "text", true],
            ["modelo", "Modelo", "text", true],
            ["color", "Color", "text", true],
            ["colorHex", "Muestra del color", "color", true],
            ["precio", "Precio (CLP)", "number", true],
            ["stock", "Stock disponible", "number", true],
            ["stockCritico", "Umbral de stock crítico", "number", true],
            ["imagen", "Imagen principal (URL o ruta)", "text", false],
            ["fuente", "Fuente del fabricante", "url", false],
          ].map(([name, label, type, required]) => (
            <div className="col-md-6" key={name}>
              <label className="form-label" htmlFor={name}>
                {label}
                {required ? " *" : ""}
              </label>
              <input
                id={name}
                name={name}
                type={type}
                className="form-control"
                required={required}
                min={type === "number" ? 0 : undefined}
                step={type === "number" ? 1 : undefined}
                minLength={name === "codigo" ? 3 : undefined}
                maxLength={
                  {
                    codigo: 30,
                    nombre: 100,
                    marca: 100,
                    modelo: 80,
                    color: 60,
                    imagen: 500,
                    fuente: 500,
                  }[name]
                }
                value={form[name] ?? ""}
                onChange={cambiar}
              />
            </div>
          ))}
          <div className="col-md-6">
            <label htmlFor="categoria" className="form-label">
              Categoría *
            </label>
            <select
              id="categoria"
              name="categoria"
              className="form-select"
              value={form.categoria}
              required
              onChange={cambiar}
            >
              <option value="">Seleccionar</option>
              {categorias.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nombre}
                </option>
              ))}
            </select>
          </div>
          {[
            ["descripcion", "Descripción breve", 500],
            ["historia", "Descripción completa", 4000],
          ].map(([name, label, max]) => (
            <div className="col-12" key={name}>
              <label htmlFor={name} className="form-label">
                {label}
              </label>
              <textarea
                id={name}
                name={name}
                className="form-control"
                rows="3"
                maxLength={max}
                value={form[name] || ""}
                onChange={cambiar}
              />
            </div>
          ))}
          <div className="col-md-6">
            <label htmlFor="galeria" className="form-label">
              Galería (una URL por línea)
            </label>
            <textarea
              id="galeria"
              className="form-control"
              rows="5"
              value={galeria}
              onChange={(e) => setGaleria(e.target.value)}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="spec" className="form-label">
              Especificaciones (Característica: valor)
            </label>
            <textarea
              id="spec"
              className="form-control"
              rows="5"
              placeholder="Conexión: USB"
              value={spec}
              onChange={(e) => setSpec(e.target.value)}
            />
          </div>
        </div>
        {error && (
          <p className="alert alert-danger mt-3" role="alert">
            {error}
          </p>
        )}
        <div className="d-flex gap-3 justify-content-end mt-4">
          <Link className="btn btn-outline-primary" to="/admin/productos">
            Cancelar
          </Link>
          <button className="btn btn-luxury" disabled={guardando}>
            {guardando
              ? "Guardando…"
              : modo === "editar"
                ? "Guardar cambios"
                : "Crear producto"}
          </button>
        </div>
      </form>
    </section>
  );
}
