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

    elegirVoz: function (voces, nombreGuardado) {
      if (!Array.isArray(voces) || voces.length === 0) {
        return null;
      }
      if (nombreGuardado) {
        for (var n = 0; n < voces.length; n++) {
          if (voces[n] && voces[n].name === nombreGuardado) {
            return voces[n];
          }
        }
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

      if (!document.getElementById("kit-estilo-voz")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-voz";
        estilo.textContent =
          ".voz-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".voz-campo { display: flex; flex-direction: column; gap: 4px; font-size: 0.9em; }" +
          ".voz-select { padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".voz-btn { padding: 6px 10px; border: 1px solid #e60000; border-radius: 8px; background: #e60000; color: #ffffff; cursor: pointer; font: inherit; }";
        document.head.appendChild(estilo);
      }

      var activa = Boolean(M.leer("vozActiva", false));
      var nombreGuardado = String(M.leer("vozNombre", "") || "");
      var tono = Number(M.leer("vozTono", 1.1));
      if (!Number.isFinite(tono) || tono < 0.6 || tono > 1.6) tono = 1.1;
      var velocidad = Number(M.leer("vozVelocidad", 1.05));
      if (!Number.isFinite(velocidad) || velocidad < 0.7 || velocidad > 1.4) velocidad = 1.05;

      var vozElegida = null;
      var googleTtsActivo = false;
      var audioActual = null;
      var vozGoogle = String(M.leer("vozGoogle", "es-US-Neural2-B") || "es-US-Neural2-B");

      if (typeof window !== "undefined" && /^https?:$/.test(window.location.protocol)) {
        window.fetch("/api/voz")
          .then(function (r) { return r.ok ? r.json() : null; })
          .then(function (d) {
            if (d && d.ok && d.configurado) {
              googleTtsActivo = true;
            }
          })
          .catch(function () {});
      }

      var panel = M.panel("Ajustar voz");
      var bloque = document.createElement("div");
      bloque.className = "voz-bloque";

      var campoVoz = document.createElement("label");
      campoVoz.className = "voz-campo";
      campoVoz.textContent = "Voz en español:";
      var selectVoz = document.createElement("select");
      selectVoz.className = "voz-select";
      campoVoz.appendChild(selectVoz);

      var campoTono = document.createElement("label");
      campoTono.className = "voz-campo";
      var txtTono = document.createElement("span");
      txtTono.textContent = "Tono: " + tono.toFixed(2);
      var rangeTono = document.createElement("input");
      rangeTono.type = "range";
      rangeTono.min = "0.6";
      rangeTono.max = "1.6";
      rangeTono.step = "0.05";
      rangeTono.value = String(tono);
      campoTono.appendChild(txtTono);
      campoTono.appendChild(rangeTono);

      var campoVel = document.createElement("label");
      campoVel.className = "voz-campo";
      var txtVel = document.createElement("span");
      txtVel.textContent = "Velocidad: " + velocidad.toFixed(2);
      var rangeVel = document.createElement("input");
      rangeVel.type = "range";
      rangeVel.min = "0.7";
      rangeVel.max = "1.4";
      rangeVel.step = "0.05";
      rangeVel.value = String(velocidad);
      campoVel.appendChild(txtVel);
      campoVel.appendChild(rangeVel);

      var btnProbar = document.createElement("button");
      btnProbar.type = "button";
      btnProbar.className = "voz-btn";
      btnProbar.textContent = "Probar voz";

      bloque.appendChild(campoVoz);
      bloque.appendChild(campoTono);
      bloque.appendChild(campoVel);
      bloque.appendChild(btnProbar);
      panel.cuerpo.appendChild(bloque);

      function cargarVoces() {
        var todas = window.speechSynthesis.getVoices() || [];
        var enEspanol = todas.filter(function (v) {
          var l = String(v.lang || "").toLowerCase();
          return l.indexOf("es-") === 0 || l === "es";
        });
        var lista = enEspanol.length > 0 ? enEspanol : todas;
        vozElegida = reglas.elegirVoz(todas, nombreGuardado);

        selectVoz.textContent = "";
        for (var i = 0; i < lista.length; i++) {
          var opt = document.createElement("option");
          opt.value = lista[i].name;
          opt.textContent = lista[i].name + " (" + lista[i].lang + ")";
          if (vozElegida && lista[i].name === vozElegida.name) {
            opt.selected = true;
          }
          selectVoz.appendChild(opt);
        }
      }

      cargarVoces();
      if (typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", cargarVoces);
      }

      function hablarNativo(limpio) {
        if (!vozElegida) {
          cargarVoces();
        }
        if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
          window.speechSynthesis.cancel();
        }
        var msg = new window.SpeechSynthesisUtterance(limpio);
        msg.lang = vozElegida ? vozElegida.lang : "es-CO";
        msg.pitch = tono;
        msg.rate = velocidad;
        if (vozElegida) {
          msg.voice = vozElegida;
        }
        window.speechSynthesis.speak(msg);
      }

      function detenerTodo() {
        if (audioActual) {
          try { audioActual.pause(); } catch (e) {}
          audioActual = null;
        }
        if (window.speechSynthesis && (window.speechSynthesis.speaking || window.speechSynthesis.pending)) {
          window.speechSynthesis.cancel();
        }
      }

      function hablar(texto, forzar) {
        if ((!activa && !forzar) || M.silenciada()) {
          return;
        }
        var limpio = reglas.limpiarTexto(texto);
        if (!limpio) {
          return;
        }
        detenerTodo();

        if (googleTtsActivo) {
          window.fetch("/api/voz", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              texto: limpio,
              voz: vozGoogle,
              velocidad: velocidad,
              tono: tono
            })
          })
            .then(function (r) { return r.ok ? r.json() : null; })
            .then(function (d) {
              if (d && d.ok && d.audioContent) {
                audioActual = new Audio("data:audio/mp3;base64," + d.audioContent);
                audioActual.play().catch(function () { hablarNativo(limpio); });
              } else {
                hablarNativo(limpio);
              }
            })
            .catch(function () {
              hablarNativo(limpio);
            });
          return;
        }

        hablarNativo(limpio);
      }

      selectVoz.addEventListener("change", function () {
        nombreGuardado = selectVoz.value;
        M.guardar("vozNombre", nombreGuardado);
        cargarVoces();
      });

      rangeTono.addEventListener("input", function () {
        tono = Number(rangeTono.value);
        txtTono.textContent = "Tono: " + tono.toFixed(2);
        M.guardar("vozTono", tono);
      });

      rangeVel.addEventListener("input", function () {
        velocidad = Number(rangeVel.value);
        txtVel.textContent = "Velocidad: " + velocidad.toFixed(2);
        M.guardar("vozVelocidad", velocidad);
      });

      btnProbar.addEventListener("click", function () {
        if (M.silenciada()) {
          M.decir("Activa Con sonido para escuchar la prueba.");
          return;
        }
        hablar("Hola Johan, así suena mi nueva voz.", true);
      });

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

      M.boton({
        etiqueta: "🎛️ Tono",
        alPulsar: function () {
          cargarVoces();
          panel.alternar();
        }
      });

      M.en("dice", function (datos) {
        var texto = typeof datos === "string" ? datos : (datos && datos.texto);
        hablar(texto, false);
      });
    }
  });
})();
