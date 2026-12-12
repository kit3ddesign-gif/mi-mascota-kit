prueba("agua: estado inicial arranca en cero con meta 8", function () {
  const r = reglasDe("agua");
  const e = r.estadoInicial("2026-12-11");
  igual(e.dia, "2026-12-11");
  igual(e.vasos, 0);
  igual(e.meta, 8);
});

prueba("agua: sumar y restar vasos respeta los límites", function () {
  const r = reglasDe("agua");
  const e0 = r.estadoInicial("2026-12-11");
  igual(r.restarVaso(e0).vasos, 0);

  const e1 = r.sumarVaso(e0);
  igual(e1.vasos, 1);

  const tope = { dia: "2026-12-11", vasos: 30, meta: 8, intervaloMin: 45 };
  igual(r.sumarVaso(tope).vasos, 30);
});

prueba("agua: al cambiar de día reinicia vasos y conserva la meta", function () {
  const r = reglasDe("agua");
  const ayer = { dia: "2026-12-10", vasos: 6, meta: 10, intervaloMin: 30 };
  const hoy = r.normalizarEstado(ayer, "2026-12-11");
  igual(hoy.dia, "2026-12-11");
  igual(hoy.vasos, 0);
  igual(hoy.meta, 10);
  igual(hoy.intervaloMin, 30);
});

prueba("agua: ajustarMeta respeta 1..20 y porcentaje llega máximo a 100", function () {
  const r = reglasDe("agua");
  const base = { dia: "2026-12-11", vasos: 10, meta: 8, intervaloMin: 45 };
  igual(r.porcentaje(base), 100);
  igual(r.ajustarMeta(base, -10).meta, 1);
  igual(r.ajustarMeta(base, 50).meta, 20);
});

prueba("agua: mensajeVaso celebra cuando se alcanza la meta", function () {
  const r = reglasDe("agua");
  const cumplido = { dia: "2026-12-11", vasos: 8, meta: 8, intervaloMin: 45 };
  verdadero(r.mensajeVaso(cumplido).indexOf("Meta de agua cumplida") !== -1);
});
