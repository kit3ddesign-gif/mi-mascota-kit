prueba("dolar: extraerTasaCop y usdACop calculan conversión en COP", function () {
  const r = reglasDe("dolar");
  igual(r.extraerTasaCop({ rates: { COP: 4200 } }), 4200);
  igual(r.usdACop(10, 4200), 42000);
  igual(r.extraerTasaCop({}), null);
});
