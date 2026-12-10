// Idioma: el HTML está en español; el inglés se aplica desde este diccionario.
// Se recuerda en este navegador y avisa con el evento "idioma" (lo usa el grafo).
(function () {
  const boton = document.querySelector(".idioma");
  if (!boton) return;
  const EN = {
    "saltar": "Skip to content",
    "nav.proyectos": "Projects",
    "nav.metodo": "How I work",
    "nav.trayectoria": "Background",
    "nav.contacto": "Contact",
    "portada.titulo": "I connect data, agents and judgment.",
    "portada.entradilla": "I'm Juan Andrés Mauricio. I build AI tools for intelligence teams: from source to report, with traceability at every step.",
    "portada.verProyectos": "See projects",
    "pilar1.titulo": "Intelligence",
    "pilar1.texto": "I work in an intelligence department. I know the question behind every data point and what decision-makers need.",
    "pilar2.titulo": "Data",
    "pilar2.texto": "I automate how information is collected and processed: APIs, Databricks, SQL and Power BI dashboards.",
    "pilar3.titulo": "Applied AI",
    "pilar3.texto": "I design tools with LLMs, RAG and agents that read for you, pull out what matters and always cite the source.",
    "proyectos.titulo": "What I build",
    "proyecto1.tipo": "Generative AI",
    "proyecto1.titulo": "Document analysis assistant",
    "proyecto1.texto": "A tool that reads large volumes of reports, extracts every relevant claim with its citation and shows where the sources agree. It includes a conversational assistant that answers citing document and page.",
    "etiqueta.agentes": "Agents",
    "etiqueta.grafos": "Graphs",
    "proyecto2.tipo": "Data engineering",
    "proyecto2.titulo": "Intelligence platform on Databricks",
    "proyecto2.texto": "Integration of APIs from several intelligence providers with automated ingestion into SQL, feeding Power BI dashboards that support decision-making.",
    "proyecto3.tipo": "Automation",
    "proyecto3.titulo": "Department workflows",
    "proyecto3.texto": "Automation of internal processes, such as tracking KPIs and managing the notes and reports the department publishes, to cut manual work and gain traceability.",
    "metodo.etiqueta": "Method",
    "metodo1.titulo": "Question first",
    "metodo1.texto": "Before writing any code, I define which decision the tool must support and under what rules.",
    "metodo2.titulo": "AI proposes, people decide",
    "metodo2.texto": "Unclear cases go through human review. The analyst's decision prevails.",
    "metodo3.titulo": "Always with the source",
    "metodo3.texto": "Every data point and every answer carries its origin, so it can be checked.",
    "metodo4.titulo": "Multiple agents, cross-review",
    "metodo4.texto": "I build by coordinating AI agents that review each other's work, and nothing counts as done without tests.",
    "trayectoria.titulo": "Where I come from",
    "linea1.fecha": "2025 — present",
    "linea1.titulo": "Intelligence Department · FCC Servicios Ciudadanos",
    "linea1.texto": "AI tools, data engineering and cyber threat intelligence.",
    "linea2.titulo": "Internship · FCC Servicios Ciudadanos",
    "linea2.texto": "Integration of intelligence sources and dashboards with the Elastic Stack.",
    "linea3.fecha": "Education",
    "linea3.titulo": "Mathematics and Computer Engineering · University of Granada",
    "linea3.texto": "Further training in OSINT and intelligence (LISA Institute).",
    "contacto.titulo": "Let's talk applied AI",
    "contacto.texto": "If you'd like to discuss an idea about AI, data or intelligence, find me on LinkedIn.",
    "contacto.linkedin": "Go to LinkedIn",
    "contacto.github": "View GitHub",
    "pie.texto": "Handmade, with help from agents.",
    "nav.etiqueta": "Main",
    "pilares.etiqueta": "What I do",
    "grafo.etiqueta": "Animated network: information sources flowing through data and AI to a decision",
    "tema.etiqueta": "Dark mode",
    "meta.descripcion": "Applied AI Engineer in Madrid. I build tools with LLMs, agents and data for intelligence teams."
  };
  const raiz = document.documentElement;
  const textos = Array.from(document.querySelectorAll("[data-i18n]")).map((el) => ({ el, clave: el.dataset.i18n, es: el.textContent }));
  const atributos = Array.from(document.querySelectorAll("[data-i18n-attr]")).map((el) => {
    const [nombre, clave] = el.dataset.i18nAttr.split(":");
    return { el, nombre, clave, es: el.getAttribute(nombre) };
  });

  function aplicar(idioma) {
    const en = idioma === "en";
    raiz.lang = en ? "en" : "es";
    textos.forEach((t) => { t.el.textContent = en && EN[t.clave] ? EN[t.clave] : t.es; });
    atributos.forEach((a) => { a.el.setAttribute(a.nombre, en && EN[a.clave] ? EN[a.clave] : a.es); });
    // El botón muestra el idioma al que se cambia, escrito en ese idioma.
    boton.textContent = en ? "ES" : "EN";
    boton.lang = en ? "es" : "en";
    boton.setAttribute("aria-label", en ? "Leer en español" : "Read in English");
    document.dispatchEvent(new Event("idioma"));
  }

  boton.addEventListener("click", () => {
    const idioma = raiz.lang === "en" ? "es" : "en";
    try { localStorage.setItem("idioma", idioma); } catch (e) {}
    aplicar(idioma);
  });

  let guardado = null;
  try { guardado = localStorage.getItem("idioma"); } catch (e) {}
  if (guardado === "en") aplicar("en");
})();

// Botón de tema: crema por defecto; el modo oscuro se recuerda en este navegador.
// Avisa con el evento "tema" para que los fondos animados vuelvan a leer los colores.
(function () {
  const boton = document.querySelector(".tema");
  if (!boton) return;
  const raiz = document.documentElement;
  function pintarBoton() {
    const oscuro = raiz.dataset.tema === "oscuro";
    // Botón de alternar: el nombre («Modo oscuro», lo traduce el bloque de idioma) no cambia;
    // solo cambia el estado «pulsado».
    boton.setAttribute("aria-pressed", String(oscuro));
  }
  boton.addEventListener("click", () => {
    const oscuro = raiz.dataset.tema !== "oscuro";
    if (oscuro) raiz.dataset.tema = "oscuro"; else delete raiz.dataset.tema;
    try { localStorage.setItem("tema", oscuro ? "oscuro" : "claro"); } catch (e) {}
    pintarBoton();
    document.dispatchEvent(new Event("tema"));
  });
  pintarBoton();
})();

(function () {
  const canvas = document.getElementById("grafo");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const preferencia = window.matchMedia("(prefers-reduced-motion: reduce)");
  let quieto = preferencia.matches;
  let fotograma = null;

  const enIngles = () => document.documentElement.lang === "en";

  // Capas: de la fuente a la decisión.
  const nodos = [
    { id: "osint", texto: "OSINT", x: 0.08, y: 0.18, capa: 0 },
    { id: "apis", texto: "APIs", x: 0.08, y: 0.5, capa: 0 },
    { id: "informes", texto: "Informes", en: "Reports", x: 0.08, y: 0.82, capa: 0 },
    { id: "databricks", texto: "Databricks", x: 0.36, y: 0.3, capa: 1 },
    { id: "sql", texto: "SQL", x: 0.36, y: 0.7, capa: 1 },
    { id: "llm", texto: "LLM", x: 0.64, y: 0.16, capa: 2 },
    { id: "rag", texto: "RAG", x: 0.62, y: 0.5, capa: 2 },
    { id: "agentes", texto: "Agentes", en: "Agents", x: 0.64, y: 0.84, capa: 2 },
    { id: "decision", texto: "Decisión", en: "Decision", x: 0.9, y: 0.5, capa: 3, principal: true },
  ];
  const aristas = [
    ["osint", "databricks"], ["apis", "databricks"], ["apis", "sql"], ["informes", "sql"],
    ["informes", "rag"], ["databricks", "llm"], ["databricks", "rag"], ["sql", "rag"],
    ["sql", "agentes"], ["llm", "decision"], ["rag", "decision"], ["agentes", "decision"],
    ["llm", "rag"], ["rag", "agentes"],
  ];
  const porId = Object.fromEntries(nodos.map((n, i) => [n.id, { ...n, fase: i * 1.3 }]));
  const lista = Object.values(porId);
  const enlaces = aristas.map(([a, b]) => [porId[a], porId[b]]);

  let ancho = 0, alto = 0, dpr = 1, colores = {};
  const polvo = Array.from({ length: 40 }, () => ({
    x: Math.random(), y: Math.random(), vx: (Math.random() - 0.5) * 0.00025, vy: (Math.random() - 0.5) * 0.00025,
  }));
  const pulsos = [];

  function leerColores() {
    const css = getComputedStyle(document.documentElement);
    colores = {
      acento: css.getPropertyValue("--acento").trim(),
      linea: css.getPropertyValue("--acento-linea").trim(),
      suave: css.getPropertyValue("--acento-suave").trim(),
      texto: css.getPropertyValue("--texto").trim(),
      textoSuave: css.getPropertyValue("--texto-suave").trim(),
      superficie: css.getPropertyValue("--superficie").trim(),
    };
  }

  function medir() {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    ancho = r.width; alto = r.height;
    canvas.width = ancho * dpr; canvas.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function posicion(n, t) {
    const margen = 44;
    const dx = quieto ? 0 : Math.sin(t * 0.0006 + n.fase) * 6;
    const dy = quieto ? 0 : Math.cos(t * 0.0005 + n.fase) * 8;
    return { x: margen + n.x * (ancho - margen * 2) + dx, y: 24 + n.y * (alto - 48) + dy };
  }

  function nuevoPulso() {
    const inicio = enlaces.filter(([a]) => a.capa === 0);
    let [a, b] = inicio[Math.floor(Math.random() * inicio.length)];
    pulsos.push({ a, b, p: 0, v: 0.008 + Math.random() * 0.006 });
  }

  function dibujar(t) {
    ctx.clearRect(0, 0, ancho, alto);

    ctx.fillStyle = colores.linea;
    polvo.forEach((d) => {
      if (!quieto) {
        d.x = (d.x + d.vx + 1) % 1; d.y = (d.y + d.vy + 1) % 1;
      }
      ctx.beginPath(); ctx.arc(d.x * ancho, d.y * alto, 1.2, 0, Math.PI * 2); ctx.fill();
    });

    const pos = new Map(lista.map((n) => [n, posicion(n, t)]));

    ctx.strokeStyle = colores.linea; ctx.lineWidth = 1;
    enlaces.forEach(([a, b]) => {
      const p1 = pos.get(a), p2 = pos.get(b);
      ctx.beginPath(); ctx.moveTo(p1.x, p1.y); ctx.lineTo(p2.x, p2.y); ctx.stroke();
    });

    for (let i = pulsos.length - 1; i >= 0; i--) {
      const s = pulsos[i];
      s.p += s.v;
      if (s.p >= 1) {
        const siguientes = enlaces.filter(([a, b]) => a === s.b && b.capa > a.capa);
        pulsos.splice(i, 1);
        if (siguientes.length) {
          const [a, b] = siguientes[Math.floor(Math.random() * siguientes.length)];
          pulsos.push({ a, b, p: 0, v: s.v });
        } else {
          s.b.brillo = 1;
        }
        continue;
      }
      const p1 = pos.get(s.a), p2 = pos.get(s.b);
      ctx.fillStyle = colores.acento;
      ctx.beginPath();
      ctx.arc(p1.x + (p2.x - p1.x) * s.p, p1.y + (p2.y - p1.y) * s.p, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.font = '500 12px "JetBrains Mono", monospace';
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    lista.forEach((n) => {
      const { x, y } = pos.get(n);
      const r = n.principal ? 9 : 6;
      if (n.brillo) {
        ctx.fillStyle = colores.suave;
        ctx.beginPath(); ctx.arc(x, y, r + 10 * n.brillo, 0, Math.PI * 2); ctx.fill();
        n.brillo = Math.max(0, n.brillo - 0.02);
      }
      ctx.fillStyle = n.principal ? colores.acento : colores.superficie;
      ctx.strokeStyle = colores.acento; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = n.principal ? colores.texto : colores.textoSuave;
      ctx.fillText(enIngles() && n.en ? n.en : n.texto, x, y + r + 14);
    });
  }

  let ultimoPulso = 0;
  function bucle(t) {
    if (t - ultimoPulso > 700) { nuevoPulso(); ultimoPulso = t; }
    dibujar(t);
    fotograma = requestAnimationFrame(bucle);
  }

  // Con movimiento reducido no hay bucle: hay que volver a dibujar tras cada cambio.
  function redibujarSiQuieto() { if (quieto) dibujar(0); }

  function arrancar() {
    if (quieto) {
      if (fotograma !== null) { cancelAnimationFrame(fotograma); fotograma = null; }
      pulsos.length = 0;
      lista.forEach((n) => { n.brillo = 0; });
      dibujar(0);
    } else if (fotograma === null) {
      fotograma = requestAnimationFrame(bucle);
    }
  }

  leerColores(); medir();
  window.addEventListener("resize", () => { medir(); redibujarSiQuieto(); });
  document.addEventListener("tema", () => { leerColores(); redibujarSiQuieto(); });
  document.addEventListener("idioma", redibujarSiQuieto);
  preferencia.addEventListener("change", (e) => { quieto = e.matches; arrancar(); });
  document.fonts && document.fonts.ready.then(() => dibujar(quieto ? 0 : performance.now()));

  arrancar();
})();

// Fondo de toda la página: campo de caracteres estilo terminal que se ilumina con ondas
// lentas; alrededor del ratón los caracteres se encienden.
(function () {
  const canvas = document.getElementById("fondo");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const preferencia = window.matchMedia("(prefers-reduced-motion: reduce)");
  let quieto = preferencia.matches;
  let fotograma = null;
  let ancho = 0, alto = 0, dpr = 1, color = "", columnas = 0, filas = 0;
  let ultimo = -Infinity;
  const raton = { x: -9999, y: -9999 };
  const CELDA_X = 14, CELDA_Y = 18, PASO_MS = 70, RADIO_RATON = 140;
  const RAMPA = [".", ":", "-", "=", "+", "*", "#"];
  const HEX = "0123456789abcdef";
  let semillas = new Float32Array(0);

  function leerColor() {
    color = getComputedStyle(document.documentElement).getPropertyValue("--acento").trim();
  }

  function medir() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    ancho = window.innerWidth; alto = window.innerHeight;
    canvas.width = ancho * dpr; canvas.height = alto * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    columnas = Math.ceil(ancho / CELDA_X); filas = Math.ceil(alto / CELDA_Y);
    // Una semilla fija por celda: decide qué celdas muestran un dígito hexadecimal.
    semillas = Float32Array.from({ length: columnas * filas }, () => Math.random());
  }

  // Intensidad entre 0 y 1: suma de ondas que se desplazan con el tiempo.
  function intensidad(c, f, t) {
    const s = t * 0.00035;
    const v =
      Math.sin(c * 0.11 + s * 1.7) * Math.cos(f * 0.17 - s * 1.1) +
      Math.sin((c + f) * 0.06 - s * 1.3) +
      Math.cos(Math.hypot(c - columnas * 0.7, f - filas * 0.3) * 0.12 - s * 2.2) * 0.8;
    return (v + 2.8) / 5.6;
  }

  function dibujar(t) {
    ctx.clearRect(0, 0, ancho, alto);
    ctx.fillStyle = color;
    ctx.font = '12px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = "left"; ctx.textBaseline = "top";
    for (let f = 0; f < filas; f++) {
      for (let c = 0; c < columnas; c++) {
        let v = intensidad(c, f, t);
        const x = c * CELDA_X, y = f * CELDA_Y;
        if (!quieto) {
          const d = Math.hypot(x + CELDA_X / 2 - raton.x, y + CELDA_Y / 2 - raton.y);
          if (d < RADIO_RATON) v += 0.45 * (1 - d / RADIO_RATON);
        }
        if (v < 0.48) continue;
        const nivel = Math.min(1, (v - 0.48) / 0.4);
        const semilla = semillas[f * columnas + c];
        const caracter = semilla < 0.04
          ? HEX[Math.floor((semilla * 1000 + t * 0.004) % 16)]
          : RAMPA[Math.min(RAMPA.length - 1, Math.floor(nivel * RAMPA.length))];
        ctx.globalAlpha = 0.04 + nivel * 0.16;
        ctx.fillText(caracter, x, y);
      }
    }
    ctx.globalAlpha = 1;
  }

  function bucle(t) {
    // A unos 14 fotogramas por segundo: suficiente para ver el movimiento y barato.
    if (t - ultimo >= PASO_MS) { dibujar(t); ultimo = t; }
    fotograma = requestAnimationFrame(bucle);
  }

  function arrancar() {
    if (quieto) {
      if (fotograma !== null) { cancelAnimationFrame(fotograma); fotograma = null; }
      dibujar(0);
    } else if (fotograma === null) {
      ultimo = -Infinity;
      fotograma = requestAnimationFrame(bucle);
    }
  }

  leerColor(); medir();
  window.addEventListener("resize", () => { medir(); if (quieto) dibujar(0); else ultimo = -Infinity; });
  window.addEventListener("pointermove", (e) => { raton.x = e.clientX; raton.y = e.clientY; }, { passive: true });
  document.addEventListener("pointerleave", () => { raton.x = raton.y = -9999; });
  document.addEventListener("tema", () => { leerColor(); if (quieto) dibujar(0); else ultimo = -Infinity; });
  preferencia.addEventListener("change", (e) => { quieto = e.matches; arrancar(); });
  document.fonts && document.fonts.ready.then(() => { if (quieto) dibujar(0); });
  arrancar();
})();
