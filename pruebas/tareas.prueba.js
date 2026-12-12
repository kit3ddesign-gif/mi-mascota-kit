prueba("tareas: normalizarLista descarta entradas vacías o inválidas", function () {
  const r = reglasDe("tareas");
  const limpia = r.normalizarLista([
    null,
    { id: "1", texto: "   ", hecha: false },
    { id: "2", texto: "Revisar STL", hecha: true }
  ]);
  igual(limpia.length, 1);
  igual(limpia[0].texto, "Revisar STL");
  igual(limpia[0].hecha, true);
});

prueba("tareas: agregarTarea ignora texto vacío y agrega tarea nueva sin marcar", function () {
  const r = reglasDe("tareas");
  const l0 = r.agregarTarea([], "   ");
  igual(l0.length, 0);

  const l1 = r.agregarTarea(l0, "Cotizar pieza", "t1");
  igual(l1.length, 1);
  igual(l1[0].id, "t1");
  igual(l1[0].texto, "Cotizar pieza");
  igual(l1[0].hecha, false);
});

prueba("tareas: alternarTarea marca y desmarca solo la tarea indicada", function () {
  const r = reglasDe("tareas");
  const base = [
    { id: "a", texto: "Uno", hecha: false },
    { id: "b", texto: "Dos", hecha: false }
  ];
  const marcadas = r.alternarTarea(base, "a");
  igual(marcadas[0].hecha, true);
  igual(marcadas[1].hecha, false);
  igual(r.contarHechas(marcadas), 1);
});

prueba("tareas: quitarHechas borra solo las completadas", function () {
  const r = reglasDe("tareas");
  const base = [
    { id: "a", texto: "Uno", hecha: true },
    { id: "b", texto: "Dos", hecha: false }
  ];
  const restantes = r.quitarHechas(base);
  igual(restantes.length, 1);
  igual(restantes[0].id, "b");
});

prueba("tareas: fraseCelebracion devuelve una frase no vacía", function () {
  const r = reglasDe("tareas");
  verdadero(r.fraseCelebracion(0).length > 0);
});
