(function () {
  "use strict";

  var PREFERIDAS = ["es-419", "es-mx", "es-co", "es-us"];

  var reglasVoz = {
    limpiarTexto: function (texto) {
      var limpio = String(texto || "");
      // Elimina emojis y símbolos pictográficos comunes
      limpio = limpio.replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0F}\u{200D}]/gu, "");
      return limpio.replace(/\s+/g, " ").trim();
    },

    elegirVoz: function (voces) {
      if (!Array.isArray(voces) || voces.length === 0) {
        return null;
      }
      for (var p = 0; p < PREFERIDAS.length; p++) {
        var codigo = PREFERIDAS[p];
        for (var i = 0; i < voces.length; i++) {
          var lang = String((voces[i] && voces[i].lang) || "").toLowerCase();
          if (lang === codigo) {
            return voces[i];
          }
        }
      }
      for (var j = 0; j < voces.length; j++) {
        var langEs = String((voces[j] && voces[j].lang) || "").toLowerCase();
        if (langEs.indexOf("es-") === 0 || langEs === "es") {
          return voces[j];
        }
      }
      return null;
    },

    etiquetaBoton: function (activa) {
      return activa ? "🗣️ Voz: sí" : "🗣️ Voz: no";
    }
  };

  Mascota.agregarFuncion({
    nombre: "voz",
    reglas: reglasVoz,
    iniciar: function (M, reglas) {
      var soportaVoz = typeof window !== "undefined" &&
        "speechSynthesis" in window &&
        typeof window.SpeechSynthesisUtterance === "function";

      if (!soportaVoz) {
        M.decir("Este navegador no tiene voz disponible.");
        return;
      }

      var activa = Boolean(M.leer("vozActiva", false));
      var vozElegida = null;

      function cargarVoz() {
        vozElegida = reglas.elegirVoz(window.speechSynthesis.getVoices());
      }

      cargarVoz();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", cargarVoz);
      }

      function hablar(texto) {
        if (!activa || M.silenciada()) {
          return;
        }
        var limpio = reglas.limpiarTexto(texto);
        if (!limpio) {
          return;
        }
        if (!vozElegida) {
          cargarVoz();
        }
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        var msg = new window.SpeechSynthesisUtterance(limpio);
        msg.lang = vozElegida ? vozElegida.lang : "es-CO";
        if (vozElegida) {
          msg.voice = vozElegida;
        }
        window.speechSynthesis.speak(msg);
      }

      var boton = M.boton({
        etiqueta: reglas.etiquetaBoton(activa),
        alPulsar: function () {
          activa = !activa;
          M.guardar("vozActiva", activa);
          if (boton && typeof boton.texto === "function") {
            boton.texto(reglas.etiquetaBoton(activa));
          } else if (boton && "textContent" in boton) {
            boton.textContent = reglas.etiquetaBoton(activa);
          }
          if (!activa) {
            window.speechSynthesis.cancel();
          } else if (M.silenciada()) {
            M.decir("Voz activada, pero está en Sin sonido. Pulsa Sin sonido para escucharme.");
          } else {
            M.decir("Voz activada, Johan.");
          }
        }
      });

      M.en("dice", function (datos) {
        var texto = typeof datos === "string" ? datos : (datos && datos.texto);
        hablar(texto);
      });
    }
  });
})();
