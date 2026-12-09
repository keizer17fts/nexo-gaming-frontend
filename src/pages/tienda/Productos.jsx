import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useRecurso } from "../../hooks/useRecurso";
import { productosService } from "../../services/productosService";
import { filtrarCatalogo } from "../../utils/catalogoGamer";
import TarjetaProducto from "../../components/productos/TarjetaProducto";
export default function Productos() {
  const {
    datos = [],
    cargando,
    error,
    recargar,
  } = useRecurso(productosService);
  const [params, setParams] = useSearchParams();
  const [color, setColor] = useState(""),
    [marca, setMarca] = useState(""),
    [disponible, setDisponible] = useState(false),
    [orden, setOrden] = useState("nombre");
  const buscar = params.get("buscar") || "",
    categoria = params.get("categoria") || "";
  const listado = filtrarCatalogo(datos, {
    buscar,
    categoria,
    color,
    marca,
    disponible,
    orden,
  });
  function query(k, v) {
    const p = new URLSearchParams(params);
    v ? p.set(k, v) : p.delete(k);
    setParams(p);
  }
  return (
    <section className="nexo-wrap nexo-section">
      <h1>Encuentra tu próximo equipo</h1>
      <p>Periféricos para jugar a tu manera.</p>
      <div className="nexo-catalog">
        <aside className="nexo-filters">
          <h2>Filtrar</h2>
          <label>
            Buscar
            <input
              value={buscar}
              onChange={(e) => query("buscar", e.target.value)}
            />
          </label>
          <label>
            Categoría
            <select
              value={categoria}
              onChange={(e) => query("categoria", e.target.value)}
            >
              <option value="">Todas</option>
              {["teclados", "mouse", "audio", "mousepads"].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
          </label>
          {[
            ["Marca", marca, setMarca, "marca"],
            ["Color", color, setColor, "color"],
          ].map(([t, v, set, k]) => (
            <label key={k}>
              {t}
              <select value={v} onChange={(e) => set(e.target.value)}>
                <option value="">Todos</option>
                {[...new Set(datos.map((p) => p[k]).filter(Boolean))].map(
                  (x) => (
                    <option key={x}>{x}</option>
                  ),
                )}
              </select>
            </label>
          ))}
          <label>
            <input
              type="checkbox"
              checked={disponible}
              onChange={(e) => setDisponible(e.target.checked)}
            />{" "}
            Solo disponibles
          </label>
        </aside>
        <div>
          <div className="nexo-section-heading">
            <span>{listado.length} productos</span>
            <select
              aria-label="Ordenar"
              value={orden}
              onChange={(e) => setOrden(e.target.value)}
            >
              <option value="nombre">Nombre</option>
              <option value="menor">Menor precio</option>
              <option value="mayor">Mayor precio</option>
            </select>
          </div>
          {cargando ? (
            <p role="status">Cargando…</p>
          ) : error ? (
            <div role="alert">
              No se pudo cargar el catálogo.
              <button onClick={recargar}>Reintentar</button>
            </div>
          ) : (
            <div className="nexo-grid">
              {listado.map((p) => (
                <TarjetaProducto key={p.id} producto={p} />
              ))}
            </div>
          )}
          {!cargando && !error && !listado.length && (
            <p>No hay productos con estos filtros.</p>
          )}
        </div>
      </div>
    </section>
  );
}
