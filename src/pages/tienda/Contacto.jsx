import { useState } from "react";
import { mensajesService } from "../../services/mensajesService";
export default function Contacto() {
  const [form, setForm] = useState({
    nombre: "",
    correo: "",
    asunto: "",
    mensaje: "",
  });
  const [estado, setEstado] = useState("");
  const [cargando, setCargando] = useState(false);
  const cambiar = (e) => setForm({ ...form, [e.target.name]: e.target.value });
  async function enviar(e) {
    e.preventDefault();
    setEstado("");
    setCargando(true);
    try {
      await mensajesService.crear({
        ...form,
        fecha: new Date().toISOString(),
        estado: "Nuevo",
      });
      setEstado("enviado");
      setForm({ nombre: "", correo: "", asunto: "", mensaje: "" });
    } catch {
      setEstado("error");
    } finally {
      setCargando(false);
    }
  }
  return (
    <>
      <section className="container py-5">
        <div className="text-center mb-5">
          <span className="text-uppercase tracking-wider text-gold-light small">
            Estamos para ayudarte
          </span>
          <h1 className="display-4 mt-2">Contacto</h1>
          <p className="text-secondary">
            ¿Tienes dudas sobre un producto o tu pedido? Escríbenos.
          </p>
        </div>
        <div className="row g-5">
          <div className="col-lg-5">
            <h2 className="h3 mb-4">Hablemos de tu setup</h2>
            <p className="text-secondary">
              Nuestro equipo puede ayudarte a elegir periféricos y resolver dudas sobre tus pedidos.
            </p>
            <div className="border-top border-secondary border-opacity-25 py-3">
              <i className="bi bi-envelope text-gold-light me-2" />{" "}
              <a href="mailto:nexogamingcl@gmail.com">nexogamingcl@gmail.com</a>
            </div>
            <div className="border-top border-secondary border-opacity-25 py-3">
              <i className="bi bi-clock text-gold-light me-2" /> Lunes a
              viernes, 9:00–18:00
            </div>
            <div className="border-top border-secondary border-opacity-25 py-3">
              <i className="bi bi-geo-alt text-gold-light me-2" /> Santiago,
              Chile
            </div>
          </div>
          <div className="col-lg-7">
            <div className="card luxury-card contacto-formulario p-4 p-md-5">
              <form onSubmit={enviar}>
                <div className="row g-3">
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="contacto-nombre">
                      Nombre
                    </label>
                    <input
                      className="form-control form-luxury"
                      id="contacto-nombre"
                      name="nombre"
                      value={form.nombre}
                      onChange={cambiar}
                      required
                    />
                  </div>
                  <div className="col-md-6">
                    <label className="form-label" htmlFor="contacto-correo">
                      Correo
                    </label>
                    <input
                      className="form-control form-luxury"
                      id="contacto-correo"
                      name="correo"
                      type="email"
                      value={form.correo}
                      onChange={cambiar}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="contacto-asunto">
                      Asunto
                    </label>
                    <input
                      className="form-control form-luxury"
                      id="contacto-asunto"
                      name="asunto"
                      value={form.asunto}
                      onChange={cambiar}
                      required
                    />
                  </div>
                  <div className="col-12">
                    <label className="form-label" htmlFor="contacto-mensaje">
                      Mensaje
                    </label>
                    <textarea
                      className="form-control form-luxury"
                      id="contacto-mensaje"
                      name="mensaje"
                      rows="5"
                      value={form.mensaje}
                      onChange={cambiar}
                      required
                      minLength={10}
                    />
                  </div>
                </div>
                {estado === "enviado" && (
                  <div className="alert alert-success mt-3" role="status">
                    Mensaje enviado correctamente. Gracias por contactarnos.
                  </div>
                )}
                {estado === "error" && (
                  <div className="alert alert-danger mt-3" role="alert">
                    No se pudo enviar el mensaje. Inténtalo nuevamente.
                  </div>
                )}
                <button className="btn btn-luxury mt-4" disabled={cargando}>
                  {cargando ? "Enviando…" : "Enviar mensaje"}
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
