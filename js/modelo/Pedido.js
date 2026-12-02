/* ===== MODELO: Pedido ===== */
class Pedido {
    static contador = 0;

    constructor(cliente, mesa, servicio, platos, descuentos) {
        Pedido.contador++;
        this.id = Pedido.contador;
        this.cliente = cliente;
        this.mesa = mesa;          // 0 = sin mesa (para llevar)
        this.servicio = servicio;  // "En local" | "Para llevar"
        this.platos = [...platos];
        this.descuentos = [...descuentos]; // lista de estrategias (Strategy)
        this.estado = "REGISTRADO";
    }

    // Agrupa los platos iguales y aplica los descuentos a cada línea
    static calcularLineas(platos, descuentos) {
        const mapa = new Map();
        platos.forEach(p => {
            if (!mapa.has(p.nombre)) mapa.set(p.nombre, { plato: p, cantidad: 0 });
            mapa.get(p.nombre).cantidad++;
        });
        return [...mapa.values()].map(l => {
            const subtotal = l.plato.precio * l.cantidad;
            const aplicados = descuentos
                .map(d => ({ nombre: d.getNombre(), monto: d.descuentoLinea(l.plato, l.cantidad, subtotal) }))
                .filter(x => x.monto > 0);
            const descuento = aplicados.reduce((s, x) => s + x.monto, 0);
            return { plato: l.plato, cantidad: l.cantidad, subtotal, aplicados, descuento, total: subtotal - descuento };
        });
    }

    getLineas() { return Pedido.calcularLineas(this.platos, this.descuentos); }
    getSubtotal() { return this.getLineas().reduce((s, l) => s + l.subtotal, 0); }
    getDescuentoTotal() { return this.getLineas().reduce((s, l) => s + l.descuento, 0); }
    getTotal() { return this.getLineas().reduce((s, l) => s + l.total, 0); }
}
