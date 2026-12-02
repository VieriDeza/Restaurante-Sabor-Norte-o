/* ===== INTERFAZ ===== */
const gestor = new GestorPedidos();

function escribirRegistro(tipo, texto) {
    const caja = document.getElementById("registro");
    const linea = document.createElement("div");
    linea.className = tipo;
    linea.textContent = texto;
    caja.appendChild(linea);
    caja.scrollTop = caja.scrollHeight;
}

// Observer: Cocina y Caja se suscriben al gestor
gestor.agregarObservador(new Cocina(escribirRegistro));
gestor.agregarObservador(new Caja(escribirRegistro));

const TOTAL_MESAS = 10;
const YAPE_NUMERO = "987654321"; // Número de Yape que sale ya puesto (cámbialo por el tuyo)
const ICONOS = { "Ceviche": "🐟", "Shambar": "🍲", "Cabrito con frejoles": "🍖", "Ceviche mixto": "🦐" };

const estado = {
    servicio: null,            // "En local" | "Para llevar"
    mesa: 0,
    cantidades: { 1: 0, 2: 0, 3: 0, 4: 0 },
    estudiante: false,         // descuento estudiante activado
    cumple: false,             // descuento cumpleaños activado
    cumplePlatos: new Set(),   // opciones de plato con descuento de cumpleaños
    cobroId: null,             // pedido que se está cobrando
    metodo: null               // "efectivo" | "yape"
};

const $ = id => document.getElementById(id);
const soles = n => "S/ " + n.toFixed(2);
const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const redondear = n => Math.round(n * 100) / 100;

function toast(texto) {
    const t = $("toast");
    t.textContent = texto;
    t.hidden = false;
    clearTimeout(toast.id);
    toast.id = setTimeout(() => { t.hidden = true; }, 3500);
}

/* ---------- Servicio ---------- */
document.querySelectorAll("#botonesServicio button").forEach(btn => {
    btn.addEventListener("click", () => {
        estado.servicio = btn.dataset.servicio;
        if (estado.servicio === "Para llevar") estado.mesa = 0;
        document.querySelectorAll("#botonesServicio button")
            .forEach(b => b.classList.toggle("activo", b === btn));
        actualizarPasos();
    });
});

function actualizarPasos() {
    const local = estado.servicio === "En local";
    $("pasoMesa").hidden = !local;
    $("numPlatos").textContent = local ? "4" : "3";
    $("numDescuento").textContent = local ? "5" : "4";
    pintarMesas();
}

/* ---------- Mesas ---------- */
function pintarMesas() {
    const cont = $("botonesMesa");
    cont.innerHTML = "";
    for (let i = 1; i <= TOTAL_MESAS; i++) {
        const b = document.createElement("button");
        b.type = "button";
        b.className = "btn-opcion btn-mesa" + (estado.mesa === i ? " activo" : "");
        b.textContent = i;
        b.addEventListener("click", () => { estado.mesa = i; pintarMesas(); });
        cont.appendChild(b);
    }
}

/* ---------- Platos con contador ---------- */
function pintarPlatos() {
    const cont = $("listaPlatos");
    cont.innerHTML = "";
    Object.keys(CARTA).forEach(op => {
        const plato = CARTA[op].crearPlato(); // Factory Method
        const fila = document.createElement("div");
        fila.className = "plato" + (estado.cantidades[op] > 0 ? " elegido" : "");
        fila.innerHTML =
            '<div class="icono">' + ICONOS[plato.nombre] + "</div>" +
            '<div class="info"><strong>' + esc(plato.nombre) + '</strong><span class="precio">' + soles(plato.precio) + "</span>" +
            "<small>" + esc(plato.descripcion) + "</small></div>" +
            '<div class="contador">' +
            '<button type="button" class="menos" aria-label="Quitar uno">−</button>' +
            '<span class="cantidad">' + estado.cantidades[op] + "</span>" +
            '<button type="button" class="mas" aria-label="Agregar uno">+</button></div>';

        const menos = fila.querySelector(".menos");
        menos.disabled = estado.cantidades[op] === 0;
        fila.querySelector(".mas").addEventListener("click", () => {
            estado.cantidades[op]++;
            pintarPlatos();
        });
        menos.addEventListener("click", () => {
            if (estado.cantidades[op] > 0) estado.cantidades[op]--; // nunca baja de 0
            if (estado.cantidades[op] === 0) estado.cumplePlatos.delete(op);
            pintarPlatos();
        });
        cont.appendChild(fila);
    });
    pintarCumpleOpciones();
    actualizarResumen();
}

/* ---------- Descuentos (botones que se activan y desactivan) ---------- */
function pintarDescuentos() {
    const cont = $("botonesDescuento");
    cont.innerHTML = "";

    const bEst = document.createElement("button");
    bEst.type = "button";
    bEst.className = "btn-opcion" + (estado.estudiante ? " activo" : "");
    bEst.textContent = "🎓 Estudiante (10%)";
    bEst.setAttribute("aria-pressed", estado.estudiante);
    bEst.addEventListener("click", () => {
        estado.estudiante = !estado.estudiante;
        pintarDescuentos();
        actualizarResumen();
    });

    const bCum = document.createElement("button");
    bCum.type = "button";
    bCum.className = "btn-opcion" + (estado.cumple ? " activo" : "");
    bCum.textContent = "🎂 Cumpleaños (15%)";
    bCum.setAttribute("aria-pressed", estado.cumple);
    bCum.addEventListener("click", () => {
        estado.cumple = !estado.cumple;
        if (!estado.cumple) estado.cumplePlatos.clear();
        pintarDescuentos();
        pintarCumpleOpciones();
        actualizarResumen();
    });

    cont.appendChild(bEst);
    cont.appendChild(bCum);
    pintarCumpleOpciones();
}

// Elegir a qué plato(s) se aplica el descuento de cumpleaños
function pintarCumpleOpciones() {
    const cont = $("cumpleOpciones");
    cont.hidden = !estado.cumple;
    if (!estado.cumple) return;

    cont.innerHTML = "";
    const pedidos = Object.keys(CARTA).filter(op => estado.cantidades[op] > 0);
    const titulo = document.createElement("p");
    titulo.className = "cumple-titulo";
    titulo.textContent = pedidos.length
        ? "¿A qué plato(s) se aplica el descuento de cumpleaños?"
        : "Primero elige los platos para escoger a cuáles se aplica.";
    cont.appendChild(titulo);

    const fila = document.createElement("div");
    fila.className = "botones";
    pedidos.forEach(op => {
        const nombre = CARTA[op].crearPlato().nombre;
        const b = document.createElement("button");
        b.type = "button";
        b.className = "chip" + (estado.cumplePlatos.has(op) ? " activo" : "");
        b.textContent = ICONOS[nombre] + " " + nombre;
        b.addEventListener("click", () => {
            estado.cumplePlatos.has(op) ? estado.cumplePlatos.delete(op) : estado.cumplePlatos.add(op);
            pintarCumpleOpciones();
            actualizarResumen();
        });
        fila.appendChild(b);
    });
    cont.appendChild(fila);
}

// Estrategias activas según los botones (Strategy)
function obtenerDescuentos() {
    const lista = [];
    if (estado.estudiante) lista.push(new DescuentoEstudiante());
    if (estado.cumple) {
        const nombres = [...estado.cumplePlatos].map(op => CARTA[op].crearPlato().nombre);
        lista.push(new DescuentoCumpleanos(nombres));
    }
    return lista;
}

function platosElegidos() {
    const lista = [];
    Object.keys(estado.cantidades).forEach(op => {
        for (let i = 0; i < estado.cantidades[op]; i++) lista.push(CARTA[op].prepararPlato());
    });
    return lista;
}

function actualizarResumen() {
    const lineas = Pedido.calcularLineas(platosElegidos(), obtenerDescuentos());
    const subtotal = lineas.reduce((s, l) => s + l.subtotal, 0);
    const desc = lineas.reduce((s, l) => s + l.descuento, 0);
    $("resSubtotal").textContent = soles(subtotal);
    $("filaDesc").hidden = desc <= 0;
    $("resDesc").textContent = "− " + soles(desc);
    $("resTotal").textContent = soles(subtotal - desc);
}

/* ---------- Registrar pedido ---------- */
function mensaje(texto, ok) {
    const m = $("mensaje");
    m.textContent = texto;
    m.className = "mensaje" + (ok ? " ok" : "");
}

$("btnRegistrar").addEventListener("click", () => {
    if (!estado.servicio) return mensaje("Elige si es en el restaurante o delivery");
    if (estado.servicio === "En local" && estado.mesa === 0) return mensaje("Elige una mesa");

    const platos = platosElegidos();
    if (platos.length === 0) return mensaje("El pedido no tiene platos");
    if (estado.cumple && estado.cumplePlatos.size === 0) {
        return mensaje("Elige a qué plato(s) se aplica el descuento de cumpleaños");
    }

    const builder = new PedidoBuilder() // Builder
        .conCliente($("cliente").value.trim() || "Cliente")
        .enMesa(estado.mesa)
        .conServicio(estado.servicio);
    obtenerDescuentos().forEach(d => builder.conDescuento(d));
    platos.forEach(p => builder.agregarPlato(p));

    const pedido = builder.construir();
    gestor.registrarPedido(pedido); // Observer notifica a Cocina
    mensaje("Pedido registrado con el número " + pedido.id, true);
    pintarPedidos();
    reiniciarFormulario();
});

function reiniciarFormulario() {
    $("cliente").value = "";
    estado.servicio = null;
    estado.mesa = 0;
    estado.cantidades = { 1: 0, 2: 0, 3: 0, 4: 0 };
    estado.estudiante = false;
    estado.cumple = false;
    estado.cumplePlatos = new Set();
    document.querySelectorAll("#botonesServicio button").forEach(b => b.classList.remove("activo"));
    actualizarPasos();
    pintarPlatos();
    pintarDescuentos();
}

/* ---------- Lista de pedidos (sin precios) ---------- */
function pintarPedidos() {
    const cont = $("listaPedidos");
    if (gestor.pedidos.length === 0) {
        cont.innerHTML = '<p class="vacio">No hay pedidos registrados</p>';
        return;
    }
    cont.innerHTML = "";
    [...gestor.pedidos].reverse().forEach(p => {
        const lugar = p.mesa > 0 ? "🪑 Mesa " + p.mesa : "🛵 Para llevar";
        const platos = p.getLineas().map(l =>
            '<li><span class="cant">' + l.cantidad + "×</span> " + ICONOS[l.plato.nombre] + " " + esc(l.plato.nombre) + "</li>"
        ).join("");

        const div = document.createElement("div");
        div.className = "pedido " + p.estado;
        div.innerHTML =
            '<div class="pedido-cab">' +
            '<div class="avatar">' + esc(p.cliente.charAt(0).toUpperCase()) + "</div>" +
            '<div class="quien"><strong>' + esc(p.cliente) + "</strong><span>Pedido #" + p.id + "</span></div>" +
            '<span class="estado ' + p.estado + '">' + p.estado + "</span></div>" +
            '<div class="lugar">' + lugar + "</div>" +
            '<ul class="platos-lista">' + platos + "</ul>";

        const acc = document.createElement("div");
        acc.className = "acciones";
        if (p.estado === "REGISTRADO") {
            acc.appendChild(crearBoton("✔ Marcar como listo", () => {
                gestor.cambiarEstado(p, "LISTO"); // Observer notifica a Caja
                abrirCobro(p.id);
                pintarPedidos();
            }));
        } else if (p.estado === "LISTO") {
            acc.appendChild(crearBoton("💰 Ir al cobro", () => abrirCobro(p.id)));
        }
        if (acc.children.length) div.appendChild(acc);
        $("listaPedidos").appendChild(div);
    });
}

function crearBoton(texto, accion) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn-opcion btn-chico";
    b.textContent = texto;
    b.addEventListener("click", accion);
    return b;
}

/* ---------- Cuenta y cobro (panel aparte, más abajo) ---------- */
function abrirCobro(id) {
    estado.cobroId = id;
    estado.metodo = null;
    pintarCobro();
    $("panelCobro").scrollIntoView({ behavior: "smooth", block: "start" });
}

function pintarCobro() {
    const panel = $("panelCobro");
    const p = gestor.buscarPedido(estado.cobroId);
    if (!p || p.estado !== "LISTO") {
        panel.hidden = true;
        return;
    }
    panel.hidden = false;

    const lugar = p.mesa > 0 ? "🪑 Mesa " + p.mesa : "🛵 Para llevar";
    const lineas = p.getLineas();
    const filas = lineas.map(l => {
        const etiquetas = l.aplicados.map(a => '<span class="etq">' + esc(a.nombre) + "</span>").join("");
        const totalCelda = l.descuento > 0
            ? '<s>' + soles(l.subtotal) + '</s><br><strong>' + soles(l.total) + "</strong>"
            : "<strong>" + soles(l.total) + "</strong>";
        return "<tr><td>" + ICONOS[l.plato.nombre] + " " + esc(l.plato.nombre) + (etiquetas ? "<br>" + etiquetas : "") + "</td>" +
            "<td>" + soles(l.plato.precio) + "</td><td>" + l.cantidad + "</td><td>" + totalCelda + "</td></tr>";
    }).join("");

    const descuentoFila = p.getDescuentoTotal() > 0
        ? '<div class="fila desc"><span>Descuentos</span><strong>− ' + soles(p.getDescuentoTotal()) + "</strong></div>"
        : "";

    panel.innerHTML =
        "<h2>Cuenta del pedido #" + p.id + "</h2>" +
        '<p class="cuenta-quien"><strong>' + esc(p.cliente) + "</strong> · " + lugar + "</p>" +
        '<div class="tabla-scroll"><table class="cuenta"><thead><tr><th>Plato</th><th>Precio</th><th>Cantidad</th><th>Total</th></tr></thead>' +
        "<tbody>" + filas + "</tbody></table></div>" +
        '<div class="resumen">' +
        '<div class="fila"><span>Subtotal</span><strong>' + soles(p.getSubtotal()) + "</strong></div>" +
        descuentoFila +
        '<div class="fila total"><span>Total a pagar</span><strong>' + soles(p.getTotal()) + "</strong></div></div>" +
        '<h3 class="pregunta">¿De qué forma pagará?</h3>' +
        '<div class="botones" id="botonesPago">' +
        '<button type="button" class="btn-opcion btn-pago" data-m="efectivo">💵 Efectivo</button>' +
        '<button type="button" class="btn-opcion btn-pago" data-m="yape">📱 Yape</button></div>' +
        '<div id="formPago"></div>';

    panel.querySelectorAll(".btn-pago").forEach(b => {
        b.addEventListener("click", () => {
            estado.metodo = b.dataset.m;
            panel.querySelectorAll(".btn-pago").forEach(x => x.classList.toggle("activo", x === b));
            pintarFormPago(p);
        });
    });
}

function pintarFormPago(p) {
    const cont = $("formPago");
    const total = redondear(p.getTotal());

    if (estado.metodo === "efectivo") {
        cont.innerHTML =
            '<div class="form-pago">' +
            '<label for="paga">¿Con cuánto paga el cliente? (S/)</label>' +
            '<input type="number" id="paga" min="0" step="0.10" placeholder="Ej: 100">' +
            '<p class="vuelto" id="vuelto">Ingresa el monto recibido</p>' +
            '<button type="button" class="btn-principal" id="btnConfirmar" disabled>✔ Pago confirmado</button></div>';
        const input = $("paga");
        const btn = $("btnConfirmar");
        input.addEventListener("input", () => {
            const paga = parseFloat(input.value);
            const v = $("vuelto");
            if (isNaN(paga)) {
                v.textContent = "Ingresa el monto recibido";
                v.className = "vuelto";
                btn.disabled = true;
            } else if (redondear(paga) >= total) {
                v.textContent = "Vuelto que debes dar: " + soles(redondear(paga - total));
                v.className = "vuelto ok";
                btn.disabled = false;
            } else {
                v.textContent = "Falta: " + soles(redondear(total - paga));
                v.className = "vuelto falta";
                btn.disabled = true;
            }
        });
        btn.addEventListener("click", () => {
            const paga = redondear(parseFloat(input.value));
            pagar(p, "Pago en efectivo recibido: " + soles(total) + " (pagó con " + soles(paga) +
                ", vuelto " + soles(redondear(paga - total)) + ")");
        });
    } else if (estado.metodo === "yape") {
        cont.innerHTML =
            '<div class="form-pago">' +
            '<label for="celular">Número de Yape</label>' +
            '<input type="text" id="celular" inputmode="numeric" maxlength="9" value="' + YAPE_NUMERO + '" readonly class="solo-lectura">' +
            '<button type="button" class="btn-principal" id="btnConfirmar">✔ Confirmar pago</button></div>';
        const input = $("celular");
        const btn = $("btnConfirmar");
        btn.disabled = input.value.length !== 9;
        input.addEventListener("input", () => {
            input.value = input.value.replace(/\D/g, "");
            btn.disabled = input.value.length !== 9;
        });
        btn.addEventListener("click", () => {
            pagar(p, "Yape enviado al número " + input.value + " por " + soles(total));
        });
    }
}

function pagar(pedido, textoLog) {
    if (pedido.estado !== "LISTO") return;
    escribirRegistro("caja", textoLog);
    gestor.cambiarEstado(pedido, "PAGADO"); // Observer notifica a Caja
    estado.cobroId = null;
    estado.metodo = null;
    pintarCobro();
    pintarPedidos();
    toast("✅ Pedido #" + pedido.id + " pagado");
}

/* ---------- Inicio ---------- */
pintarMesas();
pintarPlatos();
pintarDescuentos();
actualizarPasos();
