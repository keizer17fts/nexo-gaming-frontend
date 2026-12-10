export function generarCsv(columnas, filas) {
  const celda = (v) => {
    let s = String(v ?? "");
    if (typeof v === "string" && /^\s*[=+@-]/.test(s)) s = "'" + s;
    return '"' + s.replaceAll('"', '""') + '"';
  };
  return (
    "\ufeff" +
    [columnas, ...filas].map((f) => f.map(celda).join(";")).join("\r\n")
  );
}
export function descargarCsv(nombre, columnas, filas) {
  const blob = new Blob([generarCsv(columnas, filas)], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export function exportarProductos(productos) {
  descargarCsv(
    "productos-nexo.csv",
    [
      "ID",
      "SKU",
      "Producto",
      "Marca",
      "Categoría",
      "Modelo",
      "Color",
      "Precio",
      "Stock",
      "Stock crítico",
      "Valor inventario",
    ],
    productos.map((p) => [
      p.id,
      p.codigo,
      p.nombre,
      p.marca,
      p.categoria,
      p.modelo,
      p.color,
      p.precio,
      p.stock,
      p.stockCritico,
      Number(p.stock) * Number(p.precio),
    ]),
  );
}
export function exportarOrdenes(ordenes) {
  descargarCsv(
    "ordenes-nexo.csv",
    ["ID", "Fecha", "Cliente", "Correo", "Estado", "Unidades", "Total"],
    ordenes.map((o) => [
      o.id,
      o.fecha,
      `${o.cliente?.nombre || ""} ${o.cliente?.apellidos || ""}`,
      o.cliente?.correo,
      o.estado,
      o.items?.reduce((n, i) => n + Number(i.cantidad), 0) || 0,
      o.total,
    ]),
  );
}
