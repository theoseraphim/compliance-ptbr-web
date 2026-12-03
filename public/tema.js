/* global window, document */
// Aplica o tema salvo antes da primeira pintura (evita o "flash" claro no modo escuro).
(function () {
  try {
    var p = window.localStorage.getItem("thjk.tema") || "sistema";
    if (p === "escuro" || (p === "sistema" && window.matchMedia("(prefers-color-scheme: dark)").matches)) {
      document.documentElement.classList.add("dark");
    }
  } catch {
    // armazenamento bloqueado: segue o tema claro
  }
})();
