import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ProductosCriticos from "../../../pages/admin/ProductosCriticos";
import { productosService } from "../../../services/productosService";
vi.mock("../../../services/productosService", () => ({
  productosService: { listar: vi.fn() },
}));
describe("ProductosCriticos", () => {
  beforeEach(() =>
    productosService.listar.mockResolvedValue([
      {
        id: "1",
        nombre: "9pm",
        marca: "Afnan",
        precio: 25000,
        stock: 1,
        stockCritico: 2,
      },
      { id: "2", nombre: "Turathi", stock: 8, stockCritico: 2 },
    ]),
  );
  it("muestra solo productos que están en el umbral crítico", async () => {
    render(
      <MemoryRouter>
        <ProductosCriticos />
      </MemoryRouter>,
    );
    expect(await screen.findByText("9pm")).toBeInTheDocument();
    expect(screen.queryByText("Turathi")).not.toBeInTheDocument();
  });
});
