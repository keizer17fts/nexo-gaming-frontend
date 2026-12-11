import { Link, useParams } from "react-router-dom";
import { articulos } from "../../data/blog";
export default function Blog() {
  const { slug } = useParams();
  const a = articulos.find((a) => a.slug === slug);
  if (slug && !a)
    return (
      <section className="nexo-wrap nexo-section">
        <h1>Artículo no encontrado</h1>
        <Link to="/blog">Volver al blog</Link>
      </section>
    );
  if (a)
    return (
      <article className="nexo-wrap nexo-section nexo-article">
        <Link to="/blog">Volver a las guías</Link>
        <h1>{a.titulo}</h1>
        <p className="lead">{a.resumen}</p>
        <img
          src={a.imagen}
          alt={a.categoria}
          onError={(e) => {
            e.currentTarget.src = "/brand/hero-nexo.png";
            e.currentTarget.onerror = null;
          }}
        />
        {a.secciones.map(([t, c]) => (
          <section key={t}>
            <h2>{t}</h2>
            <p>{c}</p>
          </section>
        ))}
        <Link to="/productos" className="btn btn-luxury">
          Explorar catálogo
        </Link>
      </article>
    );
  return (
    <section className="nexo-wrap nexo-section">
      <h1>Guías para tu setup</h1>
      <p>Decisiones simples para elegir mejor tu próximo periférico.</p>
      <div className="nexo-editorial-grid">
        {articulos.map((a) => (
          <article key={a.slug}>
            <img
              src={a.imagen}
              alt={a.categoria}
              onError={(e) => {
                e.currentTarget.src = "/brand/hero-nexo.png";
                e.currentTarget.onerror = null;
              }}
            />
            <div>
              <small>{a.categoria}</small>
              <h2>{a.titulo}</h2>
              <p>{a.resumen}</p>
              <Link to={"/blog/" + a.slug}>Leer guía</Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
