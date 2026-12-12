prueba("saludo: de 5 a 11 dice Buenos días (bordes 5 y 11)", function () {
  const r = reglasDe("saludo");
  igual(r.saludoSegunHora(5), "Buenos días");
  igual(r.saludoSegunHora(11), "Buenos días");
});

prueba("saludo: de 12 a 18 dice Buenas tardes (bordes 12 y 18)", function () {
  const r = reglasDe("saludo");
  igual(r.saludoSegunHora(12), "Buenas tardes");
  igual(r.saludoSegunHora(18), "Buenas tardes");
});

prueba("saludo: de 19 a 4 dice Buenas noches (bordes 19, 23, 0 y 4)", function () {
  const r = reglasDe("saludo");
  igual(r.saludoSegunHora(19), "Buenas noches");
  igual(r.saludoSegunHora(23), "Buenas noches");
  igual(r.saludoSegunHora(0), "Buenas noches");
  igual(r.saludoSegunHora(4), "Buenas noches");
});

prueba("saludo: una hora que no existe (24 o -1) dice Hola", function () {
  const r = reglasDe("saludo");
  igual(r.saludoSegunHora(24), "Hola");
  igual(r.saludoSegunHora(-1), "Hola");
});
