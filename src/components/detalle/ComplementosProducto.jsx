import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { resenasService } from "../../services/resenasService";
import { alertasStockService } from "../../services/alertasStockService";
import { leerStorage, guardarStorage } from "../../utils/storage";
import ResenasProducto from "./ResenasProducto";
import TarjetaProducto from "../productos/TarjetaProducto";
export default function ComplementosProducto({ producto, productos }) {
  const { usuario } = useAuth();
  const [resenas, setResenas] = useState([]),
    [error, setError] = useState("");
  const [version, setVersion] = useState(0),
    [recientes, setRecientes] = useState([]);
  useEffect(() => {
    let vigente = true;
    setResenas([]);
    setError("");
    resenasService
      .listar("?productoId=" + producto.id)
      .then((r) => {
        if (vigente) setResenas(r);
      })
      .catch(() => {
        if (vigente) setError("No se pudieron cargar las reseñas.");
      });
    return () => {
      vigente = false;
    };
  }, [producto.id, version]);
  useEffect(() => {
    const vistos = leerStorage("vistos", []);
    const lista = Array.isArray(vistos) ? vistos : [];
    setRecientes(lista.filter((id) => String(id) !== String(producto.id)));
    guardarStorage(
      "vistos",
      [
        producto.id,
        ...lista.filter((id) => String(id) !== String(producto.id)),
      ].slice(0, 8),
    );
  }, [producto.id]);
  const relacionados = productos
    .filter(
      (p) => p.categoria === producto.categoria && p.modelo !== producto.modelo,
    )
    .slice(0, 4);
  const vistos = recientes
    .map((id) => productos.find((p) => String(p.id) === String(id)))
    .filter(Boolean)
    .slice(0, 4);
  return (
    <>
      <section className="nexo-specs">
        <ResenasProducto
          key={producto.id}
          productoId={producto.id}
          usuario={usuario}
          resenas={resenas}
          error={error}
          onNuevaResena={() => setVersion((v) => v + 1)}
        />
      </section>
      {[
        ["También para tu setup", relacionados],
        ["Vistos recientemente", vistos],
      ].map(
        ([titulo, lista]) =>
          lista.length > 0 && (
            <section className="nexo-section" key={titulo}>
              <h2>{titulo}</h2>
              <div className="nexo-grid">
                {lista.map((p) => (
                  <TarjetaProducto key={p.id} producto={p} />
                ))}
              </div>
            </section>
          ),
      )}
    </>
  );
}
export function AvisoReposicion({ productoId }) {
  const [correo, setCorreo] = useState(""),
    [mensaje, setMensaje] = useState(""),
    [enviando, setEnviando] = useState(false);
  async function enviar(e) {
    e.preventDefault();
    setEnviando(true);
    setMensaje("");
    try {
      await alertasStockService.solicitar(productoId, correo.trim());
      setMensaje(
        "Solicitud registrada. Te avisaremos cuando vuelva el stock si el servicio de correo está habilitado.",
      );
    } catch (e) {
      setMensaje(
        e.cuerpo?.mensaje ||
          "No se pudo registrar el aviso. Inténtalo de nuevo.",
      );
    } finally {
      setEnviando(false);
    }
  }
  return (
    <form onSubmit={enviar} className="nexo-restock">
      <h3 className="h5">Avísame cuando vuelva</h3>
      <label htmlFor="correo-stock">Correo electrónico</label>
      <div className="d-flex flex-wrap gap-2">
        <input
          id="correo-stock"
          type="email"
          required
          maxLength={100}
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
        <button className="btn btn-luxury" disabled={enviando}>
          Solicitar aviso
        </button>
      </div>
      <p role="status">{mensaje}</p>
    </form>
  );
}
