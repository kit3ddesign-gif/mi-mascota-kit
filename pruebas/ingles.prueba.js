prueba("ingles: extraerEntrada obtiene fonética, audio y significados", function () {
  const r = reglasDe("ingles");
  const info = r.extraerEntrada([{
    word: "tolerance",
    phonetic: "/ˈtɒl.ər.əns/",
    phonetics: [{ audio: "https://example.com/tol.mp3" }],
    meanings: [{
      partOfSpeech: "noun",
      definitions: [{ definition: "Allowable variation", example: "Tight tolerance." }]
    }]
  }]);
  igual(info.palabra, "tolerance");
  igual(info.audio, "https://example.com/tol.mp3");
  igual(info.significados.length, 1);
});
