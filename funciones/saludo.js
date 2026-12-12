(function () {
  "use strict";

  var reglasSaludo = {
    saludoSegunHora: function (hora) {
      if (typeof hora !== "number" || !Number.isFinite(hora) || hora < 0 || hora > 23) {
        return "Hola";
      }
      if (hora >= 5 && hora <= 11) {
        return "Buenos días";
      }
      if (hora >= 12 && hora <= 18) {
        return "Buenas tardes";
      }
      return "Buenas noches";
    }
  };

  Mascota.agregarFuncion({
    nombre: "saludo",
    reglas: reglasSaludo,
    iniciar: function (M, reglas) {
      var horaActual = new Date().getHours();
      var saludo = reglas.saludoSegunHora(horaActual);
      setTimeout(function () {
        M.decir(saludo + ", Johan.");
      }, 900);
    }
  });
})();
