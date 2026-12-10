import { filtrarCatalogo, variantesDe } from "../src/utils/catalogoGamer";
import { agregarItem } from "../src/utils/carrito";
import { generarCsv } from "../src/utils/csv";
const blanco = {
  id: "1",
  modelo: "G305",
  nombre: "G305 Blanco",
  marca: "Logitech",
  color: "Blanco",
  categoria: "mouse",
  precio: 40000,
  stock: 3,
};
const negro = {
  ...blanco,
  id: "2",
  nombre: "G305 Negro",
  color: "Negro",
  precio: 42000,
  stock: 2,
};
const agotado = {
  ...blanco,
  id: "3",
  modelo: "G733",
  nombre: "G733",
  categoria: "audio",
  stock: 0,
};
const lista = [blanco, negro, agotado];
describe("Catálogo y variantes", () => {
  it("busca sin distinguir mayúsculas", () =>
    expect(filtrarCatalogo(lista, { buscar: "blANco" })).toEqual([blanco]));
  it("combina categoría y color", () =>
    expect(
      filtrarCatalogo(lista, { categoria: "mouse", color: "Negro" }),
    ).toEqual([negro]));
  it("excluye agotados al solicitar disponibles", () =>
    expect(filtrarCatalogo(lista, { disponible: true }).length).toBe(2));
  it("ordena sin modificar el catálogo original", () => {
    expect(filtrarCatalogo(lista, { orden: "mayor" })[0]).toEqual(negro);
    expect(lista[0]).toEqual(blanco);
  });
  it("agrupa por modelo y marca", () =>
    expect(
      variantesDe([...lista, { ...negro, marca: "Otra" }], blanco),
    ).toEqual([blanco, negro]));
});
describe("Carrito por SKU", () => {
  it("conserva los colores como líneas independientes", () => {
    const a = agregarItem([], blanco);
    const b = agregarItem(a.items, negro);
    expect(b.items.map((i) => i.productoId)).toEqual(["1", "2"]);
  });
  it("rechaza productos agotados", () =>
    expect(agregarItem([], agotado).resultado.ok).toBeFalse());
  it("no permite superar el stock acumulando unidades", () => {
    const a = agregarItem([], negro, 2);
    expect(agregarItem(a.items, negro).resultado.ok).toBeFalse();
  });
});
describe("CSV para Excel", () => {
  it("preserva tildes y separa campos con punto y coma", () =>
    expect(generarCsv(["Color", "Precio"], [["Azul", 40000]])).toBe(
      '\ufeff"Color";"Precio"\r\n"Azul";"40000"',
    ));
  it("neutraliza fórmulas y escapa comillas", () => {
    const csv = generarCsv(["Nombre"], [["=1+1"], ['Mouse "azul"']]);
    expect(csv).toContain('"\'=1+1"');
    expect(csv).toContain('"Mouse ""azul"""');
  });
});
