/* ===== PATRÓN 3: BUILDER =====
   Construye el Pedido paso a paso. */
class PedidoBuilder {
    constructor() {
        this.cliente = "Cliente";
        this.mesa = 0;
        this.servicio = "En local";
        this.platos = [];
        this.descuentos = [];
    }

    conCliente(cliente) { this.cliente = cliente; return this; }
    enMesa(mesa) { this.mesa = mesa; return this; }
    conServicio(servicio) { this.servicio = servicio; return this; }
    agregarPlato(plato) { this.platos.push(plato); return this; }
    conDescuento(descuento) { this.descuentos.push(descuento); return this; }

    construir() {
        // Si no se activó ningún descuento, queda "Sin descuento" por defecto
        const descuentos = this.descuentos.length ? this.descuentos : [new SinDescuento()];
        return new Pedido(this.cliente, this.mesa, this.servicio, this.platos, descuentos);
    }
}
