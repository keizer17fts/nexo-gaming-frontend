export default function PreguntasFrecuentesPage() {
  return (
    <section className="nexo-wrap nexo-section">
      <h1>Preguntas frecuentes</h1>
      {[
        [
          "¿Se realizan cobros reales?",
          "No. Este proyecto simula una compra para fines académicos.",
        ],
        [
          "¿Cada color tiene stock propio?",
          "Sí. Selecciona el color en el detalle para consultar su precio, imágenes y disponibilidad.",
        ],
        [
          "¿Necesito contraseña para entrar con Google?",
          "No. Google verifica tu identidad. Usa el mismo botón para volver a ingresar.",
        ],
        [
          "¿Puedo registrar el mismo correo otra vez?",
          "No. Cada correo pertenece a una sola cuenta.",
        ],
        [
          "¿Dónde veo mis compras?",
          "En Mi cuenta puedes consultar el historial de tus pedidos.",
        ],
      ].map(([q, a]) => (
        <details className="p-3 border-bottom" key={q}>
          <summary>{q}</summary>
          <p className="mt-3">{a}</p>
        </details>
      ))}
    </section>
  );
}
