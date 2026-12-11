import { afterEach, describe, expect, it } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import AppProviders from "../context/AppProviders";
import Navbar from "../components/layout/Navbar";
import ListaWishlist from "../components/wishlist/ListaWishlist";

function montar(elemento) {
  return render(<MemoryRouter><AppProviders>{elemento}</AppProviders></MemoryRouter>);
}
afterEach(() => { cleanup(); localStorage.clear(); });

describe("Cuenta y favoritos Nexo", () => {
  it.each([["Cliente", "/mi-cuenta"], ["Administrador", "/admin"], ["Vendedor", "/admin"]])(
    "abre el menú de %s y permite cerrar sesión", (tipo, destino) => {
      localStorage.setItem("nexo:usuarioActual", JSON.stringify({ id: "prueba", nombre: "Usuario", tipo }));
      montar(<Navbar />);
      const cuenta = screen.getByRole("button", { name: "Mi cuenta" });
      fireEvent.click(cuenta);
      expect(screen.getByRole("link", { name: "Ingresar a panel" })).toHaveAttribute("href", destino);
      fireEvent.keyDown(cuenta, { key: "Escape" });
      expect(screen.queryByRole("button", { name: "Cerrar sesión" })).toBeNull();
      fireEvent.click(cuenta);
      fireEvent.click(screen.getByRole("button", { name: "Cerrar sesión" }));
      expect(localStorage.getItem("nexo:usuarioActual")).toBeNull();
      expect(screen.getByRole("link", { name: "Mi cuenta" })).toHaveAttribute("href", "/login");
    }
  );
  it("usa una cuadrícula incluso si hay un solo favorito", () => {
    localStorage.setItem("nexo:wishlist:invitado", JSON.stringify(["a"]));
    const { container } = montar(<ListaWishlist productos={[{ id: "a", nombre: "Teclado", stock: 1, precio: 1000 }]} />);
    expect(container.querySelectorAll(".nexo-wishlist-grid > .nexo-card")).toHaveLength(1);
    fireEvent.click(screen.getByRole("button", { name: "Agregar a favoritos" }));
    expect(container.querySelector(".nexo-card")).toBeNull();
  });
});
