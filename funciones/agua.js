(function () {
  "use strict";

  var reglasAgua = {
    claveDia: function (fecha) {
      var d = fecha instanceof Date ? fecha : new Date();
      var anio = d.getFullYear();
      var mes = String(d.getMonth() + 1).padStart(2, "0");
      var dia = String(d.getDate()).padStart(2, "0");
      return anio + "-" + mes + "-" + dia;
    },

    estadoInicial: function (hoy) {
      return {
        dia: hoy,
        vasos: 0,
        meta: 8,
        intervaloMin: 45
      };
    },

    normalizarEstado: function (guardado, hoy) {
      var base = reglasAgua.estadoInicial(hoy);
      if (!guardado || typeof guardado !== "object") {
        return base;
      }

      var meta = Number(guardado.meta);
      if (!Number.isFinite(meta) || meta < 1 || meta > 20) {
        meta = base.meta;
      } else {
        meta = Math.round(meta);
      }

      var intervalo = Number(guardado.intervaloMin);
      if (!Number.isFinite(intervalo) || intervalo < 15 || intervalo > 180) {
        intervalo = base.intervaloMin;
      } else {
        intervalo = Math.round(intervalo);
      }

      var vasos = 0;
      if (guardado.dia === hoy) {
        var v = Number(guardado.vasos);
        if (Number.isFinite(v) && v >= 0) {
          vasos = Math.min(30, Math.round(v));
        }
      }

      return {
        dia: hoy,
        vasos: vasos,
        meta: meta,
        intervaloMin: intervalo
      };
    },

    sumarVaso: function (estado) {
      return {
        dia: estado.dia,
        vasos: Math.min(30, estado.vasos + 1),
        meta: estado.meta,
        intervaloMin: estado.intervaloMin
      };
    },

    restarVaso: function (estado) {
      return {
        dia: estado.dia,
        vasos: Math.max(0, estado.vasos - 1),
        meta: estado.meta,
        intervaloMin: estado.intervaloMin
      };
    },

    ajustarMeta: function (estado, delta) {
      var nuevaMeta = Math.max(1, Math.min(20, estado.meta + delta));
      return {
        dia: estado.dia,
        vasos: estado.vasos,
        meta: nuevaMeta,
        intervaloMin: estado.intervaloMin
      };
    },

    porcentaje: function (estado) {
      if (!estado.meta || estado.meta <= 0) {
        return 0;
      }
      return Math.min(100, Math.round((estado.vasos / estado.meta) * 100));
    },

    mensajeVaso: function (estado) {
      if (estado.vasos === estado.meta) {
        return "Meta de agua cumplida, Mono. Sacudo las aletas por ti.";
      }
      if (estado.vasos > estado.meta) {
        return "Vaso " + estado.vasos + ", Johan. Hidratación a tope.";
      }
      return "Vaso " + estado.vasos + " de " + estado.meta + ", Johan. Bien hidratado.";
    },

    mensajeRecordatorio: function (estado) {
      if (estado.vasos >= estado.meta) {
        return "Mono, revisa tu postura y suelta un momento los hombros.";
      }
      return "Mono, toma un sorbo de agua y suelta un momento los hombros.";
    }
  };

  Mascota.agregarFuncion({
    nombre: "agua",
    reglas: reglasAgua,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-agua")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-agua";
        estilo.textContent =
          ".agua-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".agua-resumen { font-size: 1.05em; font-weight: 600; }" +
          ".agua-barra { width: 100%; height: 10px; background: #e5e7eb; border-radius: 999px; overflow: hidden; }" +
          ".agua-relleno { height: 100%; background: #e60000; width: 0%; transition: width 0.2s ease; }" +
          ".agua-fila { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }" +
          ".agua-btn { padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 8px; background: #ffffff; cursor: pointer; font: inherit; }" +
          ".agua-btn:hover { background: #f3f4f6; }" +
          ".agua-btn-principal { background: #e60000; color: #ffffff; border-color: #e60000; }" +
          ".agua-btn-principal:hover { background: #c40000; }" +
          ".agua-nota { font-size: 0.85em; opacity: 0.8; }";
        document.head.appendChild(estilo);
      }

      var hoy = reglas.claveDia(new Date());
      var estado = reglas.normalizarEstado(M.leer("agua", null), hoy);
      M.guardar("agua", estado);

      var temporizador = null;
      var panel = M.panel("Agua y pausas");

      M.boton({
        etiqueta: "Agua",
        alPulsar: function () {
          panel.alternar();
        }
      });

      var contenedor = document.createElement("div");
      contenedor.className = "agua-bloque";

      var resumen = document.createElement("div");
      resumen.className = "agua-resumen";

      var barra = document.createElement("div");
      barra.className = "agua-barra";
      var relleno = document.createElement("div");
      relleno.className = "agua-relleno";
      barra.appendChild(relleno);

      var filaAcciones = document.createElement("div");
      filaAcciones.className = "agua-fila";

      var btnSumar = document.createElement("button");
      btnSumar.type = "button";
      btnSumar.className = "agua-btn agua-btn-principal";
      btnSumar.textContent = "+1 vaso";

      var btnRestar = document.createElement("button");
      btnRestar.type = "button";
      btnRestar.className = "agua-btn";
      btnRestar.textContent = "-1";

      var btnReiniciar = document.createElement("button");
      btnReiniciar.type = "button";
      btnReiniciar.className = "agua-btn";
      btnReiniciar.textContent = "Reiniciar hoy";

      filaAcciones.appendChild(btnSumar);
      filaAcciones.appendChild(btnRestar);
      filaAcciones.appendChild(btnReiniciar);

      var filaMeta = document.createElement("div");
      filaMeta.className = "agua-fila";

      var btnMetaMenos = document.createElement("button");
      btnMetaMenos.type = "button";
      btnMetaMenos.className = "agua-btn";
      btnMetaMenos.textContent = "- meta";

      var txtMeta = document.createElement("span");

      var btnMetaMas = document.createElement("button");
      btnMetaMas.type = "button";
      btnMetaMas.className = "agua-btn";
      btnMetaMas.textContent = "+ meta";

      filaMeta.appendChild(btnMetaMenos);
      filaMeta.appendChild(txtMeta);
      filaMeta.appendChild(btnMetaMas);

      var filaRecordatorio = document.createElement("div");
      filaRecordatorio.className = "agua-fila";

      var btnRecordatorio = document.createElement("button");
      btnRecordatorio.type = "button";
      btnRecordatorio.className = "agua-btn";

      var btnProbarAviso = document.createElement("button");
      btnProbarAviso.type = "button";
      btnProbarAviso.className = "agua-btn";
      btnProbarAviso.textContent = "Probar aviso";

      filaRecordatorio.appendChild(btnRecordatorio);
      filaRecordatorio.appendChild(btnProbarAviso);

      var nota = document.createElement("div");
      nota.className = "agua-nota";
      nota.textContent = "El contador se reinicia solo cada día y los avisos solo salen si los activas.";

      contenedor.appendChild(resumen);
      contenedor.appendChild(barra);
      contenedor.appendChild(filaAcciones);
      contenedor.appendChild(filaMeta);
      contenedor.appendChild(filaRecordatorio);
      contenedor.appendChild(nota);
      panel.cuerpo.appendChild(contenedor);

      function asegurarDiaActual() {
        var diaActual = reglas.claveDia(new Date());
        if (estado.dia !== diaActual) {
          estado = reglas.normalizarEstado(estado, diaActual);
          M.guardar("agua", estado);
        }
      }

      function pintar() {
        var pct = reglas.porcentaje(estado);
        resumen.textContent = estado.vasos + " / " + estado.meta + " vasos (" + pct + "%)";
        relleno.style.width = pct + "%";
        txtMeta.textContent = "Meta: " + estado.meta;
        btnRecordatorio.textContent = temporizador
          ? "Desactivar recordatorio (" + estado.intervaloMin + " min)"
          : "Activar recordatorio (" + estado.intervaloMin + " min)";
      }

      btnSumar.addEventListener("click", function () {
        asegurarDiaActual();
        estado = reglas.sumarVaso(estado);
        M.guardar("agua", estado);
        pintar();
        M.decir(reglas.mensajeVaso(estado));
        M.reaccionar("feliz", 2000);
        M.sonar(estado.vasos === estado.meta ? "fin" : "toque");
      });

      btnRestar.addEventListener("click", function () {
        asegurarDiaActual();
        estado = reglas.restarVaso(estado);
        M.guardar("agua", estado);
        pintar();
      });

      btnReiniciar.addEventListener("click", function () {
        estado = reglas.estadoInicial(reglas.claveDia(new Date()));
        M.guardar("agua", estado);
        pintar();
        M.decir("Contador de agua en cero, Johan.");
      });

      btnMetaMenos.addEventListener("click", function () {
        estado = reglas.ajustarMeta(estado, -1);
        M.guardar("agua", estado);
        pintar();
      });

      btnMetaMas.addEventListener("click", function () {
        estado = reglas.ajustarMeta(estado, 1);
        M.guardar("agua", estado);
        pintar();
      });

      btnRecordatorio.addEventListener("click", function () {
        if (temporizador) {
          clearInterval(temporizador);
          temporizador = null;
          M.decir("Recordatorios de agua pausados, Mono.");
        } else {
          temporizador = setInterval(function () {
            asegurarDiaActual();
            pintar();
            if (!M.estaDormida()) {
              M.decir(reglas.mensajeRecordatorio(estado));
            }
          }, estado.intervaloMin * 60000);
          M.decir("Te avisaré cada " + estado.intervaloMin + " minutos, Johan.");
        }
        pintar();
      });

      btnProbarAviso.addEventListener("click", function () {
        asegurarDiaActual();
        M.decir(reglas.mensajeRecordatorio(estado));
        M.sonar("aviso");
      });

      pintar();
    }
  });
})();
