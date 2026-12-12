prueba("memoria: detecta proyectos, preferencias y compromisos automáticamente", function () {
  const r = reglasDe("memoria");
  igual(r.detectarCategoria("Mi proyecto es KIT3D"), "proyecto");
  igual(r.detectarCategoria("Prefiero imprimir en PETG"), "preferencia");
  igual(r.detectarCategoria("Tengo que entregar el prototipo el lunes"), "compromiso");
  igual(r.detectarCategoria("Vivo en Medellín"), "dato");
});

prueba("memoria: evita duplicados sin importar mayúsculas o tildes", function () {
  const r = reglasDe("memoria");
  const r1 = r.agregarRecuerdo([], "Mi proyecto es KIT3D", null, "m1");
  igual(r1.agregado, true);

  const r2 = r.agregarRecuerdo(r1.lista, "mi proyecto es kit3d", null, "m2");
  igual(r2.agregado, false);
  igual(r2.duplicado, true);
  igual(r2.lista.length, 1);
});

prueba("memoria: extraerRecuerdos aprende frases útiles de un texto", function () {
  const r = reglasDe("memoria");
  const hallados = r.extraerRecuerdos("Hola. Mi proyecto es KIT3D. Prefiero PETG negro. Tengo que enviar cotización.");
  igual(hallados.length, 3);
  igual(hallados[0].categoria, "proyecto");
  igual(hallados[1].categoria, "preferencia");
  igual(hallados[2].categoria, "compromiso");
});

prueba("memoria: editarRecuerdo actualiza y rechaza duplicados", function () {
  const r = reglasDe("memoria");
  const base = [
    { id: "m1", categoria: "proyecto", texto: "KIT3D", creado: "2026-12-12" },
    { id: "m2", categoria: "preferencia", texto: "Prefiero PLA", creado: "2026-12-12" }
  ];
  const dup = r.editarRecuerdo(base, "m1", "prefiero pla");
  igual(dup.ok, false);
  igual(dup.motivo, "duplicado");

  const ok = r.editarRecuerdo(base, "m1", "Prefiero PETG");
  igual(ok.ok, true);
  igual(ok.lista[0].texto, "Prefiero PETG");
  igual(ok.lista[0].categoria, "preferencia");
});

prueba("memoria: olvidarRecuerdo elimina y exportarParaConversar formatea", function () {
  const r = reglasDe("memoria");
  const base = [
    { id: "m1", categoria: "proyecto", texto: "KIT3D", creado: "2026-12-12" },
    { id: "m2", categoria: "dato", texto: "Medellín", creado: "2026-12-12" }
  ];
  const queda = r.olvidarRecuerdo(base, "m1");
  igual(queda.length, 1);
  igual(queda[0].id, "m2");

  const exp = r.exportarParaConversar(queda);
  igual(exp[0], "[dato] Medellín");
});
