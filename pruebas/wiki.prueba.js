prueba("wiki: extraerResumen devuelve título, resumen y enlace", function () {
  const r = reglasDe("wiki");
  const info = r.extraerResumen({
    title: "PETG",
    extract: "Polímero termoplástico muy usado en impresión 3D.",
    content_urls: { desktop: { page: "https://es.wikipedia.org/wiki/PETG" } }
  });
  igual(info.titulo, "PETG");
  verdadero(info.resumen.indexOf("Polímero") !== -1);
  igual(info.enlace, "https://es.wikipedia.org/wiki/PETG");
});
