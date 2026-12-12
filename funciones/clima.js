(function () {
  "use strict";

  var reglasClima = {
    urlGeocoding: function (ciudad) {
      return "https://geocoding-api.open-meteo.com/v1/search?name=" +
        encodeURIComponent(String(ciudad || "").trim()) +
        "&count=1&language=es";
    },

    urlPronostico: function (lat, lon) {
      return "https://api.open-meteo.com/v1/forecast?latitude=" +
        encodeURIComponent(lat) +
        "&longitude=" +
        encodeURIComponent(lon) +
        "&current=temperature_2m&daily=precipitation_probability_max,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=1";
    },

    consejoClima: function (datos) {
      var lluvia = Number(datos && datos.lluvia);
      var max = Number(datos && datos.max);
      var min = Number(datos && datos.min);
      var consejos = [];

      if (Number.isFinite(lluvia) && lluvia >= 50) {
        consejos.push("lleva paraguas (" + Math.round(lluvia) + "% de lluvia)");
      }
      if (Number.isFinite(max) && max > 28) {
        consejos.push("lleva agua, hará calor (" + Math.round(max) + " °C)");
      }
      if (Number.isFinite(min) && min <= 10) {
        consejos.push("lleva abrigo, baja a " + Math.round(min) + " °C");
      }

      if (consejos.length === 0) {
        return "Buen clima hoy, Johan. Puedes salir tranquilo.";
      }
      return "Ojo con el clima, Johan: " + consejos.join(" y ") + ".";
    }
  };

  Mascota.agregarFuncion({
    nombre: "clima",
    reglas: reglasClima,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-clima")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-clima";
        estilo.textContent =
          ".clima-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".clima-form { display: flex; gap: 6px; }" +
          ".clima-input { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".clima-btn { padding: 6px 10px; border: 1px solid #e60000; border-radius: 8px; background: #e60000; color: #ffffff; cursor: pointer; font: inherit; }" +
          ".clima-btn:hover { background: #c40000; }" +
          ".clima-btn:disabled { opacity: 0.6; cursor: wait; }" +
          ".clima-resultado { padding: 8px 10px; border: 1px solid #e5e7eb; border-radius: 8px; display: flex; flex-direction: column; gap: 4px; }" +
          ".clima-ciudad { font-weight: 600; }" +
          ".clima-credito { font-size: 0.8em; opacity: 0.75; }" +
          ".clima-credito a { color: inherit; }";
        document.head.appendChild(estilo);
      }

      var ultimaCiudad = String(M.leer("climaCiudad", "") || "");
      var panel = M.panel("Clima");
      var consultando = false;

      var contenedor = document.createElement("div");
      contenedor.className = "clima-bloque";

      var form = document.createElement("form");
      form.className = "clima-form";

      var input = document.createElement("input");
      input.type = "text";
      input.className = "clima-input";
      input.placeholder = "Tu ciudad";
      input.value = ultimaCiudad;

      var btnVer = document.createElement("button");
      btnVer.type = "submit";
      btnVer.className = "clima-btn";
      btnVer.textContent = "Ver";

      form.appendChild(input);
      form.appendChild(btnVer);

      var resultado = document.createElement("div");
      resultado.className = "clima-resultado";
      resultado.textContent = "Escribe tu ciudad y pulsa Ver.";

      var credito = document.createElement("div");
      credito.className = "clima-credito";
      credito.appendChild(document.createTextNode("Datos: "));
      var enlace = document.createElement("a");
      enlace.href = "https://open-meteo.com/";
      enlace.target = "_blank";
      enlace.rel = "noopener noreferrer";
      enlace.textContent = "Open-Meteo.com";
      credito.appendChild(enlace);
      credito.appendChild(document.createTextNode(" (CC BY 4.0)"));

      contenedor.appendChild(form);
      contenedor.appendChild(resultado);
      contenedor.appendChild(credito);
      panel.cuerpo.appendChild(contenedor);

      function fetchConTiempo(url, ms) {
        var controller = typeof AbortController === "function" ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, ms) : null;
        var opciones = controller ? { signal: controller.signal } : {};
        return fetch(url, opciones).then(function (resp) {
          if (timer) clearTimeout(timer);
          if (!resp.ok) {
            throw new Error("HTTP " + resp.status);
          }
          return resp.json();
        }).catch(function (err) {
          if (timer) clearTimeout(timer);
          throw err;
        });
      }

      function mostrarMensaje(texto) {
        resultado.textContent = texto;
      }

      function consultar(ciudadRaw) {
        var ciudad = String(ciudadRaw || "").trim();
        if (!ciudad || consultando) {
          return;
        }
        consultando = true;
        btnVer.disabled = true;
        mostrarMensaje("Buscando…");

        fetchConTiempo(reglas.urlGeocoding(ciudad), 8000)
          .then(function (geo) {
            if (!geo || !Array.isArray(geo.results) || geo.results.length === 0) {
              var err = new Error("NO_ENCONTRADA");
              err.codigo = "NO_ENCONTRADA";
              throw err;
            }
            var lugar = geo.results[0];
            ultimaCiudad = lugar.name;
            input.value = ultimaCiudad;
            M.guardar("climaCiudad", ultimaCiudad);

            return fetchConTiempo(reglas.urlPronostico(lugar.latitude, lugar.longitude), 8000)
              .then(function (pron) {
                return { lugar: lugar, pron: pron };
              });
          })
          .then(function (paquete) {
            var lugar = paquete.lugar;
            var pron = paquete.pron;
            var actual = pron.current && pron.current.temperature_2m;
            var max = pron.daily && pron.daily.temperature_2m_max && pron.daily.temperature_2m_max[0];
            var min = pron.daily && pron.daily.temperature_2m_min && pron.daily.temperature_2m_min[0];
            var lluvia = pron.daily && pron.daily.precipitation_probability_max && pron.daily.precipitation_probability_max[0];

            resultado.textContent = "";
            var titulo = document.createElement("div");
            titulo.className = "clima-ciudad";
            titulo.textContent = lugar.name + (lugar.country ? ", " + lugar.country : "");

            var lineaTemp = document.createElement("div");
            lineaTemp.textContent = "Ahora: " + actual + " °C (mín " + min + " °C / máx " + max + " °C)";

            var lineaLluvia = document.createElement("div");
            lineaLluvia.textContent = "Probabilidad de lluvia: " + lluvia + "%";

            resultado.appendChild(titulo);
            resultado.appendChild(lineaTemp);
            resultado.appendChild(lineaLluvia);

            M.decir(reglas.consejoClima({ lluvia: lluvia, max: max, min: min }));
          })
          .catch(function (err) {
            if (err && err.codigo === "NO_ENCONTRADA") {
              mostrarMensaje("No encontré la ciudad \"" + ciudad + "\".");
              M.decir("No encontré esa ciudad, Johan. Revisa el nombre.");
            } else {
              mostrarMensaje("No pude consultar el clima ahora.");
              M.decir("No pude ver el clima, Johan. Revisa tu conexión.");
            }
          })
          .finally(function () {
            consultando = false;
            btnVer.disabled = false;
          });
      }

      M.boton({
        etiqueta: "🌦️ Clima",
        alPulsar: function () {
          var estabaOculto = panel.elemento.hidden;
          panel.alternar();
          if (estabaOculto && ultimaCiudad) {
            consultar(ultimaCiudad);
          }
        }
      });

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        consultar(input.value);
      });
    }
  });
})();
