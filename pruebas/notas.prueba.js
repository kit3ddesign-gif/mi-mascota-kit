prueba("notas: normalizarLista descarta entradas vacías o inválidas", function () {
  const r = reglasDe("notas");
  const limpia = r.normalizarLista([
    null,
    { id: "1", texto: "   " },
    { id: "2", texto: "Boquilla 0.4 mm" }
  ]);
  igual(limpia.length, 1);
  igual(limpia[0].texto, "Boquilla 0.4 mm");
});

prueba("notas: agregarNota ignora texto vacío y agrega al principio", function () {
  const r = reglasDe("notas");
  const l0 = r.agregarNota([], "   ");
  igual(l0.length, 0);

  const l1 = r.agregarNota(l0, "Primera", "n1");
  const l2 = r.agregarNota(l1, "Segunda", "n2");
  igual(l2.length, 2);
  igual(l2[0].id, "n2");
  igual(l2[1].id, "n1");
});

prueba("notas: borrarNota elimina solo la nota indicada", function () {
  const r = reglasDe("notas");
  const base = [
    { id: "a", texto: "Uno" },
    { id: "b", texto: "Dos" }
  ];
  const restantes = r.borrarNota(base, "a");
  igual(restantes.length, 1);
  igual(restantes[0].id, "b");
});

prueba("notas: fraseGuardado devuelve una frase no vacía", function () {
  const r = reglasDe("notas");
  verdadero(r.fraseGuardado(0).length > 0);
});
