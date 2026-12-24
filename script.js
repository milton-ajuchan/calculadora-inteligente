const tabComprador = document.getElementById("tab-comprador");
const tabVendedor = document.getElementById("tab-vendedor");
const panelComprador = document.getElementById("panel-comprador");
const panelVendedor = document.getElementById("panel-vendedor");
const themeToggle = document.getElementById("theme-toggle");

// Comprador
const compVenta = document.getElementById("comp-venta");
const compPago = document.getElementById("comp-pago");
const compCalcular = document.getElementById("comp-calcular");
const compReiniciar = document.getElementById("comp-reiniciar");
const compResultado = document.getElementById("comp-resultado");

// Vendedor
const vendExpr = document.getElementById("vend-expr");
const vendSubtotal = document.getElementById("vend-subtotal");
const vendRecibido = document.getElementById("vend-recibido");
const vendResultado = document.getElementById("vend-resultado");
const vendReiniciar = document.getElementById("vend-reiniciar");

const THEME_KEY = "asistente_cambio_tema";

const state = {
  modo: "comprador",
  comprador: {
    venta: "",
    pago: "",
    activo: "venta", // "venta" | "pago"
  },
  vendedor: {
    expr: "",
    subtotal: 0,
    exprEvaluada: false,
    recibido: "",
    activo: "expr", // "expr" | "recibido"
  },
};

function aplicarTema(tema) {
  const esClaro = tema === "light";
  document.documentElement.dataset.theme = esClaro ? "light" : "dark";
  themeToggle.textContent = esClaro ? "Modo oscuro" : "Modo claro";
  themeToggle.setAttribute("aria-pressed", String(esClaro));

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) {
    metaTheme.setAttribute("content", esClaro ? "#e2e8f0" : "#14171f");
  }
}

function inicializarTema() {
  let guardado = null;
  try {
    guardado = localStorage.getItem(THEME_KEY);
  } catch (_) {}

  if (guardado === "light" || guardado === "dark") {
    aplicarTema(guardado);
    return;
  }

  const prefiereClaro =
    window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
  aplicarTema(prefiereClaro ? "light" : "dark");
}

themeToggle.addEventListener("click", () => {
  const actual = document.documentElement.dataset.theme === "light" ? "light" : "dark";
  const siguiente = actual === "light" ? "dark" : "light";
  aplicarTema(siguiente);
  try {
    localStorage.setItem(THEME_KEY, siguiente);
  } catch (_) {}
});

function fmtNum(n) {
  if (!Number.isFinite(n)) return "0";
  return Number.isInteger(n) ? String(n) : String(Number(n.toFixed(2)));
}

function setCampoVisual(el, valor, placeholder) {
  const vacio = valor === "";
  el.textContent = vacio ? placeholder : valor;
  el.classList.toggle("is-placeholder", vacio);
}

function evaluarExpresion(expr) {
  const limpia = expr.replace(/\s+/g, "").replace(/x/gi, "*");
  if (!limpia) return 0;
  if (!/^[0-9+\-*/.]+$/.test(limpia)) return null;
  if (/[+\-*/.]$/.test(limpia)) return null;

  try {
    const tokens = limpia.match(/(\d+(?:\.\d+)?|[+\-*/])/g);
    if (!tokens || tokens.join("") !== limpia) return null;

    // Multiplicación y división primero
    const md = [];
    let i = 0;
    while (i < tokens.length) {
      const t = tokens[i];
      if (t === "*" || t === "/") {
        const prev = md.pop();
        const next = parseFloat(tokens[i + 1]);
        if (prev === undefined || Number.isNaN(next)) return null;
        if (t === "/" && next === 0) return null;
        md.push(t === "*" ? prev * next : prev / next);
        i += 2;
      } else if (t === "+" || t === "-") {
        md.push(t);
        i += 1;
      } else {
        md.push(parseFloat(t));
        i += 1;
      }
    }

    // Suma y resta
    let acc = md[0];
    if (typeof acc !== "number" || Number.isNaN(acc)) return null;
    for (let j = 1; j < md.length; j += 2) {
      const op = md[j];
      const val = md[j + 1];
      if (typeof val !== "number" || Number.isNaN(val)) return null;
      acc = op === "+" ? acc + val : acc - val;
    }

    return Number(acc.toFixed(2));
  } catch (_) {
    return null;
  }
}

function puedeAgregarPunto(str) {
  const partes = str.split(/[+\-*/]/);
  const actual = partes[partes.length - 1] || "";
  return !actual.includes(".");
}

function renderComprador() {
  setCampoVisual(compVenta, state.comprador.venta, "Total a pagar");
  setCampoVisual(compPago, state.comprador.pago, "Valor entregado");

  compVenta.classList.toggle("is-selected", state.comprador.activo === "venta");
  compPago.classList.toggle("is-selected", state.comprador.activo === "pago");
}

function renderVendedor() {
  setCampoVisual(vendExpr, state.vendedor.expr, "0");
  vendSubtotal.textContent = `Total: ${fmtNum(state.vendedor.subtotal)}`;

  setCampoVisual(vendRecibido, state.vendedor.recibido, "Valor recibido");

  vendExpr.classList.toggle("is-selected", state.vendedor.activo === "expr");
  vendRecibido.classList.toggle("is-selected", state.vendedor.activo === "recibido");
}

function calcularCambio(ventaStr, pagoStr, outEl, prefijo = "Total") {
  outEl.classList.remove("is-error");
  const venta = parseFloat(ventaStr);
  const pago = parseFloat(pagoStr);

  if (Number.isNaN(venta) || Number.isNaN(pago)) {
    outEl.textContent = `${prefijo}: 0`;
    return;
  }

  const diff = Number((pago - venta).toFixed(2));
  if (diff < 0) {
    outEl.classList.add("is-error");
    outEl.textContent = `Faltan: ${fmtNum(Math.abs(diff))}`;
    return;
  }

  outEl.textContent = `${prefijo}: ${fmtNum(diff)}`;
}

function setTab(modo) {
  state.modo = modo;
  const esComp = modo === "comprador";
  tabComprador.classList.toggle("is-active", esComp);
  tabVendedor.classList.toggle("is-active", !esComp);
  tabComprador.setAttribute("aria-selected", String(esComp));
  tabVendedor.setAttribute("aria-selected", String(!esComp));
  panelComprador.classList.toggle("is-active", esComp);
  panelVendedor.classList.toggle("is-active", !esComp);
}

function moverCampoConFlecha(dir) {
  if (state.modo === "comprador") {
    const orden = ["venta", "pago"];
    const idx = orden.indexOf(state.comprador.activo);
    if (dir === "down" || dir === "right") {
      state.comprador.activo = orden[(idx + 1) % orden.length];
    } else if (dir === "up" || dir === "left") {
      state.comprador.activo = orden[(idx - 1 + orden.length) % orden.length];
    }
    renderComprador();
    return;
  }

  const orden = ["expr", "recibido"];
  const idx = orden.indexOf(state.vendedor.activo);
  if (dir === "down" || dir === "right") {
    state.vendedor.activo = orden[(idx + 1) % orden.length];
  } else if (dir === "up" || dir === "left") {
    state.vendedor.activo = orden[(idx - 1 + orden.length) % orden.length];
  }
  renderVendedor();
}

function aplicarTeclaComprador(key, action) {
  const campo = state.comprador.activo;
  let actual = state.comprador[campo];

  if (action === "backspace") {
    actual = actual.slice(0, -1);
  } else if (key === ".") {
    if (!actual) actual = "0.";
    else if (puedeAgregarPunto(actual)) actual += ".";
  } else if (/^[0-9]$/.test(key)) {
    actual = actual === "0" ? key : actual + key;
  }

  state.comprador[campo] = actual;
  renderComprador();
}

function aplicarTeclaVendedor(key, action) {
  if (action === "clear-field") {
    if (state.vendedor.activo === "recibido") {
      state.vendedor.recibido = "";
      vendResultado.classList.remove("is-error");
      vendResultado.textContent = "Total cambio: 0";
    } else {
      state.vendedor.expr = "";
      state.vendedor.subtotal = 0;
      state.vendedor.exprEvaluada = false;
    }
    renderVendedor();
    return;
  }

  if (action === "equals") {
    const res = evaluarExpresion(state.vendedor.expr);
    if (res !== null) {
      state.vendedor.subtotal = Math.max(0, res);
      state.vendedor.exprEvaluada = true;
    }
    renderVendedor();
    calcularCambio(
      String(state.vendedor.subtotal),
      state.vendedor.recibido,
      vendResultado,
      "Total cambio"
    );
    return;
  }

  const target = state.vendedor.activo;

  if (target === "recibido") {
    let rec = state.vendedor.recibido;
    if (action === "backspace") {
      rec = rec.slice(0, -1);
    } else if (key === ".") {
      if (!rec) rec = "0.";
      else if (puedeAgregarPunto(rec)) rec += ".";
    } else if (/^[0-9]$/.test(key)) {
      rec = rec === "0" ? key : rec + key;
    }
    state.vendedor.recibido = rec;
    renderVendedor();
    return;
  }

  // Campo calculadora (expr)
  let expr = state.vendedor.expr;
  if (action === "backspace") {
    expr = expr.slice(0, -1);
    state.vendedor.exprEvaluada = false;
  } else if (/^[0-9]$/.test(key)) {
    if (state.vendedor.exprEvaluada) {
      expr = key;
      state.vendedor.exprEvaluada = false;
    } else {
      expr = expr === "0" ? key : expr + key;
    }
  } else if (key === ".") {
    if (state.vendedor.exprEvaluada) {
      expr = "0.";
      state.vendedor.exprEvaluada = false;
    } else if (!expr || /[+\-*/]$/.test(expr)) {
      expr += "0.";
    } else if (puedeAgregarPunto(expr)) {
      expr += ".";
    }
  } else if (/^[+\-*/]$/.test(key)) {
    state.vendedor.exprEvaluada = false;
    if (!expr && key !== "-") return;
    if (/[+\-*/]$/.test(expr)) {
      expr = expr.slice(0, -1) + key;
    } else {
      expr += key;
    }
  }

  state.vendedor.expr = expr;
  const evalParcial = evaluarExpresion(expr);
  if (evalParcial !== null) {
    state.vendedor.subtotal = Math.max(0, evalParcial);
  }
  renderVendedor();
}

// Eventos de selección de campo
compVenta.addEventListener("click", () => {
  state.comprador.activo = "venta";
  renderComprador();
});
compPago.addEventListener("click", () => {
  state.comprador.activo = "pago";
  renderComprador();
});

vendExpr.addEventListener("click", () => {
  state.vendedor.activo = "expr";
  renderVendedor();
});
vendRecibido.addEventListener("click", () => {
  state.vendedor.activo = "recibido";
  renderVendedor();
});

// Teclados virtuales
document.querySelectorAll(".keypad--comprador .key").forEach((btn) => {
  btn.addEventListener("click", () => {
    aplicarTeclaComprador(btn.dataset.key || "", btn.dataset.action || "");
  });
});

document.querySelectorAll(".keypad--vendedor .key").forEach((btn) => {
  btn.addEventListener("click", () => {
    aplicarTeclaVendedor(btn.dataset.key || "", btn.dataset.action || "");
  });
});

// Acciones Comprador
compCalcular.addEventListener("click", () => {
  calcularCambio(state.comprador.venta, state.comprador.pago, compResultado, "Total");
});

compReiniciar.addEventListener("click", () => {
  state.comprador.venta = "";
  state.comprador.pago = "";
  state.comprador.activo = "venta";
  compResultado.classList.remove("is-error");
  compResultado.textContent = "Total: 0";
  renderComprador();
});

// Acciones Vendedor
vendReiniciar.addEventListener("click", () => {
  state.vendedor.expr = "";
  state.vendedor.subtotal = 0;
  state.vendedor.exprEvaluada = false;
  state.vendedor.recibido = "";
  state.vendedor.activo = "expr";
  vendResultado.classList.remove("is-error");
  vendResultado.textContent = "Total cambio: 0";
  renderVendedor();
});

// Soporte teclado físico (PC)
const KEY_TO_DIR = {
  ArrowLeft: "left",
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowRight: "right",
};

document.addEventListener("keydown", (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;

  const dir = KEY_TO_DIR[e.key];
  if (dir) {
    e.preventDefault();
    moverCampoConFlecha(dir);
    return;
  }

  if (state.modo === "comprador") {
    if (/^[0-9.]$/.test(e.key)) {
      e.preventDefault();
      aplicarTeclaComprador(e.key, "");
    } else if (e.key === "Backspace") {
      e.preventDefault();
      aplicarTeclaComprador("", "backspace");
    } else if (e.key === "Enter") {
      e.preventDefault();
      compCalcular.click();
    }
  } else {
    if (/^[0-9.+\-*/]$/.test(e.key)) {
      e.preventDefault();
      aplicarTeclaVendedor(e.key, "");
    } else if (e.key === "Backspace") {
      e.preventDefault();
      aplicarTeclaVendedor("", "backspace");
    } else if (e.key === "Enter" || e.key === "=") {
      e.preventDefault();
      aplicarTeclaVendedor("", "equals");
    } else if (e.key === "Escape") {
      e.preventDefault();
      aplicarTeclaVendedor("", "clear-field");
    }
  }
});

// Tabs y arranque
tabComprador.addEventListener("click", () => setTab("comprador"));
tabVendedor.addEventListener("click", () => setTab("vendedor"));

inicializarTema();
renderComprador();
renderVendedor();
