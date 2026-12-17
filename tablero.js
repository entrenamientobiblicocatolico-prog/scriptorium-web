// =========================================================================
// TABLERO.JS — MÓDULO INDEPENDIENTE DEL TABLERO (SCRIPTORIUM)
// =========================================================================
(function () {
  const TABLERO_DEFAULT_CARATULA =
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhZxLXPIX4Zg6OoKwm-RJEntEfUaZxx5GiIYOMH12AmwXncOTItvoTPiQn7viZDJ_m5lX8WGcSx6s4IHV007qCG_xfJgRrcB8uBOUMV4bUJvOTCentKmP4xssptsKbyeQac88EAuMjKyIj1f7viA4BkVD7u1SmiQaST2QX0pdAuW7c_YaXsO8lbiYk07oE/s1600/150%20Salmos%20-%20Thumbs%20YT%20(1080%20x%20720%20px)%20(236%20x%20304%20px).png";
  const TABLERO_BANNER_URL =
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEgx55x0v_Y7QRRP8aWuwrNhOlzuIEEDrW-Tl17jVYAHUb4FKnFzLTJ_bEj2Rou9D__7JrWmA8IJC68Dt42yav8uSn50i0CSv55mD4qcqJdyVxvBjJ5SMYXM5-1TYstajueRo7blkeWnkFs7w-CAIDk8tF6ic-vkom5P_ztsi1k09uK8BI3WuQRON3rULV0/s1600/banner-TABLERO%20(1380%20x%20200%20px).png";
  const TABLERO_CTA_HYERONIMUS_IMG =
    "https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEiqBt5UCF9UZ9lhwi3t0aTHnR2PF2A133Ue7XCEffijxq4VqakPlXfSIL2CBBqaTqnDQzp99f5k1Bd1MMXe5RX7alp0Y5HnNyNIH9xvNPTBOL7bY3eEFCYJbMdCKigvmsNcPzh7WRRfsR8Rs2ijFcqAqE3cs7ysnMFUHSC8hNjKKgVF3AnoH769ttt3jLs/s1600/botonCTA-HYERONIMUS-PRO%20(500%20x%20150%20px)%20(2).png";
  const TABLERO_URL_HYERONIMUS =
    "https://hyeronimus.bibliaparacatolicos.com";
  const TABLERO_STORAGE_KEY = "scriptorium_alumno_sesion_v5";

  // Orden oficial según Config_Rutas_Mochila columna B
  const TIPOS_OFICIALES = [
    { id: "ENTRENAMIENTO", etiqueta: "Entrenamiento", clave: "entrenamiento" },
    { id: "CAMPAMENTO", etiqueta: "Campamento", clave: "campamento" },
    { id: "RUTA_BIBLICA", etiqueta: "Ruta Biblica", clave: "ruta biblica" },
    { id: "HERRAMIENTA", etiqueta: "Herramienta", clave: "herramienta" },
    { id: "EVENTO", etiqueta: "Evento", clave: "evento" }
  ];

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

  function normalizarClaveTipo(tipo) {
    const limpio = String(tipo || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/_/g, " ")
      .replace(/\s+/g, " ");

    if (limpio === "entrenamientos") return "entrenamiento";
    if (limpio === "campamentos") return "campamento";
    if (limpio === "rutas biblicas" || limpio === "ruta biblica") return "ruta biblica";
    if (limpio === "herramientas") return "herramienta";
    if (limpio === "eventos") return "evento";
    return limpio;
  }

  function obtenerPrioridadTipo(tipo) {
    const clave = normalizarClaveTipo(tipo);
    const idx = TIPOS_OFICIALES.findIndex((t) => t.clave === clave);
    return idx === -1 ? 999 : idx;
  }

  function inyectarEstilosTablero() {
    if (document.getElementById("tablero-modulo-estilos")) return;
    const style = document.createElement("style");
    style.id = "tablero-modulo-estilos";
    style.textContent = `
      #view-tablero .section-head {
        display: none;
      }

      .tablero-hero-box {
        background: linear-gradient(180deg, #12241b 0%, #0b1610 100%);
        border: 1px solid rgba(150, 112, 41, 0.38);
        border-radius: 10px;
        overflow: hidden;
        margin-bottom: 16px;
        box-shadow: 0 12px 28px rgba(0, 0, 0, 0.35);
      }

      .tablero-banner-wrap {
        width: 100%;
        aspect-ratio: 1380 / 200;
        max-height: 200px;
        overflow: hidden;
        border-bottom: 1px solid rgba(150, 112, 41, 0.28);
        background: #07100b;
      }

      .tablero-banner-wrap img {
        width: 100%;
        height: 100%;
        object-fit: cover;
        display: block;
      }

      .tablero-hero-bar {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 24px;
        padding: 16px 22px;
      }

      .tablero-hero-copy {
        min-width: 0;
        flex: 1 1 auto;
      }

      .tablero-hero-title {
        margin: 0 0 4px;
        font-size: 22px;
        line-height: 1.25;
        font-weight: 700;
        color: var(--text-main, #f4f1ea);
      }

      .tablero-hero-sub {
        margin: 0;
        font-size: 13.5px;
        line-height: 1.45;
        color: var(--text-muted, #b8c2bb);
      }

      .tablero-cta-hyeronimus {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        margin-left: auto;
        border-radius: 7px;
        overflow: hidden;
        border: 1px solid rgba(207, 164, 73, 0.45);
        background: #08120c;
        transition: transform 0.18s ease, border-color 0.18s ease, box-shadow 0.18s ease;
        flex-shrink: 0;
      }

      .tablero-cta-hyeronimus:hover {
        transform: translateY(-1px);
        border-color: rgba(207, 164, 73, 0.9);
        box-shadow: 0 6px 18px rgba(0, 0, 0, 0.45);
        text-decoration: none;
      }

      .tablero-cta-hyeronimus img {
        height: 56px;
        width: auto;
        aspect-ratio: 500 / 150;
        object-fit: cover;
        display: block;
      }

      .tablero-toolbar-row {
        display: flex;
        align-items: center;
        justify-content: space-between;
        flex-wrap: wrap;
        gap: 12px;
        margin-bottom: 16px;
      }

      .tablero-filtros-barra {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
        align-items: center;
      }

      .tablero-btn-actualizar {
        padding: 5px 12px;
        font-size: 12px;
        line-height: 1.2;
        margin-left: auto;
        flex-shrink: 0;
      }

      @media (max-width: 900px) {
        .tablero-hero-bar {
          flex-direction: column;
          align-items: flex-start;
          gap: 14px;
          padding: 16px;
        }

        .tablero-cta-hyeronimus {
          margin-left: 0;
        }

        .tablero-cta-hyeronimus img {
          height: 48px;
        }
      }
    `;
    document.head.appendChild(style);
  }

  function obtenerEstadoSesion() {
    let estadoObj = null;

    if (window.estado && typeof window.estado === "object") {
      estadoObj = window.estado;
    } else {
      try {
        if (typeof estado !== "undefined" && estado && typeof estado === "object") {
          window.estado = estado;
          estadoObj = estado;
        }
      } catch (e) {}
    }

    let guardadoLocal = null;
    try {
      const raw = localStorage.getItem(TABLERO_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && typeof parsed === "object") {
          guardadoLocal = parsed;
        }
      }
    } catch (e) {}

    if (!estadoObj && !guardadoLocal) return null;

    const combinado = Object.assign({}, guardadoLocal || {}, estadoObj || {});
    if (!combinado.email) {
      combinado.email = resolverEmailSesion(combinado);
    }
    return combinado;
  }

  function resolverEmailSesion(est) {
    const candidatos = [
      est && est.email,
      est && est.correo,
      est && est.correoElectronico,
      est && est.userEmail,
      est && est.usuario && est.usuario.email,
      est && est.usuario && est.usuario.correo,
      est && est.alumno && est.alumno.email,
      window.usuarioActual && window.usuarioActual.email,
      window.sesionActual && window.sesionActual.email
    ];

    for (const val of candidatos) {
      if (typeof val === "string" && val.trim()) {
        return val.trim();
      }
    }

    const clavesStorage = [
      "scriptorium_email",
      "scriptorium_user_email",
      "hyeronimus_email",
      "alumno_email"
    ];
    for (const clave of clavesStorage) {
      try {
        const v = localStorage.getItem(clave);
        if (typeof v === "string" && v.trim()) {
          return v.trim();
        }
      } catch (e) {}
    }

    return "";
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

  function tienePaseHyeronimusPro() {
    const est = obtenerEstadoSesion();
    if (!est || !est.autenticado) return false;
    return obtenerComprasNormalizadas().length > 0;
  }

  function construirUrlHyeronimusConSesion() {
    const est = obtenerEstadoSesion();
    if (!est || !est.autenticado || !tienePaseHyeronimusPro()) {
      return TABLERO_URL_HYERONIMUS;
    }
    try {
      const emailFinal = resolverEmailSesion(est);
      if (emailFinal) {
        try {
          localStorage.setItem("scriptorium_email", emailFinal);
        } catch (e) {}
      }

      const payload = {
        email: emailFinal,
        pin: est.pin || "",
        nombre: est.nombre || "",
        xp: Number(est.xp ?? est.xpAcumulados ?? 0) || 0,
        cursosComprados: est.cursosComprados || [],
        origen: "scriptorium_tablero"
      };
      const jsonStr = JSON.stringify(payload);
      const base64 = btoa(unescape(encodeURIComponent(jsonStr)));
      return `${TABLERO_URL_HYERONIMUS}/#sesion=${encodeURIComponent(base64)}`;
    } catch (e) {
      return TABLERO_URL_HYERONIMUS;
    }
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

  function dispararActualizacionTablero() {
    if (typeof actualizarContenidoDesdeBackend === "function") {
      actualizarContenidoDesdeBackend();
    } else {
      renderTableroModulo();
    }
  }

  function asegurarBarraFiltrosYActualizar(filtroActivo) {
    const contenedor = document.getElementById("tablero-filtros");
    if (!contenedor) return;

    contenedor.className = "tablero-filtros-barra";
    const items = [
      { id: "todos", etiqueta: "Todos" },
      ...TIPOS_OFICIALES.map((t) => ({ id: t.id, etiqueta: t.etiqueta }))
    ];

    contenedor.innerHTML = items
      .map((item) => {
        const activeClass = filtroActivo === item.id ? " active" : "";
        return `
          <button
            type="button"
            class="filter-btn${activeClass}"
            data-filter="${escaparAttr(item.id)}"
            onclick="filtrarTablero('${escaparAttr(item.id)}')"
          >
            ${escaparHtml(item.etiqueta)}
          </button>
        `;
      })
      .join("");

    let row = document.getElementById("tablero-toolbar-row");
    if (!row) {
      row = document.createElement("div");
      row.id = "tablero-toolbar-row";
      row.className = "tablero-toolbar-row";
      contenedor.parentNode.insertBefore(row, contenedor);
      row.appendChild(contenedor);

      const btnAct = document.createElement("button");
      btnAct.type = "button";
      btnAct.id = "tablero-btn-actualizar-externo";
      btnAct.className = "btn btn-outline tablero-btn-actualizar";
      btnAct.textContent = "Actualizar";
      btnAct.addEventListener("click", dispararActualizacionTablero);
      row.appendChild(btnAct);
    }
  }

  function asegurarBoxSuperiorTablero() {
    inyectarEstilosTablero();
    const vista = document.getElementById("view-tablero");
    if (!vista) return null;

    const est = obtenerEstadoSesion();
    const tituloTexto =
      est && est.autenticado && est.nombre
        ? `Tablero de ${est.nombre}`
        : "Tablero";
    const subtituloTexto =
      "Este es tu espacio de trabajo con la Biblia: estudiar, orar y vivir la Palabra de Dios.";
    const urlHyeronimus = construirUrlHyeronimusConSesion();

    let box = document.getElementById("tablero-hero-box");
    if (!box) {
      box = document.createElement("div");
      box.id = "tablero-hero-box";
      box.className = "tablero-hero-box";
      box.innerHTML = `
        <div class="tablero-banner-wrap">
          <img
            src="${escaparAttr(TABLERO_BANNER_URL)}"
            alt="Banner del Tablero — Scriptorium"
          />
        </div>
        <div class="tablero-hero-bar">
          <div class="tablero-hero-copy">
            <h2 class="tablero-hero-title" id="tablero-hero-titulo">${escaparHtml(tituloTexto)}</h2>
            <p class="tablero-hero-sub" id="tablero-hero-subtitulo">${escaparHtml(subtituloTexto)}</p>
          </div>
          <a
            id="tablero-cta-hyeronimus-link"
            class="tablero-cta-hyeronimus"
            href="${escaparAttr(urlHyeronimus)}"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Abrir Hyeronimus PRO"
          >
            <img
              src="${escaparAttr(TABLERO_CTA_HYERONIMUS_IMG)}"
              alt="Hyeronimus PRO"
            />
          </a>
        </div>
      `;
      vista.insertBefore(box, vista.firstChild);
    }

    const tituloEl = document.getElementById("tablero-hero-titulo");
    const subtituloEl = document.getElementById("tablero-hero-subtitulo");
    const ctaLinkEl = document.getElementById("tablero-cta-hyeronimus-link");
    if (tituloEl) tituloEl.textContent = tituloTexto;
    if (subtituloEl) subtituloEl.textContent = subtituloTexto;
    if (ctaLinkEl) ctaLinkEl.setAttribute("href", urlHyeronimus);

    return box;
  }

  function renderizarTarjetaPrograma(prog) {
    const pct = obtenerPorcentaje(prog);
    const caratula = prog.urlCaratula || TABLERO_DEFAULT_CARATULA;
    const tipoOficial = TIPOS_OFICIALES.find(
      (t) => t.clave === normalizarClaveTipo(prog.tipoRuta)
    );
    const etiquetaTipo = tipoOficial
      ? tipoOficial.etiqueta
      : prog.tipoRuta || "Programa";

    return `
      <article class="course-card">
        <div class="caratula-box">
          <img src="${escaparAttr(caratula)}" alt="${escaparHtml(prog.tituloOficial || prog.codigoRuta)}" />
        </div>
        <div class="course-card-body">
          <div class="course-type">${escaparHtml(etiquetaTipo)}</div>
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

  function renderizarAvisoSinRubro(filtro) {
    const def = TIPOS_OFICIALES.find((t) => t.id === filtro);
    const nombreRubro = def ? def.etiqueta.toLowerCase() : "este rubro";
    return `
      <div class="empty-note">
        <div style="margin-bottom:6px;">
          No tienes ${escaparHtml(nombreRubro)}s activos en tu cuenta.
        </div>
        <div style="font-size:12.5px;color:var(--text-muted,#b8c2bb);">
          Pronto podrás explorar todas las experiencias formativas disponibles desde el Mapa.
        </div>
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
    asegurarBoxSuperiorTablero();

    const est = obtenerEstadoSesion();
    const cat = obtenerCatalogoActual();
    const filtro = (est && est.filtroTablero) || "todos";

    asegurarBarraFiltrosYActualizar(filtro);

    const grid = document.getElementById("tablero-cursos-grid");
    if (!grid) return;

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

    const habilitados = obtenerListaHabilitada();
    const programas = habilitados
      .filter((prog) => {
        if (filtro === "todos") return true;
        const claveProg = normalizarClaveTipo(prog.tipoRuta);
        const defFiltro = TIPOS_OFICIALES.find((t) => t.id === filtro);
        return defFiltro ? claveProg === defFiltro.clave : true;
      })
      .sort((a, b) => {
        const pa = obtenerPrioridadTipo(a.tipoRuta);
        const pb = obtenerPrioridadTipo(b.tipoRuta);
        if (pa !== pb) return pa - pb;
        return String(a.tituloOficial || a.codigoRuta || "").localeCompare(
          String(b.tituloOficial || b.codigoRuta || ""),
          "es"
        );
      });

    if (programas.length === 0) {
      if (filtro !== "todos") {
        grid.innerHTML = renderizarAvisoSinRubro(filtro);
      } else if (tienePaseHyeronimusPro()) {
        grid.innerHTML = `<div class="empty-note">Tu cuenta tiene pase a <strong>Hyeronimus PRO</strong>. Aún no tienes programas asignados en este Tablero.</div>`;
      } else {
        grid.innerHTML = `<div class="empty-note">Aún no tienes cursos o rutas habilitados en tu Tablero.</div>`;
      }
      return;
    }

    grid.innerHTML = programas.map(renderizarTarjetaPrograma).join("");
  }

  window.filtrarTablero = filtrarTableroModulo;
  window.renderTablero = renderTableroModulo;

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", asegurarBoxSuperiorTablero);
  } else {
    asegurarBoxSuperiorTablero();
  }
})();
