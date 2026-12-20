const tabComprador = document.getElementById("tab-comprador");
const tabVendedor = document.getElementById("tab-vendedor");
const panelComprador = document.getElementById("panel-comprador");
const panelVendedor = document.getElementById("panel-vendedor");
const themeToggle = document.getElementById("theme-toggle");

const compVenta = document.getElementById("comp-venta");
const compPago = document.getElementById("comp-pago");
const compCalcular = document.getElementById("comp-calcular");
const compReiniciar = document.getElementById("comp-reiniciar");
const compResultado = document.getElementById("comp-resultado");

const vendVenta = document.getElementById("vend-venta");
const vendRecibido = document.getElementById("vend-recibido");
const vendDenominaciones = document.getElementById("vend-denominaciones");
const btnBilletes = document.getElementById("btn-billetes");
const btnRecibido = document.getElementById("btn-recibido");
const btnMonedas = document.getElementById("btn-monedas");
const vendTotalDenom = document.getElementById("vend-total-denom");
const vendCalcular = document.getElementById("vend-calcular");
const vendReiniciar = document.getElementById("vend-reiniciar");
const vendResultado = document.getElementById("vend-resultado");

const THEME_KEY = "asistente_cambio_tema";
let tipoActual = "Billetes";
let recibidoSincronizado = true;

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
  return Number.isInteger(n) ? String(n) : n.toFixed(2);
}

function setTab(modo) {
  const esComp = modo === "comprador";
  tabComprador.classList.toggle("is-active", esComp);
  tabVendedor.classList.toggle("is-active", !esComp);
  panelComprador.classList.toggle("is-active", esComp);
  panelVendedor.classList.toggle("is-active", !esComp);
}

function prepararPrefijo(tipo) {
  tipoActual = tipo;
  const lineas = vendDenominaciones.value.split("\n");
  const ultima = (lineas[lineas.length - 1] || "").trim();

  if (!ultima || ultima.endsWith("de")) {
    lineas[lineas.length - 1] = `${tipo} de `;
    vendDenominaciones.value = lineas.join("\n");
  } else if (/^(Billetes|Monedas)\s+de\s*$/i.test(ultima)) {
    lineas[lineas.length - 1] = `${tipo} de `;
    vendDenominaciones.value = lineas.join("\n");
  } else {
    vendDenominaciones.value = `${vendDenominaciones.value.trimEnd()}\n${tipo} de `;
  }
  vendDenominaciones.focus();
}

function parsearLinea(linea) {
  const match = linea.match(
    /^(Billetes|Monedas)\s+de\s*([0-9]+(?:\.[0-9]+)?)(?:,\s*recibidos\s*([0-9]+))?/i
  );
  if (!match) return null;

  const tipo = match[1].toLowerCase() === "monedas" ? "Monedas" : "Billetes";
  const valor = parseFloat(match[2]);
  const cantidad = match[3] ? parseInt(match[3], 10) : null;
  if (!(valor > 0)) return null;

  return { tipo, valor, cantidad };
}

function confirmarRecibido() {
  const lineas = vendDenominaciones.value.split("\n");
  const idx = lineas.length - 1;
  const raw = (lineas[idx] || "").trim();

  if (!raw) {
    prepararPrefijo(tipoActual);
    return;
  }

  const extraQtyMatch = raw.match(
    /^(?:(Billetes|Monedas)\s+de\s*)?([0-9]+(?:\.[0-9]+)?)(?:[\s,]+([0-9]+))?$/i
  );

  let tipo = tipoActual;
  let valor = 0;
  let cantidad = 1;

  if (extraQtyMatch) {
    if (extraQtyMatch[1]) {
      tipo = extraQtyMatch[1].toLowerCase() === "monedas" ? "Monedas" : "Billetes";
    }
    valor = parseFloat(extraQtyMatch[2]);
    cantidad = extraQtyMatch[3] ? Math.max(1, parseInt(extraQtyMatch[3], 10)) : 1;
  } else {
    const parsed = parsearLinea(raw);
    if (!parsed) return;
    tipo = parsed.tipo;
    valor = parsed.valor;
    cantidad = parsed.cantidad ?? 1;
  }

  if (!(valor > 0)) return;

  const subtotal = Number((valor * cantidad).toFixed(2));
  lineas[idx] = `${tipo} de ${fmtNum(valor)}, recibidos ${cantidad}, total denominaciones ${fmtNum(subtotal)}`;
  vendDenominaciones.value = lineas.join("\n");

  recalcularDenominaciones();
}

function recalcularDenominaciones() {
  const lineas = vendDenominaciones.value.split("\n");
  let total = 0;

  for (const l of lineas) {
    const m = l.match(/total denominaciones\s*([0-9]+(?:\.[0-9]+)?)/i);
    if (m) {
      total += parseFloat(m[1]) || 0;
    } else {
      const p = parsearLinea(l);
      if (p && p.cantidad) total += p.valor * p.cantidad;
    }
  }

  total = Number(total.toFixed(2));
  vendTotalDenom.textContent = `Total denominaciones: ${fmtNum(total)}`;

  if (total > 0 && (recibidoSincronizado || !vendRecibido.value)) {
    vendRecibido.value = fmtNum(total);
    recibidoSincronizado = true;
  }
}

function mostrarCambio(ventaEl, pagoEl, outEl) {
  const venta = parseFloat(ventaEl.value);
  const pago = parseFloat(pagoEl.value);

  outEl.classList.remove("is-error");
  if (Number.isNaN(venta) || Number.isNaN(pago)) {
    outEl.textContent = "Total: 0";
    return;
  }

  const diff = Number((pago - venta).toFixed(2));
  if (diff < 0) {
    outEl.classList.add("is-error");
    outEl.textContent = `Faltan: ${fmtNum(Math.abs(diff))}`;
    return;
  }

  outEl.textContent = `Total: ${fmtNum(diff)}`;
}

inicializarTema();

tabComprador.addEventListener("click", () => setTab("comprador"));
tabVendedor.addEventListener("click", () => setTab("vendedor"));

compCalcular.addEventListener("click", () => mostrarCambio(compVenta, compPago, compResultado));
compReiniciar.addEventListener("click", () => {
  compVenta.value = "";
  compPago.value = "";
  compResultado.classList.remove("is-error");
  compResultado.textContent = "Total: 0";
});

btnBilletes.addEventListener("click", () => prepararPrefijo("Billetes"));
btnMonedas.addEventListener("click", () => prepararPrefijo("Monedas"));
btnRecibido.addEventListener("click", confirmarRecibido);

vendRecibido.addEventListener("input", () => {
  recibidoSincronizado = false;
});
vendDenominaciones.addEventListener("input", recalcularDenominaciones);

vendCalcular.addEventListener("click", () => {
  recalcularDenominaciones();
  mostrarCambio(vendVenta, vendRecibido, vendResultado);
});

vendReiniciar.addEventListener("click", () => {
  vendVenta.value = "";
  vendRecibido.value = "";
  vendDenominaciones.value = "";
  recibidoSincronizado = true;
  vendTotalDenom.textContent = "Total denominaciones: 0";
  vendResultado.classList.remove("is-error");
  vendResultado.textContent = "Total: 0";
});
