/* ===== PATRÓN 1: FACTORY METHOD =====
   Cada creador sabe fabricar un tipo de plato. */
class CreadorPlato {
    crearPlato() {
        throw new Error("Método abstracto: crearPlato()");
    }

    // Método plantilla: usa el factory method
    prepararPlato() {
        return this.crearPlato();
    }
}

class CreadorCeviche extends CreadorPlato {
    crearPlato() { return new Ceviche(); }
}

class CreadorShambar extends CreadorPlato {
    crearPlato() { return new Shambar(); }
}

class CreadorCabrito extends CreadorPlato {
    crearPlato() { return new Cabrito(); }
}

class CreadorCevicheMixto extends CreadorPlato {
    crearPlato() { return new CevicheMixto(); }
}

// Carta: opción -> creador
const CARTA = {
    1: new CreadorCeviche(),
    2: new CreadorShambar(),
    3: new CreadorCabrito(),
    4: new CreadorCevicheMixto()
};
