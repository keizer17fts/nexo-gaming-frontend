export const variantesDe = (lista, p) =>
  p?.modelo
    ? lista.filter((v) => v.modelo === p.modelo && v.marca === p.marca)
    : p
      ? [p]
      : [];
export function filtrarCatalogo(
  lista,
  {
    buscar = "",
    categoria = "",
    color = "",
    marca = "",
    disponible = false,
    orden = "nombre",
  } = {},
) {
  let r = lista.filter(
    (p) =>
      (p.nombre + " " + p.marca + " " + (p.modelo || ""))
        .toLowerCase()
        .includes(buscar.toLowerCase()) &&
      (!categoria || p.categoria === categoria) &&
      (!color || p.color === color) &&
      (!marca || p.marca === marca) &&
      (!disponible || p.stock > 0),
  );
  return r.sort((a, b) =>
    orden === "menor"
      ? (a.precioFinal ?? a.precio) - (b.precioFinal ?? b.precio)
      : orden === "mayor"
        ? (b.precioFinal ?? b.precio) - (a.precioFinal ?? a.precio)
        : a.nombre.localeCompare(b.nombre),
  );
}
