/* ===== PATRÓN 2: STRATEGY =====
   Cada descuento es una estrategia intercambiable.
   descuentoLinea() devuelve cuánto se descuenta de una línea del pedido
   (plato + cantidad + subtotal de esa línea). */
class Descuento {
    descuentoLinea(plato, cantidad, subtotalLinea) { throw new Error("Método abstracto"); }
    getNombre() { throw new Error("Método abstracto"); }
}

class SinDescuento extends Descuento {
    descuentoLinea(plato, cantidad, subtotalLinea) { return 0; }
    getNombre() { return "Sin descuento"; }
}

// 10% a todos los platos del pedido
class DescuentoEstudiante extends Descuento {
    descuentoLinea(plato, cantidad, subtotalLinea) { return subtotalLinea * 0.10; }
    getNombre() { return "Descuento estudiante (10%)"; }
}

// 15% solo a los platos que se elijan
class DescuentoCumpleanos extends Descuento {
    constructor(nombresPlatos) {
        super();
        this.nombresPlatos = new Set(nombresPlatos);
    }
    descuentoLinea(plato, cantidad, subtotalLinea) {
        return this.nombresPlatos.has(plato.nombre) ? subtotalLinea * 0.15 : 0;
    }
    getNombre() { return "Descuento cumpleaños (15%)"; }
}
