(function () {
  "use strict";

  var reglasDolar = {
    URL: "https://open.er-api.com/v6/latest/USD",

    extraerTasaCop: function (datos) {
      var tasa = datos && datos.rates && Number(datos.rates.COP);
      return Number.isFinite(tasa) && tasa > 0 ? tasa : null;
    },

    usdACop: function (usd, tasa) {
      var monto = Number(usd);
      if (!Number.isFinite(monto) || !Number.isFinite(tasa) || tasa <= 0) {
        return 0;
      }
      return Math.round(monto * tasa);
    },

    formatearCop: function (valor) {
      return "$ " + Math.round(Number(valor) || 0).toLocaleString("es-CO") + " COP";
    }
  };

  Mascota.agregarFuncion({
    nombre: "dolar",
    reglas: reglasDolar,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-dolar")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-dolar";
        estilo.textContent =
          ".dol-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".dol-tasa { font-size: 1.05em; font-weight: 700; }" +
          ".dol-fila { display: flex; gap: 6px; align-items: center; }" +
          ".dol-input { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".dol-btn { padding: 6px 10px; border: 1px solid #e60000; border-radius: 8px; background: #e60000; color: #ffffff; cursor: pointer; font: inherit; }" +
          ".dol-res { padding: 8px 10px; border: 1px solid #e5e7eb; border-radius: 8px; font-weight: 600; }" +
          ".dol-nota { font-size: 0.8em; opacity: 0.75; }";
        document.head.appendChild(estilo);
      }

      var tasaActual = Number(M.leer("dolarCop", 0)) || null;
      var panel = M.panel("USD → COP");
      var consultando = false;

      var contenedor = document.createElement("div");
      contenedor.className = "dol-bloque";

      var txtTasa = document.createElement("div");
      txtTasa.className = "dol-tasa";
      txtTasa.textContent = tasaActual ? "1 USD ≈ " + reglas.formatearCop(tasaActual) : "Pulsa Actualizar para ver la tasa.";

      var fila = document.createElement("div");
      fila.className = "dol-fila";

      var inputUsd = document.createElement("input");
      inputUsd.type = "number";
      inputUsd.min = "0";
      inputUsd.step = "any";
      inputUsd.value = "1";
      inputUsd.className = "dol-input";
      inputUsd.placeholder = "Monto en USD";

      var btnAct = document.createElement("button");
      btnAct.type = "button";
      btnAct.className = "dol-btn";
      btnAct.textContent = "Actualizar";

      fila.appendChild(inputUsd);
      fila.appendChild(btnAct);

      var txtRes = document.createElement("div");
      txtRes.className = "dol-res";

      var nota = document.createElement("div");
      nota.className = "dol-nota";
      nota.textContent = "Referencia gratuita vía open.er-api.com (útil para cotizar filamento y repuestos).";

      contenedor.appendChild(txtTasa);
      contenedor.appendChild(fila);
      contenedor.appendChild(txtRes);
      contenedor.appendChild(nota);
      panel.cuerpo.appendChild(contenedor);

      function pintarConversion() {
        if (!tasaActual) {
          txtRes.textContent = "Sin tasa cargada todavía.";
          return;
        }
        var cop = reglas.usdACop(inputUsd.value, tasaActual);
        txtRes.textContent = (Number(inputUsd.value) || 0) + " USD = " + reglas.formatearCop(cop);
      }

      function consultar() {
        if (consultando) return;
        consultando = true;
        btnAct.disabled = true;
        txtTasa.textContent = "Consultando tasa…";

        var controller = typeof AbortController === "function" ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;

        fetch(reglas.URL, controller ? { signal: controller.signal } : {})
          .then(function (r) {
            if (timer) clearTimeout(timer);
            if (!r.ok) throw new Error("HTTP");
            return r.json();
          })
          .then(function (datos) {
            var tasa = reglas.extraerTasaCop(datos);
            if (!tasa) throw new Error("SIN_TASA");
            tasaActual = tasa;
            M.guardar("dolarCop", tasa);
            txtTasa.textContent = "1 USD ≈ " + reglas.formatearCop(tasaActual);
            pintarConversion();
            M.decir("El dólar está cerca de " + reglas.formatearCop(tasaActual) + ", Johan.");
          })
          .catch(function () {
            if (timer) clearTimeout(timer);
            txtTasa.textContent = tasaActual
              ? "Última tasa guardada: " + reglas.formatearCop(tasaActual)
              : "No pude consultar la tasa ahora.";
          })
          .finally(function () {
            consultando = false;
            btnAct.disabled = false;
          });
      }

      M.boton({
        etiqueta: "💱 USD/COP",
        alPulsar: function () {
          var estabaOculto = panel.elemento.hidden;
          panel.alternar();
          if (estabaOculto) {
            pintarConversion();
            consultar();
          }
        }
      });

      inputUsd.addEventListener("input", pintarConversion);
      btnAct.addEventListener("click", consultar);
      pintarConversion();
    }
  });
})();
