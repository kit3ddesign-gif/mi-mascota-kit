(function () {
  "use strict";

  var FRASES_CELEBRACION = [
    "Una menos, Johan. Así se avanza.",
    "Tarea liquidada, Mono. Buen ritmo.",
    "¡Hecha! Sacudo las aletas por ti.",
    "Punto para ti, Johan. ¿Cuál sigue?"
  ];

  var reglasTareas = {
    normalizarLista: function (guardado) {
      if (!Array.isArray(guardado)) {
        return [];
      }
      var limpias = [];
      for (var i = 0; i < guardado.length; i++) {
        var item = guardado[i];
        if (!item || typeof item !== "object") {
          continue;
        }
        var texto = String(item.texto || "").trim();
        if (!texto) {
          continue;
        }
        limpias.push({
          id: String(item.id || "t-" + i),
          texto: texto.slice(0, 120),
          hecha: Boolean(item.hecha)
        });
      }
      return limpias;
    },

    agregarTarea: function (lista, texto, idOpcional) {
      var limpio = String(texto || "").trim().slice(0, 120);
      if (!limpio) {
        return lista.slice();
      }
      var id = idOpcional ? String(idOpcional) : "t-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      var nueva = lista.slice();
      nueva.push({ id: id, texto: limpio, hecha: false });
      return nueva;
    },

    alternarTarea: function (lista, id) {
      return lista.map(function (t) {
        if (t.id !== id) {
          return t;
        }
        return { id: t.id, texto: t.texto, hecha: !t.hecha };
      });
    },

    quitarHechas: function (lista) {
      return lista.filter(function (t) {
        return !t.hecha;
      });
    },

    contarHechas: function (lista) {
      var total = 0;
      for (var i = 0; i < lista.length; i++) {
        if (lista[i].hecha) {
          total++;
        }
      }
      return total;
    },

    fraseCelebracion: function (indice) {
      var idx = typeof indice === "number"
        ? Math.abs(Math.floor(indice)) % FRASES_CELEBRACION.length
        : Math.floor(Math.random() * FRASES_CELEBRACION.length);
      return FRASES_CELEBRACION[idx];
    }
  };

  Mascota.agregarFuncion({
    nombre: "tareas",
    reglas: reglasTareas,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-tareas")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-tareas";
        estilo.textContent =
          ".tareas-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".tareas-form { display: flex; gap: 6px; }" +
          ".tareas-input { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".tareas-btn { padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 8px; background: #ffffff; cursor: pointer; font: inherit; }" +
          ".tareas-btn:hover { background: #f3f4f6; }" +
          ".tareas-btn-principal { background: #e60000; color: #ffffff; border-color: #e60000; }" +
          ".tareas-btn-principal:hover { background: #c40000; }" +
          ".tareas-lista { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }" +
          ".tareas-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: 1px solid #e5e7eb; border-radius: 8px; }" +
          ".tareas-item.hecha .tareas-texto { text-decoration: line-through; opacity: 0.6; }" +
          ".tareas-texto { flex: 1; word-break: break-word; }" +
          ".tareas-vacio { font-size: 0.85em; opacity: 0.75; }";
        document.head.appendChild(estilo);
      }

      var tareas = reglas.normalizarLista(M.leer("tareas", []));
      M.guardar("tareas", tareas);

      var panel = M.panel("Tareas");

      M.boton({
        etiqueta: "✅ Tareas",
        alPulsar: function () {
          panel.alternar();
        }
      });

      var contenedor = document.createElement("div");
      contenedor.className = "tareas-bloque";

      var form = document.createElement("form");
      form.className = "tareas-form";

      var input = document.createElement("input");
      input.type = "text";
      input.className = "tareas-input";
      input.placeholder = "Escribe una tarea...";
      input.maxLength = 120;

      var btnAgregar = document.createElement("button");
      btnAgregar.type = "submit";
      btnAgregar.className = "tareas-btn tareas-btn-principal";
      btnAgregar.textContent = "Agregar";

      form.appendChild(input);
      form.appendChild(btnAgregar);

      var listaEl = document.createElement("ul");
      listaEl.className = "tareas-lista";

      var vacioEl = document.createElement("div");
      vacioEl.className = "tareas-vacio";
      vacioEl.textContent = "No hay tareas pendientes.";

      var btnLimpiar = document.createElement("button");
      btnLimpiar.type = "button";
      btnLimpiar.className = "tareas-btn";
      btnLimpiar.textContent = "Quitar las hechas";

      contenedor.appendChild(form);
      contenedor.appendChild(listaEl);
      contenedor.appendChild(vacioEl);
      contenedor.appendChild(btnLimpiar);
      panel.cuerpo.appendChild(contenedor);

      function pintar() {
        listaEl.textContent = "";
        vacioEl.hidden = tareas.length > 0;
        btnLimpiar.hidden = reglas.contarHechas(tareas) === 0;

        for (var i = 0; i < tareas.length; i++) {
          (function (tarea) {
            var li = document.createElement("li");
            li.className = "tareas-item" + (tarea.hecha ? " hecha" : "");

            var check = document.createElement("input");
            check.type = "checkbox";
            check.checked = tarea.hecha;
            check.setAttribute("aria-label", "Marcar " + tarea.texto);

            var span = document.createElement("span");
            span.className = "tareas-texto";
            span.textContent = tarea.texto;

            check.addEventListener("change", function () {
              var antesHecha = tarea.hecha;
              tareas = reglas.alternarTarea(tareas, tarea.id);
              M.guardar("tareas", tareas);
              pintar();
              if (!antesHecha) {
                M.reaccionar("feliz", 2000);
                M.sonar("fin");
                M.decir(reglas.fraseCelebracion());
              }
            });

            li.appendChild(check);
            li.appendChild(span);
            listaEl.appendChild(li);
          })(tareas[i]);
        }
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var texto = input.value.trim();
        if (!texto) {
          return;
        }
        tareas = reglas.agregarTarea(tareas, texto);
        M.guardar("tareas", tareas);
        input.value = "";
        pintar();
      });

      btnLimpiar.addEventListener("click", function () {
        tareas = reglas.quitarHechas(tareas);
        M.guardar("tareas", tareas);
        pintar();
      });

      pintar();
    }
  });
})();
