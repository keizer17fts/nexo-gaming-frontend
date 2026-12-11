import { useRecurso } from "../../hooks/useRecurso";
import { productosService } from "../../services/productosService";
import TarjetaProducto from "../../components/productos/TarjetaProducto";
export default function Ofertas() {
  const { datos, cargando, error, recargar } = useRecurso(productosService);
  const ofertas = datos.filter((p) => p.descuentoOferta > 0);
  return (
    <section className="nexo-wrap nexo-section">
      <h1>Ofertas para tu próximo setup</h1>
      <p>
        El descuento se aplica automáticamente al agregar el producto al
        carrito.
      </p>
      {cargando ? (
        <p role="status">Cargando ofertas…</p>
      ) : error ? (
        <div role="alert">
          No se pudieron cargar las ofertas.{" "}
          <button onClick={recargar}>Reintentar</button>
        </div>
      ) : ofertas.length ? (
        <div className="nexo-grid">
          {ofertas.map((p) => (
            <TarjetaProducto key={p.id} producto={p} />
          ))}
        </div>
      ) : (
        <p>Por ahora no hay ofertas activas. Vuelve a revisar más adelante.</p>
      )}
    </section>
  );
}
