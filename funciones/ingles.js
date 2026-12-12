(function () {
  "use strict";

  var reglasIngles = {
    urlPalabra: function (palabra) {
      return "https://api.dictionaryapi.dev/api/v2/entries/en/" +
        encodeURIComponent(String(palabra || "").trim().toLowerCase());
    },

    urlTraducirEsEn: function (palabra) {
      return "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(String(palabra || "").trim()) +
        "&langpair=es|en";
    },

    extraerTraduccion: function (datos) {
      var txt = datos && datos.responseData && datos.responseData.translatedText;
      if (!txt || typeof txt !== "string") return "";
      return txt.trim().replace(/[.,!?]+$/, "");
    },

    extraerEntrada: function (datos) {
      if (!Array.isArray(datos) || datos.length === 0) {
        return null;
      }
      var e = datos[0];
      var fonetica = e.phonetic || "";
      var audio = "";
      if (Array.isArray(e.phonetics)) {
        for (var i = 0; i < e.phonetics.length; i++) {
          if (!fonetica && e.phonetics[i].text) fonetica = e.phonetics[i].text;
          if (!audio && e.phonetics[i].audio) audio = e.phonetics[i].audio;
        }
      }
      var significados = [];
      if (Array.isArray(e.meanings)) {
        for (var m = 0; m < e.meanings.length && significados.length < 3; m++) {
          var mean = e.meanings[m];
          var def = mean.definitions && mean.definitions[0];
          if (def && def.definition) {
            significados.push({
              tipo: mean.partOfSpeech || "",
              definicion: def.definition,
              ejemplo: def.example || ""
            });
          }
        }
      }
      return {
        palabra: e.word || "",
        fonetica: fonetica,
        audio: audio,
        significados: significados
      };
    }
  };

  Mascota.agregarFuncion({
    nombre: "ingles",
    reglas: reglasIngles,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-ingles")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-ingles";
        estilo.textContent =
          ".ing-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".ing-form { display: flex; gap: 6px; }" +
          ".ing-input { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".ing-btn { padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 8px; background: #ffffff; cursor: pointer; font: inherit; }" +
          ".ing-btn-principal { background: #e60000; color: #ffffff; border-color: #e60000; }" +
          ".ing-res { padding: 8px 10px; border: 1px solid #e5e7eb; border-radius: 8px; display: flex; flex-direction: column; gap: 6px; }" +
          ".ing-head { display: flex; align-items: center; justify-content: space-between; gap: 8px; }" +
          ".ing-word { font-weight: 700; font-size: 1.05em; }" +
          ".ing-fon { font-size: 0.85em; opacity: 0.75; }" +
          ".ing-def { font-size: 0.9em; }" +
          ".ing-ej { font-size: 0.85em; font-style: italic; opacity: 0.8; }";
        document.head.appendChild(estilo);
      }

      var panel = M.panel("Inglés");
      var consultando = false;

      M.boton({
        etiqueta: "🇬🇧 Inglés",
        alPulsar: function () {
          panel.alternar();
        }
      });

      var contenedor = document.createElement("div");
      contenedor.className = "ing-bloque";

      var form = document.createElement("form");
      form.className = "ing-form";

      var input = document.createElement("input");
      input.type = "text";
      input.className = "ing-input";
      input.placeholder = "Palabra en inglés o español (ej. boquilla)";

      var btn = document.createElement("button");
      btn.type = "submit";
      btn.className = "ing-btn ing-btn-principal";
      btn.textContent = "Buscar";

      form.appendChild(input);
      form.appendChild(btn);

      var res = document.createElement("div");
      res.className = "ing-res";
      res.textContent = "Escribe una palabra en inglés o español para traducirla, ver su definición y escuchar la pronunciación.";

      contenedor.appendChild(form);
      contenedor.appendChild(res);
      panel.cuerpo.appendChild(contenedor);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var palabra = input.value.trim();
        if (!palabra || consultando) return;
        consultando = true;
        btn.disabled = true;
        res.textContent = "Buscando…";

        var controller = typeof AbortController === "function" ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;

        var signalOpt = controller ? { signal: controller.signal } : {};
        var origenEsp = null;

        function buscarDiccionario(terminoEn) {
          return fetch(reglas.urlPalabra(terminoEn), signalOpt).then(function (r) {
            if (!r.ok) {
              var err = new Error(r.status === 404 ? "NO_ENCONTRADA" : "HTTP");
              throw err;
            }
            return r.json();
          });
        }

        buscarDiccionario(palabra)
          .catch(function (err) {
            if (!err || err.message !== "NO_ENCONTRADA") {
              throw err;
            }
            // Si no existe en inglés, traduce español -> inglés y vuelve a buscar
            return fetch(reglas.urlTraducirEsEn(palabra), signalOpt)
              .then(function (r) {
                if (!r.ok) throw new Error("HTTP");
                return r.json();
              })
              .then(function (tradDatos) {
                var traducida = reglas.extraerTraduccion(tradDatos);
                if (!traducida || traducida.toLowerCase() === palabra.toLowerCase()) {
                  throw new Error("NO_ENCONTRADA");
                }
                origenEsp = { original: palabra, traducida: traducida };
                return buscarDiccionario(traducida).catch(function () {
                  // Si es una frase traducida sin entrada exacta de diccionario, muestra al menos la traducción
                  return [{ word: traducida, phonetic: "", phonetics: [], meanings: [] }];
                });
              });
          })
          .then(function (datos) {
            if (timer) clearTimeout(timer);
            var info = reglas.extraerEntrada(datos);
            if (!info) throw new Error("NO_ENCONTRADA");

            res.textContent = "";
            if (origenEsp) {
              var badge = document.createElement("div");
              badge.className = "ing-fon";
              badge.textContent = "Español → Inglés: " + origenEsp.original + " → " + origenEsp.traducida;
              res.appendChild(badge);
            }
            var head = document.createElement("div");
            head.className = "ing-head";

            var titleWrap = document.createElement("div");
            var w = document.createElement("span");
            w.className = "ing-word";
            w.textContent = info.palabra + " ";
            var f = document.createElement("span");
            f.className = "ing-fon";
            f.textContent = info.fonetica;
            titleWrap.appendChild(w);
            titleWrap.appendChild(f);
            head.appendChild(titleWrap);

            if (info.audio) {
              var btnAudio = document.createElement("button");
              btnAudio.type = "button";
              btnAudio.className = "ing-btn";
              btnAudio.textContent = "🔊 Escuchar";
              btnAudio.addEventListener("click", function () {
                new Audio(info.audio).play().catch(function () {});
              });
              head.appendChild(btnAudio);
            }
            res.appendChild(head);

            for (var i = 0; i < info.significados.length; i++) {
              var s = info.significados[i];
              var p = document.createElement("div");
              p.className = "ing-def";
              p.textContent = (s.tipo ? "(" + s.tipo + ") " : "") + s.definicion;
              res.appendChild(p);
              if (s.ejemplo) {
                var ej = document.createElement("div");
                ej.className = "ing-ej";
                ej.textContent = "Ej: \"" + s.ejemplo + "\"";
                res.appendChild(ej);
              }
            }
            M.decir("Palabra lista, Johan: " + info.palabra + ".");
          })
          .catch(function (err) {
            if (timer) clearTimeout(timer);
            if (err && err.message === "NO_ENCONTRADA") {
              res.textContent = "No encontré \"" + palabra + "\" en el diccionario.";
              M.decir("No encontré esa palabra en inglés, Johan.");
            } else {
              res.textContent = "No pude consultar el diccionario ahora.";
              M.decir("Sin conexión al diccionario, Johan.");
            }
          })
          .finally(function () {
            consultando = false;
            btn.disabled = false;
          });
      });
    }
  });
})();
