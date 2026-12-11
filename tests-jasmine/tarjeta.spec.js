import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { CarritoProvider } from "../src/context/CarritoContext";
import { AuthProvider } from "../src/context/AuthContext";
import { WishlistProvider } from "../src/context/WishlistContext";
import TarjetaProducto from "../src/components/productos/TarjetaProducto";
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
describe("Tarjeta de producto", () => {
  let nodo, root;
  const p = {
    id: "2",
    nombre: "G305 Negro",
    marca: "Logitech",
    color: "Negro",
    precio: 39990,
    stock: 2,
  };
  beforeEach(() => {
    localStorage.clear();
    nodo = document.createElement("div");
    document.body.appendChild(nodo);
    root = createRoot(nodo);
  });
  afterEach(() => {
    act(() => root.unmount());
    nodo.remove();
  });
  function montar(producto = p) {
    act(() =>
      root.render(
        <MemoryRouter>
          <AuthProvider>
            <CarritoProvider>
              <WishlistProvider>
                <TarjetaProducto producto={producto} />
              </WishlistProvider>
            </CarritoProvider>
          </AuthProvider>
        </MemoryRouter>,
      ),
    );
  }
  it("muestra el nombre recibido y enlaza su SKU", () => {
    montar();
    expect(nodo.querySelector("h3").textContent).toBe("G305 Negro");
    expect(nodo.querySelector("a").getAttribute("href")).toBe("/productos/2");
  });
  it("indica cuando no hay existencias", () => {
    montar({ ...p, stock: 0 });
    expect(nodo.textContent).toContain("Agotado");
  });
  it("agrega la variante al carrito desde su tarjeta", () => {
    montar();
    const b = nodo.querySelector(".nexo-card-action button");
    act(() => b.click());
    expect(nodo.querySelector('[role="status"]').textContent).toContain(
      "Agregado",
    );
    expect(JSON.parse(localStorage.getItem("nexo:carrito"))[0].productoId).toBe(
      "2",
    );
  });
  it("permite alternar favoritos", () => {
    montar();
    const b = nodo.querySelector("button");
    act(() => b.click());
    expect(b.getAttribute("aria-pressed")).toBe("true");
    act(() => b.click());
    expect(b.getAttribute("aria-pressed")).toBe("false");
  });
});
