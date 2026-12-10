// Vista previa local. El enlace opcional deja la elección del chat a quien prueba la demo.
(() => {
  const dialogo = document.getElementById("vistaMensaje");
  const contenido = document.getElementById("textoMensaje");
  const compartir = document.getElementById("compartirMensaje");
  document.getElementById("cerrarMensaje").addEventListener("click", () => dialogo.close());

  window.mostrarMensajeDemo = mensaje => {
    contenido.textContent = mensaje;
    const enlace = new URL("https://wa.me/");
    enlace.searchParams.set("text", mensaje);
    compartir.href = enlace.href;
    if (!dialogo.open) dialogo.showModal();
  };
})();
