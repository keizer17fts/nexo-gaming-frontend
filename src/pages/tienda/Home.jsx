import { articulos } from "../../data/blog";
import { Link } from "react-router-dom";
import { useRecurso } from "../../hooks/useRecurso";
import { productosService } from "../../services/productosService";
import TarjetaProducto from "../../components/productos/TarjetaProducto";
export default function Home() {
  const { datos = [], cargando, error } = useRecurso(productosService);
  const destacados = [
    ...new Map(
      datos.filter((p) => p.stock > 0).map((p) => [p.modelo || p.id, p]),
    ).values(),
  ].slice(0, 8);
  return (
    <>
      <section className="nexo-hero">
        <div className="nexo-wrap">
          <h1>
            Tu juego.
            <br />
            Tu próximo nivel.
          </h1>
          <p>Encuentra el teclado, mouse y audio que van contigo.</p>
          <Link className="btn btn-luxury" to="/productos">
            Explorar productos
          </Link>
        </div>
      </section>
      <section className="nexo-wrap nexo-section">
        <div className="nexo-section-heading">
          <h2>Arma tu espacio</h2>
          <p>Elige por cómo juegas.</p>
        </div>
        <div className="nexo-categories">
          {[
            ["Teclados", "teclados", "keyboard"],
            ["Mouse", "mouse", "mouse"],
            ["Audio", "audio", "headphones"],
            ["Mousepads", "mousepads", "aspect-ratio"],
          ].map(([t, c, i]) => (
            <Link key={c} to={"/productos?categoria=" + c}>
              <i className={"bi bi-" + i} />
              <h3>{t}</h3>
            </Link>
          ))}
        </div>
      </section>
      <section className="nexo-wrap nexo-section">
        <div className="nexo-section-heading">
          <h2>Un lugar para empezar</h2>
          <Link to="/productos">Ver todo el catálogo</Link>
        </div>
        {cargando ? (
          <p role="status">Cargando productos…</p>
        ) : error ? (
          <p role="alert">
            No se pudo cargar el catálogo. Revisa que el backend esté iniciado.
          </p>
        ) : (
          <div className="nexo-grid">
            {destacados.map((p) => (
              <TarjetaProducto key={p.id} producto={p} />
            ))}
          </div>
        )}
      </section>
      <section className="nexo-wrap nexo-section">
        <div className="nexo-section-heading">
          <h2>Antes de elegir</h2>
          <Link to="/blog">Todas las guías</Link>
        </div>
        <div className="nexo-editorial-grid">
          {articulos.map((a) => (
            <article key={a.slug}>
              <img src={a.imagen} alt={a.categoria} />
              <div>
                <h3>{a.titulo}</h3>
                <p>{a.resumen}</p>
                <Link to={"/blog/" + a.slug}>Leer guía</Link>
              </div>
            </article>
          ))}
        </div>
      </section>
      <section className="nexo-callout">
        <div className="nexo-wrap">
          <h2>Un buen setup empieza por ti.</h2>
          <p>
            Compara colores, revisa las especificaciones y encuentra tu
            combinación.
          </p>
          <Link className="btn btn-luxury" to="/productos">
            Encontrar mi equipo
          </Link>
        </div>
      </section>
    </>
  );
}
