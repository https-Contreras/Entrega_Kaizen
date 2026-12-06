// Kaizen · página de presentación.
// Para actualizarla basta con editar CONFIG: enlaces de descarga, cuentas de prueba y capturas.
// Un enlace en null se muestra como "Disponible pronto".

const REPO = "https://github.com/Proyecto-final-7mo-B/Proyecto";
const DESCARGA = `${REPO}/releases/latest/download`;

const CONFIG = {
  enlaces: {
    web: "https://proyecto-kaizen.northcentralus.cloudapp.azure.com/",
    apk: `${DESCARGA}/Kaizen-android.apk`,
    windows: `${DESCARGA}/Kaizen-windows-x64.zip`,
    linux: `${DESCARGA}/Kaizen-linux-x64.tar.gz`,
    reporte: "descargas/Reporte_Final_Kaizen.pdf",
    repo: REPO,
    adr: `${REPO}/tree/main/docs/decisiones`,
    api: `${REPO}/blob/main/docs/api/openapi.json`,
    bitacora: "descargas/Bitacora_IA_Kaizen.pdf",
    infra: `${REPO}/tree/main/infraestructura`,
  },
  // Cuentas de prueba para la evaluación (null = todavía no se publican).
  cuentas: {
    usuario: { correo: "evaluador@kaizen.test", contrasena: "Kaizen-Evaluacion-LfXdgt" },
    admin: { correo: "evaluador.admin@kaizen.test", contrasena: "Kaizen-Evaluacion-LfXdgt" },
  },
  capturas: {
    escritorio: [
      ["01_entrar", "Entrar o crear cuenta"],
      ["02_hoy", "Hoy: pendientes primero"],
      ["03_habitos", "Mis hábitos"],
      ["04_nuevo_habito", "100 hábitos recomendados"],
      ["05_progreso", "Progreso"],
      ["06_escalera", "Escalera Kaizen"],
      ["07_laboratorio", "Laboratorio personal"],
      ["08_capsulas", "Cápsula Kaizen"],
      ["09_logros", "Logros"],
      ["10_acerca", "Acerca de: la ciencia detrás"],
      ["11_perfil", "Perfil y privacidad"],
      ["12_admin_panel", "Panel de administración"],
      ["13_admin_indicadores", "Indicadores con Matplotlib"],
    ],
    web: [
      ["01_entrar", "Entrar o crear cuenta"],
      ["02_hoy", "Hoy, con datos reales de la API"],
      ["03_habitos", "Mis hábitos"],
      ["04_nuevo_habito", "100 hábitos recomendados"],
      ["05_progreso", "Progreso"],
      ["06_escalera", "Escalera Kaizen"],
      ["07_laboratorio", "Laboratorio personal"],
      ["08_capsulas", "Cápsula Kaizen (en web, solo mensaje)"],
      ["09_logros", "Logros"],
      ["15_hoy_compacto", "La web en ventana angosta"],
    ],
    movil: [
      ["02_hoy", "Hoy"],
      ["03_habitos", "Hábitos"],
      ["05_progreso", "Progreso"],
      ["06_escalera", "Escalera Kaizen"],
      ["07_laboratorio", "Laboratorio"],
      ["08_capsulas", "Cápsula con cámara y galería"],
      ["09_logros", "Logros"],
      ["10_acerca", "Acerca de Kaizen"],
      ["11_perfil", "Perfil y privacidad"],
      ["14_menu", "Menú lateral"],
    ],
  },
};

const $ = (sel, raiz = document) => raiz.querySelector(sel);
const $$ = (sel, raiz = document) => [...raiz.querySelectorAll(sel)];

function aplicarEnlaces() {
  $$("[data-enlace]").forEach((el) => {
    const url = CONFIG.enlaces[el.dataset.enlace];
    if (url) {
      el.href = url;
      const externo = /^https?:/.test(url) && !url.startsWith(location.origin);
      // Los PDF (reporte, bitácora) se abren en una pestaña nueva con el visor del navegador, no se descargan
      if (externo || /\.pdf$/.test(url)) {
        el.target = "_blank";
        el.rel = "noopener";
      }
      if (/\.(apk|zip|tar\.gz)$/.test(url)) el.setAttribute("download", "");
    } else {
      el.classList.add("no-disponible");
      el.removeAttribute("href");
      el.setAttribute("aria-disabled", "true");
      if (el.classList.contains("boton")) el.textContent = "Disponible pronto";
    }
  });
}

function aplicarCuentas() {
  $$("[data-cuenta]").forEach((tarjeta) => {
    const datos = CONFIG.cuentas[tarjeta.dataset.cuenta] || {};
    if (!datos.correo || !datos.contrasena) {
      tarjeta.classList.add("pendiente");
      return;
    }
    $$("[data-campo]", tarjeta).forEach((c) => (c.textContent = datos[c.dataset.campo]));
    $$("[data-copiar]", tarjeta).forEach((b) =>
      b.addEventListener("click", async () => {
        try {
          await navigator.clipboard.writeText(datos[b.dataset.copiar]);
          b.textContent = "¡Copiado!";
        } catch {
          b.textContent = "Cópialo a mano";
        }
        setTimeout(() => (b.textContent = "Copiar"), 1600);
      }),
    );
  });
}

function pintarGaleria(plataforma) {
  const galeria = $("#galeria");
  const lista = CONFIG.capturas[plataforma] || [];
  galeria.className = `galeria ${plataforma === "movil" ? "movil" : ""}`;
  if (!lista.length) {
    galeria.innerHTML = '<p class="galeria__vacia">Las capturas de esta plataforma se agregan pronto.</p>';
    return;
  }
  galeria.innerHTML = lista
    .map(
      ([archivo, texto]) =>
        `<figure><img src="assets/capturas/${plataforma}/${archivo}.webp" alt="${texto}" loading="lazy"><figcaption>${texto}</figcaption></figure>`,
    )
    .join("");
}

function pestanas() {
  // Instalación por plataforma
  $$("[data-pestana]").forEach((b) =>
    b.addEventListener("click", () => {
      const grupo = b.parentElement;
      $$("[data-pestana]", grupo).forEach((o) => {
        o.setAttribute("aria-selected", String(o === b));
        $(`#${o.dataset.pestana}`).hidden = o !== b;
      });
    }),
  );
  // Galería de capturas
  $$("[data-galeria]").forEach((b) =>
    b.addEventListener("click", () => {
      $$("[data-galeria]").forEach((o) => o.setAttribute("aria-selected", String(o === b)));
      pintarGaleria(b.dataset.galeria);
    }),
  );
  pintarGaleria("escritorio");
}

function visor() {
  const caja = $("#visor");
  const img = $("img", caja);
  const texto = $(".visor__texto", caja);
  const cerrar = () => (caja.hidden = true);
  document.addEventListener("click", (e) => {
    const fig = e.target.closest(".galeria figure, .graficas figure");
    if (!fig) return;
    const origen = $("img", fig);
    img.src = origen.src;
    img.alt = origen.alt;
    texto.textContent = $("figcaption", fig)?.textContent || "";
    caja.hidden = false;
  });
  caja.addEventListener("click", (e) => {
    if (e.target !== img) cerrar();
  });
  document.addEventListener("keydown", (e) => e.key === "Escape" && cerrar());
}

function menu() {
  const boton = $(".nav__menu");
  const enlaces = $("#enlaces");
  boton.addEventListener("click", () => {
    const abierto = enlaces.classList.toggle("abierto");
    boton.setAttribute("aria-expanded", String(abierto));
  });
  $$("a", enlaces).forEach((a) => a.addEventListener("click", () => enlaces.classList.remove("abierto")));
}

function revelar() {
  const elementos = $$(".revelar");
  if (!("IntersectionObserver" in window)) {
    elementos.forEach((el) => el.classList.add("visible"));
    return;
  }
  const obs = new IntersectionObserver(
    (entradas) =>
      entradas.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add("visible");
          obs.unobserve(en.target);
        }
      }),
    { threshold: 0.12 },
  );
  elementos.forEach((el, i) => {
    el.style.transitionDelay = `${(i % 4) * 70}ms`;
    obs.observe(el);
  });
}

function contadores() {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  $$("[data-contar]").forEach((el) => {
    const meta = Number(el.dataset.contar);
    const inicio = performance.now();
    const paso = (t) => {
      const p = Math.min((t - inicio) / 1200, 1);
      el.textContent = Math.round(meta * (1 - Math.pow(1 - p, 3)));
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  });
}

aplicarEnlaces();
aplicarCuentas();
pestanas();
visor();
menu();
revelar();
contadores();
