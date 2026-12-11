import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import GraficosAnalitica from "../../components/admin/GraficosAnalitica";
import RangoFechas from "../../components/admin/RangoFechas";
import {
  AdminStatsSkeleton,
  AdminTableSkeleton,
} from "../../components/skeleton/LuxurySkeletons";
import { ordenesService } from "../../services/ordenesService";
import { productosService } from "../../services/productosService";
import { usuariosService } from "../../services/usuariosService";
import "../../styles/admin-analytics.css";
import { ventasConfirmadas } from "../../utils/analitica";
import { formatearPrecio } from "../../utils/formato";
import { filtrarPorFechas } from "../../utils/rangoFechas";

export default function ReportesAdmin() {
  const [ordenes, setOrdenes] = useState([]);
  const [productos, setProductos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [recarga, setRecarga] = useState(0);
  const [desde, setDesde] = useState("");
  const [hasta, setHasta] = useState("");

  useEffect(() => {
    setCargando(true);
    setError("");
    Promise.all([
      ordenesService.listar(),
      productosService.listar(),
      usuariosService.listar(),
    ])
      .then(([o, p, u]) => {
        setOrdenes(o);
        setProductos(p);
        setUsuarios(u);
      })
      .catch(() =>
        setError(
          "No se pudieron generar los reportes. Verifica que la API esté iniciada.",
        ),
      )
      .finally(() => setCargando(false));
  }, [recarga]);

  const ordenesPeriodo = useMemo(
    () => filtrarPorFechas(ordenes, desde, hasta),
    [ordenes, desde, hasta],
  );
  const pagadas = ventasConfirmadas(ordenesPeriodo);
  const ingresos = pagadas.reduce((s, o) => s + Number(o.total || 0), 0);
  const stockTotal = productos.reduce((s, p) => s + Number(p.stock || 0), 0);
  const criticos = productos.filter(
    (p) => Number(p.stock || 0) <= Number(p.stockCritico ?? 2),
  );
  const ventas = useMemo(() => {
    const resumen = {};
    pagadas.forEach((o) =>
      (o.items || []).forEach((i) => {
        const k = i.productoId || i.nombre;
        resumen[k] ??= {
          nombre: i.nombre || "Producto",
          cantidad: 0,
          ingresos: 0,
        };
        resumen[k].cantidad += Number(i.cantidad || 0);
        resumen[k].ingresos += Number(
          i.subtotal ?? Number(i.precio || 0) * Number(i.cantidad || 0),
        );
      }),
    );
    return Object.values(resumen).sort((a, b) => b.cantidad - a.cantidad);
  }, [pagadas]);

  const exportar = () => {
    const filas = [
      ["Indicador", "Valor"],
      ["Desde", desde || "Sin límite"],
      ["Hasta", hasta || "Sin límite"],
      ["Usuarios registrados", usuarios.length],
      ["Productos en catálogo", productos.length],
      ["Órdenes en período", ordenesPeriodo.length],
      ["Órdenes pagadas", pagadas.length],
      ["Ingresos de órdenes pagadas", ingresos],
      ["Unidades en inventario", stockTotal],
      ["Productos con stock crítico", criticos.length],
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
    a.download = "reporte-general-nexo.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="admin-page container-fluid py-2">
      <div className="d-flex justify-content-between align-items-end flex-wrap gap-3 mb-4">
        <div>
          <span className="admin-eyebrow d-block">RESUMEN DEL NEGOCIO</span>
          <h1 className="luxury-title display-5">Reportes generales</h1>
          <p className="text-gold-light mb-0">
            Ventas del período seleccionado; clientes e inventario actuales.
          </p>
        </div>
        <button
          className="btn btn-luxury"
          onClick={exportar}
          disabled={cargando || !!error}
        >
          <i className="bi bi-download me-2" />
          Exportar resumen CSV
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
        <>
          <AdminStatsSkeleton cantidad={4} />
          <div className="row g-4">
            <div className="col-xl-7">
              <AdminTableSkeleton filas={6} columnas={3} showFilters={false} />
            </div>
            <div className="col-xl-5">
              <AdminTableSkeleton filas={4} columnas={2} showFilters={false} />
            </div>
          </div>
        </>
      ) : error ? null : (
        <>
          <RangoFechas
            desde={desde}
            hasta={hasta}
            onDesde={setDesde}
            onHasta={setHasta}
          />

          <div className="row g-3 mb-4">
            {[
              {
                label: "Ingresos pagados",
                value: formatearPrecio(ingresos),
                icon: "bi-currency-dollar",
              },
              {
                label: "Órdenes registradas",
                value: ordenesPeriodo.length,
                icon: "bi-receipt",
              },
              {
                label: "Usuarios registrados",
                value: usuarios.length,
                icon: "bi-people",
              },
              {
                label: "Productos en catálogo",
                value: productos.length,
                icon: "bi-controller",
              },
            ].map((x) => (
              <div className="col-6 col-xl-3" key={x.label}>
                <div className="admin-stat-card">
                  <span>
                    <i className={`bi ${x.icon} me-2`} />
                    {x.label}
                  </span>
                  <strong>{x.value}</strong>
                </div>
              </div>
            ))}
          </div>

          <GraficosAnalitica ordenes={ordenesPeriodo} productos={productos} />

          <div className="row g-4 mt-1">
            <div className="col-xl-7">
              <div className="admin-panel h-100">
                <div className="d-flex justify-content-between align-items-center mb-3">
                  <h2 className="h4 luxury-title mb-0">
                    Productos más vendidos
                  </h2>
                  <span className="small text-gold-light">Órdenes pagadas</span>
                </div>
                {ventas.length === 0 ? (
                  <p>No hay ventas pagadas para mostrar.</p>
                ) : (
                  <div className="table-responsive">
                    <table className="table admin-table align-middle">
                      <thead>
                        <tr>
                          <th>Producto</th>
                          <th className="text-end">Unidades</th>
                          <th className="text-end">Ingresos</th>
                        </tr>
                      </thead>
                      <tbody>
                        {ventas.slice(0, 8).map((v) => (
                          <tr key={v.nombre}>
                            <td>{v.nombre}</td>
                            <td className="text-end">{v.cantidad}</td>
                            <td className="text-end">
                              {formatearPrecio(v.ingresos)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
            <div className="col-xl-5">
              <div className="admin-panel h-100">
                <h2 className="h4 luxury-title mb-3">Estado del inventario</h2>
                <div className="d-flex justify-content-between py-2 border-bottom border-secondary">
                  <span>Unidades disponibles</span>
                  <strong>{stockTotal}</strong>
                </div>
                <div className="d-flex justify-content-between py-2 border-bottom border-secondary">
                  <span>Productos con stock crítico</span>
                  <strong>{criticos.length}</strong>
                </div>
                <div className="d-flex justify-content-between py-2">
                  <span>Órdenes pagadas</span>
                  <strong>{pagadas.length}</strong>
                </div>
                <Link
                  to="/admin/productos/criticos"
                  className="btn btn-outline-light btn-sm mt-3"
                >
                  Revisar stock crítico
                </Link>
                <Link
                  to="/admin/productos/reportes"
                  className="btn btn-outline-light btn-sm mt-3 ms-2"
                >
                  Reporte de productos
                </Link>
              </div>
            </div>
          </div>

          <p className="small text-gold-light mt-3 mb-0">
            Los ingresos incluyen órdenes pagadas y las que avanzaron a
            preparación, envío o entrega. Los datos provienen de la API
            configurada.
          </p>
        </>
      )}
    </section>
  );
}
