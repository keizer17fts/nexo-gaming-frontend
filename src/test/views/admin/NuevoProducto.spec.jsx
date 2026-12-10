import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, useNavigate } from "react-router-dom";
import NuevoProducto from "../../../pages/admin/NuevoProducto";
import { productosService } from "../../../services/productosService";
import { categoriasService } from "../../../services/categoriasService";
vi.mock("../../../services/productosService", () => ({
  productosService: { crear: vi.fn(), obtener: vi.fn(), actualizar: vi.fn() },
}));
vi.mock("../../../services/categoriasService", () => ({
  categoriasService: { listar: vi.fn() },
}));
describe("NuevoProducto", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    categoriasService.listar.mockResolvedValue([
      { id: "1", nombre: "moderados" },
    ]);
    productosService.crear.mockResolvedValue({ id: "8" });
  });
  it("muestra validación nativa si faltan los campos obligatorios", async () => {
    render(
      <MemoryRouter>
        <NuevoProducto />
      </MemoryRouter>,
    );
    await screen.findByLabelText("Nombre *");
    expect(screen.getByLabelText("Nombre *")).toBeRequired();
    expect(screen.getByLabelText("Precio (CLP) *")).toBeRequired();
  });
});
