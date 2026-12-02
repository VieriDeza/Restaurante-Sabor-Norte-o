/* ===== MODELO: Plato y sus tipos ===== */
class Plato {
    constructor(nombre, precio, descripcion) {
        this.nombre = nombre;
        this.precio = precio;
        this.descripcion = descripcion;
    }
}

class Ceviche extends Plato {
    constructor() {
        super("Ceviche", 28.0, "Pescado fresco con limón, cebolla y camote");
    }
}

class Shambar extends Plato {
    constructor() {
        super("Shambar", 15.0, "Sopa trujillana de trigo con menestras y carnes");
    }
}

class Cabrito extends Plato {
    constructor() {
        super("Cabrito con frejoles", 32.0, "Cabrito guisado con frejoles y arroz");
    }
}

class CevicheMixto extends Plato {
    constructor() {
        super("Ceviche mixto", 28.0 + 6, "Ceviche con pescado, pulpo y langostinos");
    }
}
