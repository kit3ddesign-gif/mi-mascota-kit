prueba("voz: limpiarTexto quita emojis y espacios sobrantes", function () {
  const r = reglasDe("voz");
  igual(r.limpiarTexto("¡Hola! 🎉✨  todo bien ✅"), "¡Hola! todo bien");
});

prueba("voz: elegirVoz prioriza es-419, es-MX, es-CO y es-US sobre otros es-", function () {
  const r = reglasDe("voz");
  const voces = [
    { name: "Ingles", lang: "en-US" },
    { name: "Espana", lang: "es-ES" },
    { name: "Colombia", lang: "es-CO" }
  ];
  igual(r.elegirVoz(voces).name, "Colombia");

  const soloEs = [{ name: "Espana", lang: "es-ES" }];
  igual(r.elegirVoz(soloEs).name, "Espana");
  igual(r.elegirVoz([{ name: "Ingles", lang: "en-US" }]), null);
});

prueba("voz: etiquetaBoton refleja el estado activo o inactivo", function () {
  const r = reglasDe("voz");
  igual(r.etiquetaBoton(false), "🗣️ Voz: no");
  igual(r.etiquetaBoton(true), "🗣️ Voz: sí");
});
