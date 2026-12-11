import { agregarItem, subtotalItems } from "../src/utils/carrito";
import { filtrarCatalogo } from "../src/utils/catalogoGamer";
describe("Precio vigente de ofertas", () => {
  const p = {
    id: "1",
    nombre: "Mouse",
    marca: "Logitech",
    precio: 10000,
    precioFinal: 8500,
    stock: 4,
  };
  it("usa el precio vigente en el carrito y su subtotal", () => {
    const r = agregarItem([], p, 2);
    expect(r.items[0].precio).toBe(8500);
    expect(subtotalItems(r.items)).toBe(17000);
  });
  it("mantiene el precio base cuando no hay campo de oferta", () => {
    const r = agregarItem([], { ...p, precioFinal: undefined });
    expect(r.items[0].precio).toBe(10000);
  });
  it("ordena por precio vigente, no por precio base", () => {
    const r = filtrarCatalogo(
      [p, { ...p, id: "2", precio: 9000, precioFinal: 9000 }],
      { orden: "menor" },
    );
    expect(r.map((p) => p.id)).toEqual(["1", "2"]);
  });
  it("conserva gratis un producto cuyo precio final es cero", () => {
    expect(agregarItem([], { ...p, precioFinal: 0 }).items[0].precio).toBe(0);
  });
});
