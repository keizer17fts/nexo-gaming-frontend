import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import EditarProducto from "../../../pages/admin/EditarProducto";
import { productosService } from "../../../services/productosService";
import { categoriasService } from "../../../services/categoriasService";
vi.mock("../../../services/productosService", () => ({
  productosService: { obtener: vi.fn(), actualizar: vi.fn(), crear: vi.fn() },
}));
vi.mock("../../../services/categoriasService", () => ({
  categoriasService: { listar: vi.fn() },
}));
describe("EditarProducto", () => {
  beforeEach(() => {
    categoriasService.listar.mockResolvedValue([]);
    productosService.obtener.mockResolvedValue({
      id: "4",
      codigo: "SKU4",
      nombre: "Oud",
      marca: "Afnan",
      ml: 90,
      precio: 10000,
      stock: 4,
      categoria: "intensos",
    });
  });
  it("precarga los datos del producto a editar", async () => {
    render(
      <MemoryRouter initialEntries={["/admin/productos/4/editar"]}>
        <Routes>
          <Route
            path="/admin/productos/:id/editar"
            element={<EditarProducto />}
          />
        </Routes>
      </MemoryRouter>,
    );
    expect(await screen.findByLabelText("Nombre *")).toHaveValue("Oud");
    expect(screen.getByLabelText("Precio (CLP) *")).toHaveValue(10000);
  });
});
