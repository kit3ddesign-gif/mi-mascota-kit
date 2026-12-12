prueba("clima: consejoClima recomienda paraguas si lluvia es 50% o más", function () {
  const r = reglasDe("clima");
  const msg = r.consejoClima({ lluvia: 60, max: 24, min: 15 });
  verdadero(msg.indexOf("paraguas") !== -1);
});

prueba("clima: consejoClima recomienda agua si máxima pasa de 28 °C", function () {
  const r = reglasDe("clima");
  const msg = r.consejoClima({ lluvia: 10, max: 31, min: 18 });
  verdadero(msg.indexOf("agua") !== -1);
});

prueba("clima: consejoClima recomienda abrigo si mínima es 10 °C o menos", function () {
  const r = reglasDe("clima");
  const msg = r.consejoClima({ lluvia: 10, max: 19, min: 9 });
  verdadero(msg.indexOf("abrigo") !== -1);
});

prueba("clima: consejoClima avisa buen clima si no hay alertas", function () {
  const r = reglasDe("clima");
  const msg = r.consejoClima({ lluvia: 20, max: 25, min: 15 });
  verdadero(msg.indexOf("Buen clima") !== -1);
});
