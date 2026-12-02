/* ===== PATRÓN 4: OBSERVER =====
   El gestor notifica a Cocina y Caja cuando un pedido cambia. */
class GestorPedidos {
    constructor() {
        this.pedidos = [];
        this.observadores = [];
    }

    agregarObservador(o) { this.observadores.push(o); }
    quitarObservador(o) { this.observadores = this.observadores.filter(x => x !== o); }

    notificar(pedido) {
        this.observadores.forEach(o => o.actualizar(pedido));
    }

    registrarPedido(pedido) {
        this.pedidos.push(pedido);
        this.notificar(pedido);
    }

    cambiarEstado(pedido, estado) {
        pedido.estado = estado;
        this.notificar(pedido);
    }

    buscarPedido(id) {
        return this.pedidos.find(p => p.id === id) || null;
    }
}

class Cocina {
    constructor(escribir) { this.escribir = escribir; }

    actualizar(pedido) {
        if (pedido.estado === "REGISTRADO") {
            const donde = pedido.mesa > 0 ? "la mesa " + pedido.mesa : "llevar";
            this.escribir("cocina", "[COCINA] Nuevo pedido #" + pedido.id + " para " + donde +
                " con " + pedido.platos.length + " plato(s)");
        }
    }
}

class Caja {
    constructor(escribir) { this.escribir = escribir; }

    actualizar(pedido) {
        if (pedido.estado === "LISTO") {
            this.escribir("caja", "[CAJA] El pedido #" + pedido.id +
                " está listo, total a cobrar: S/ " + pedido.getTotal().toFixed(2));
        } else if (pedido.estado === "PAGADO") {
            this.escribir("caja", "[CAJA] El pedido #" + pedido.id + " ya fue pagado");
        }
    }
}
