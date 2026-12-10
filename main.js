(function () {
  const canvas = document.getElementById("grafo");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  const preferencia = window.matchMedia("(prefers-reduced-motion: reduce)");
  let quieto = preferencia.matches;
  let fotograma = null;

  // Capas: de la fuente a la decisión.
  const nodos = [
    { id: "osint", texto: "OSINT", x: 0.08, y: 0.18, capa: 0 },
    { id: "apis", texto: "APIs", x: 0.08, y: 0.5, capa: 0 },
    { id: "informes", texto: "Informes", x: 0.08, y: 0.82, capa: 0 },
    { id: "databricks", texto: "Databricks", x: 0.36, y: 0.3, capa: 1 },
    { id: "sql", texto: "SQL", x: 0.36, y: 0.7, capa: 1 },
    { id: "llm", texto: "LLM", x: 0.64, y: 0.16, capa: 2 },
    { id: "rag", texto: "RAG", x: 0.62, y: 0.5, capa: 2 },
    { id: "agentes", texto: "Agentes", x: 0.64, y: 0.84, capa: 2 },
    { id: "decision", texto: "Decisión", x: 0.9, y: 0.5, capa: 3, principal: true },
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
      ctx.fillText(n.texto, x, y + r + 14);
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
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { leerColores(); redibujarSiQuieto(); });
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
        if (v < 0.42) continue;
        const nivel = Math.min(1, (v - 0.42) / 0.4);
        const semilla = semillas[f * columnas + c];
        const caracter = semilla < 0.04
          ? HEX[Math.floor((semilla * 1000 + t * 0.004) % 16)]
          : RAMPA[Math.min(RAMPA.length - 1, Math.floor(nivel * RAMPA.length))];
        ctx.globalAlpha = 0.07 + nivel * 0.33;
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
  window.matchMedia("(prefers-color-scheme: dark)").addEventListener("change", () => { leerColor(); if (quieto) dibujar(0); else ultimo = -Infinity; });
  preferencia.addEventListener("change", (e) => { quieto = e.matches; arrancar(); });
  document.fonts && document.fonts.ready.then(() => { if (quieto) dibujar(0); });
  arrancar();
})();
