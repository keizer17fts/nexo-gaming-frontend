import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import ReportesProductos from "../../../pages/admin/ReportesProductos";
import { productosService } from "../../../services/productosService";

vi.mock("../../../services/productosService", () => ({
  productosService: {
    listar: vi.fn(),
  },
}));

describe("ReportesProductos", () => {
  beforeEach(() => {
    productosService.listar.mockResolvedValue([
      {
        id: "1",
        nombre: "A",
        categoria: "intensos",
        precio: 10000,
        stock: 2,
        stockCritico: 1,
      },
      {
        id: "2",
        nombre: "B",
        categoria: "intensos",
        precio: 5000,
        stock: 3,
        stockCritico: 1,
      },
    ]);
  });

  it("calcula y presenta el valor total del inventario", async () => {
    render(
      <MemoryRouter>
        <ReportesProductos />
      </MemoryRouter>,
    );

    expect(await screen.findByText("Valor del inventario")).toBeInTheDocument();

    expect(screen.getAllByText("$35.000")).toHaveLength(2);
  });
});
