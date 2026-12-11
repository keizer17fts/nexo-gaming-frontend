import { Link } from "react-router-dom";
import { useRecurso } from "../../hooks/useRecurso";
import { categoriasService } from "../../services/categoriasService";
import { productosService } from "../../services/productosService";
export default function Categorias() {
  const c = useRecurso(categoriasService),
    p = useRecurso(productosService);
  return (
    <section className="nexo-wrap nexo-section">
      <h1>Encuentra tu categoría</h1>
      <p>Explora el catálogo por el equipo que necesitas.</p>
      {c.cargando ? (
        <p role="status">Cargando categorías…</p>
      ) : c.error ? (
        <p role="alert">No se pudieron cargar las categorías.</p>
      ) : (
        <div className="nexo-editorial-grid">
          {c.datos.map((cat) => {
            const lista = p.datos.filter((p) => p.categoria === cat.id);
            return (
              <article key={cat.id}>
                <img
                  src={
                    cat.imagen || lista[0]?.imagen || "/brand/sin-imagen.svg"
                  }
                  alt={cat.nombre}
                />
                <div>
                  <h2>{cat.nombre}</h2>
                  <p>{cat.descripcion}</p>
                  <p>{lista.length} variantes en catálogo</p>
                  <Link
                    className="btn btn-luxury"
                    to={"/productos?categoria=" + encodeURIComponent(cat.id)}
                  >
                    Explorar {cat.nombre.toLowerCase()}
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
