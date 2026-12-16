// =========================================================================
// TABLERO.JS — MÓDULO INDEPENDIENTE DEL TABLERO (SCRIPTORIUM)
// =========================================================================
(function () {
  const TABLERO_DEFAULT_CARATULA =
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhZxLXPIX4Zg6OoKwm-RJEntEfUaZxx5GiIYOMH12AmwXncOTItvoTPiQn7viZDJ_m5lX8WGcSx6s4IHV007qCG_xfJgRrcB8uBOUMV4bUJvOTCentKmP4xssptsKbyeQac88EAuMjKyIj1f7viA4BkVD7u1SmiQaST2QX0pdAuW7c_YaXsO8lbiYk07oE/s1600/150%20Salmos%20-%20Thumbs%20YT%20(1080%20x%20720%20px)%20(236%20x%20304%20px).png";

  function escaparHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function escaparAttr(str) {
    return String(str || "")
      .replace(/'/g, "&#39;")
      .replace(/"/g, "&quot;");
  }

  function obtenerListaHabilitada() {
    if (typeof obtenerProgramasHabilitados === "function") {
      return obtenerProgramasHabilitados();
    }
    if (!window.estado || !window.estado.autenticado || !window.CATALOGO) {
      return [];
    }
    const comprados = (window.estado.cursosComprados || []).map((x) =>
      String(x).toLowerCase()
    );
    if (comprados.includes("todos")) {
      return window.CATALOGO.programas || [];
    }
    const permitidos = new Set(comprados.filter((x) => x !== "hyeronimus_pro"));
    if (permitidos.size === 0) return [];
    return (window.CATALOGO.programas || []).filter((p) =>
      permitidos.has(String(p.codigoRuta || "").toLowerCase())
    );
  }

  function obtenerPorcentaje(programa) {
    if (typeof calcularPorcentajePrograma === "function") {
      return calcularPorcentajePrograma(programa);
    }
    const clases = [];
    (programa.modulos || []).forEach((m) => {
      (m.temas || []).forEach((t) => {
        (t.clases || []).forEach((c) => clases.push(c));
      });
    });
    if (clases.length === 0) return 0;
    const completadas = (window.estado && window.estado.clasesCompletadas) || {};
    const hechas = clases.filter((c) => Boolean(completadas[c.idClase])).length;
    return Math.round((hechas / clases.length) * 100);
  }

  function renderizarTarjetaPrograma(prog) {
    const pct = obtenerPorcentaje(prog);
    const caratula = prog.urlCaratula || TABLERO_DEFAULT_CARATULA;

    return `
      <article class="course-card">
        <div class="caratula-box">
          <img src="${escaparAttr(caratula)}" alt="${escaparHtml(prog.tituloOficial || prog.codigoRuta)}" />
        </div>
        <div class="course-card-body">
          <div class="course-type">${escaparHtml(prog.tipoRuta || "PROGRAMA")}</div>
          <h3 class="course-card-title">${escaparHtml(prog.tituloOficial || prog.codigoRuta)}</h3>
          <p class="course-card-sub">${escaparHtml(prog.subtituloDescripcion || "")}</p>
          <div class="progress-row">
            <span>Avance</span>
            <strong>${pct}%</strong>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;"></div>
          </div>
          <button
            type="button"
            class="btn btn-gold"
            onclick="navegarA('curso-home', { codigoRuta: '${escaparAttr(prog.codigoRuta)}' })"
          >
            Abrir curso
          </button>
        </div>
      </article>
    `;
  }

  function filtrarTableroModulo(filtro) {
    if (!window.estado) return;
    window.estado.filtroTablero = filtro || "todos";
    if (typeof guardarEstado === "function") {
      guardarEstado();
    }
    renderTableroModulo();
  }

  function renderTableroModulo() {
    const grid = document.getElementById("tablero-cursos-grid");
    if (!grid) return;

    const filtro = (window.estado && window.estado.filtroTablero) || "todos";
    document.querySelectorAll("#tablero-filtros .filter-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filtro);
    });

    if (!window.estado || !window.estado.autenticado) {
      grid.innerHTML = `<div class="empty-note">Inicia sesión con tu correo y PIN para ver tus cursos y rutas habilitados.</div>`;
      return;
    }

    if (window.CATALOGO && window.CATALOGO.cargando) {
      grid.innerHTML = `<div class="empty-note">Cargando programas...</div>`;
      return;
    }

    const programas = obtenerListaHabilitada().filter((prog) => {
      if (filtro === "todos") return true;
      if (filtro === "ENTRENAMIENTO") {
        return String(prog.tipoRuta || "").toUpperCase() === "ENTRENAMIENTO";
      }
      return String(prog.tipoRuta || "").toUpperCase() !== "ENTRENAMIENTO";
    });

    if (programas.length === 0) {
      grid.innerHTML = `<div class="empty-note">Aún no tienes cursos o rutas habilitados en tu Tablero.</div>`;
      return;
    }

    grid.innerHTML = programas.map(renderizarTarjetaPrograma).join("");
  }

  // Exponer funciones públicas para el resto de la aplicación
  window.filtrarTablero = filtrarTableroModulo;
  window.renderTablero = renderTableroModulo;
})();
