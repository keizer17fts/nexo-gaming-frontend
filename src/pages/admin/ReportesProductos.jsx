import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { productosService } from "../../services/productosService";
import { formatearPrecio } from "../../utils/formato";
export default function ReportesProductos() {
  const [productos, setProductos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);
  useEffect(() => {
    setCargando(true);
    setError("");
    productosService
      .listar()
      .then(setProductos)
      .catch(() =>
        setError("No fue posible generar el reporte. Verifica la API."),
      )
      .finally(() => setCargando(false));
  }, []);
  const datos = useMemo(() => {
    const categorias = {};
    productos.forEach((p) => {
      const k = p.categoria || "Sin categoría";
      categorias[k] ??= { categoria: k, cantidad: 0, stock: 0, valor: 0 };
      categorias[k].cantidad++;
      categorias[k].stock += Number(p.stock || 0);
      categorias[k].valor += Number(p.precio || 0) * Number(p.stock || 0);
    });
    return Object.values(categorias).sort((a, b) => b.valor - a.valor);
  }, [productos]);
  const exportar = () => {
    const filas = [
      [
        "ID",
        "SKU",
        "Producto",
        "Marca",
        "Categoría",
        "Precio CLP",
        "Stock",
        "Valor inventario",
      ],
      ...productos.map((p) => [
        p.id,
        p.codigo,
        p.nombre,
        p.marca,
        p.categoria,
        p.precio,
        p.stock,
        Number(p.precio || 0) * Number(p.stock || 0),
      ]),
    ];
    const csv = filas
      .map((f) =>
        f.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(","),
      )
      .join("\r\n");
    const url = URL.createObjectURL(
      new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8;" }),
    );
    const a = document.createElement("a");
    a.href = url;
    a.download = "reporte-productos.csv";
    a.click();
    URL.revokeObjectURL(url);
  };
  return (
    <section className="admin-page container-fluid py-2">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <Link
            to="/admin/productos"
            className="btn btn-sm btn-outline-light mb-3"
          >
            <i className="bi bi-arrow-left me-2" />
            Volver a productos
          </Link>
          <span className="admin-eyebrow d-block">ANÁLISIS DE CATÁLOGO</span>
          <h1 className="luxury-title display-5">Reportes de productos</h1>
          <p className="text-gold-light mb-0">
            Resumen del catálogo y valorización del inventario actual.
          </p>
        </div>
        <button
          className="btn btn-luxury"
          onClick={exportar}
          disabled={!productos.length}
        >
          <i className="bi bi-download me-2" />
          Exportar CSV
        </button>
      </div>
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
        <p role="status">Generando reporte…</p>
      ) : error ? null : (
        <>
          <div className="row g-3 mb-4">
            <div className="col-6 col-xl-3">
              <div className="admin-stat-card">
                <span>Referencias</span>
                <strong>{productos.length}</strong>
              </div>
            </div>
            <div className="col-6 col-xl-3">
              <div className="admin-stat-card">
                <span>Unidades en stock</span>
                <strong>
                  {productos.reduce((n, p) => n + Number(p.stock || 0), 0)}
                </strong>
              </div>
            </div>
            <div className="col-6 col-xl-3">
              <div className="admin-stat-card">
                <span>Valor del inventario</span>
                <strong>
                  {formatearPrecio(
                    productos.reduce(
                      (n, p) =>
                        n + Number(p.precio || 0) * Number(p.stock || 0),
                      0,
                    ),
                  )}
                </strong>
              </div>
            </div>
            <div className="col-6 col-xl-3">
              <div className="admin-stat-card">
                <span>Stock crítico</span>
                <strong>
                  {
                    productos.filter(
                      (p) =>
                        Number(p.stock || 0) <= Number(p.stockCritico ?? 2),
                    ).length
                  }
                </strong>
              </div>
            </div>
          </div>
          <div className="admin-panel">
            <h2 className="h4 luxury-title mb-3">Resumen por categoría</h2>
            {datos.length ? (
              <div className="table-responsive">
                <table className="table admin-table align-middle">
                  <thead>
                    <tr>
                      <th>Categoría</th>
                      <th className="text-end">Referencias</th>
                      <th className="text-end">Unidades</th>
                      <th className="text-end">Valor inventario</th>
                      <th>Participación</th>
                    </tr>
                  </thead>
                  <tbody>
                    {datos.map((d) => {
                      const total = productos.reduce(
                        (n, p) =>
                          n + Number(p.precio || 0) * Number(p.stock || 0),
                        0,
                      );
                      const pct = total ? (d.valor / total) * 100 : 0;
                      return (
                        <tr key={d.categoria}>
                          <td className="fw-semibold">{d.categoria}</td>
                          <td className="text-end">{d.cantidad}</td>
                          <td className="text-end">{d.stock}</td>
                          <td className="text-end">
                            {formatearPrecio(d.valor)}
                          </td>
                          <td style={{ minWidth: 150 }}>
                            <div className="d-flex align-items-center gap-2">
                              <div
                                className="progress flex-grow-1"
                                role="progressbar"
                                aria-label={`Participación ${d.categoria}`}
                                aria-valuenow={Math.round(pct)}
                                aria-valuemin="0"
                                aria-valuemax="100"
                              >
                                <div
                                  className="progress-bar bg-warning"
                                  style={{ width: `${pct}%` }}
                                />
                              </div>
                              <small>{pct.toFixed(1)}%</small>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <p>No hay datos para generar el reporte.</p>
            )}
            <p className="small text-gold-light mb-0">
              La valorización se calcula como precio actual × stock disponible;
              no representa ventas históricas.
            </p>
          </div>
        </>
      )}
    </section>
  );
}
