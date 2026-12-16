// =========================================================================
// TABLERO.JS — MÓDULO INDEPENDIENTE DEL TABLERO (SCRIPTORIUM)
// =========================================================================
(function () {
  const TABLERO_DEFAULT_CARATULA =
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhZxLXPIX4Zg6OoKwm-RJEntEfUaZxx5GiIYOMH12AmwXncOTItvoTPiQn7viZDJ_m5lX8WGcSx6s4IHV007qCG_xfJgRrcB8uBOUMV4bUJvOTCentKmP4xssptsKbyeQac88EAuMjKyIj1f7viA4BkVD7u1SmiQaST2QX0pdAuW7c_YaXsO8lbiYk07oE/s1600/150%20Salmos%20-%20Thumbs%20YT%20(1080%20x%20720%20px)%20(236%20x%20304%20px).png";
  const TABLERO_URL_HYERONIMUS =
    "https://hyeronimus.bibliaparacatolicos.com";
  const TABLERO_STORAGE_KEY = "scriptorium_alumno_sesion_v5";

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

  function obtenerEstadoSesion() {
    if (window.estado && typeof window.estado === "object") {
      return window.estado;
    }
    try {
      if (typeof estado !== "undefined" && estado && typeof estado === "object") {
        window.estado = estado;
        return estado;
      }
    } catch (e) {}

    try {
      const raw = localStorage.getItem(TABLERO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          return parsed;
        }
      }
    } catch (e) {}

    return null;
  }

  function obtenerCatalogoActual() {
    if (window.CATALOGO && typeof window.CATALOGO === "object") {
      return window.CATALOGO;
    }
    try {
      if (typeof CATALOGO !== "undefined" && CATALOGO && typeof CATALOGO === "object") {
        window.CATALOGO = CATALOGO;
        return CATALOGO;
      }
    } catch (e) {}
    return { cargando: false, programas: [], recursosMochila: [] };
  }

  function obtenerComprasNormalizadas() {
    const est = obtenerEstadoSesion();
    if (!est || !est.autenticado) return [];
    const lista = Array.isArray(est.cursosComprados) ? est.cursosComprados : [];
    return lista.map((x) => String(x || "").trim().toLowerCase()).filter(Boolean);
  }

  function tieneHyeronimusPro() {
    const compras = obtenerComprasNormalizadas();
    return compras.includes("todos") || compras.includes("hyeronimus_pro");
  }

  function obtenerListaHabilitada() {
    if (typeof obtenerProgramasHabilitados === "function") {
      return obtenerProgramasHabilitados();
    }
    const est = obtenerEstadoSesion();
    const cat = obtenerCatalogoActual();
    if (!est || !est.autenticado || !cat) {
      return [];
    }
    const comprados = obtenerComprasNormalizadas();
    if (comprados.includes("todos")) {
      return cat.programas || [];
    }
    const permitidos = new Set(comprados.filter((x) => x !== "hyeronimus_pro"));
    if (permitidos.size === 0) return [];
    return (cat.programas || []).filter((p) =>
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
    const est = obtenerEstadoSesion();
    const completadas = (est && est.clasesCompletadas) || {};
    const hechas = clases.filter((c) => Boolean(completadas[c.idClase])).length;
    return Math.round((hechas / clases.length) * 100);
  }

  function actualizarEncabezadoTablero() {
    const vista = document.getElementById("view-tablero");
    if (!vista) return;
    const h2 = vista.querySelector(".section-head h2");
    if (!h2) return;

    const est = obtenerEstadoSesion();
    if (est && est.autenticado && est.nombre) {
      h2.textContent = `Tablero de ${est.nombre}`;
    } else {
      h2.textContent = "Tablero";
    }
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

  function renderizarAvisoHerramientaPro() {
    return `
      <div class="empty-note">
        <div style="color:var(--gold-bright);font-weight:700;margin-bottom:6px;">
          Hyeronimus PRO habilitado en tu cuenta
        </div>
        <div style="margin-bottom:12px;">
          Tu cuenta tiene activa la herramienta <strong>Hyeronimus PRO</strong>. Aún no tienes entrenamientos ni rutas de estudio asignados en este Tablero.
        </div>
        <a
          class="btn btn-gold"
          href="${TABLERO_URL_HYERONIMUS}"
          target="_blank"
          rel="noopener noreferrer"
        >
          Ir a Hyeronimus PRO
        </a>
      </div>
    `;
  }

  function filtrarTableroModulo(filtro) {
    const est = obtenerEstadoSesion();
    if (!est) return;
    est.filtroTablero = filtro || "todos";
    if (typeof guardarEstado === "function") {
      guardarEstado();
    }
    renderTableroModulo();
  }

  function renderTableroModulo() {
    actualizarEncabezadoTablero();

    const grid = document.getElementById("tablero-cursos-grid");
    if (!grid) return;

    const est = obtenerEstadoSesion();
    const cat = obtenerCatalogoActual();
    const filtro = (est && est.filtroTablero) || "todos";

    document.querySelectorAll("#tablero-filtros .filter-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.filter === filtro);
    });

    // Regla estricta: nunca funciona sin sesión iniciada
    if (!est || !est.autenticado) {
      grid.innerHTML = `<div class="empty-note">El Tablero está disponible solo para alumnos con sesión iniciada. Ingresa con tu correo y PIN para acceder.</div>`;
      return;
    }

    if (cat && cat.cargando) {
      grid.innerHTML = `<div class="empty-note">Cargando programas...</div>`;
      return;
    }

    const compras = obtenerComprasNormalizadas();
    if (compras.length === 0) {
      grid.innerHTML = `<div class="empty-note">Tu cuenta no registra compras activas. El Tablero es exclusivo para quienes han adquirido algún entrenamiento, ruta o herramienta.</div>`;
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
      if (tieneHyeronimusPro() && filtro !== "ENTRENAMIENTO") {
        grid.innerHTML = renderizarAvisoHerramientaPro();
      } else if (filtro === "ENTRENAMIENTO") {
        grid.innerHTML = `<div class="empty-note">No tienes entrenamientos activos en tu cuenta.</div>`;
      } else if (filtro === "RUTA_BIBLICA") {
        grid.innerHTML = `<div class="empty-note">No tienes rutas bíblicas activas en tu cuenta.</div>`;
      } else {
        grid.innerHTML = `<div class="empty-note">Aún no tienes cursos o rutas habilitados en tu Tablero.</div>`;
      }
      return;
    }

    grid.innerHTML = programas.map(renderizarTarjetaPrograma).join("");
  }

  window.filtrarTablero = filtrarTableroModulo;
  window.renderTablero = renderTableroModulo;
})();
