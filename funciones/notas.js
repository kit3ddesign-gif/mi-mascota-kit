(function () {
  "use strict";

  var FRASES_GUARDADO = [
    "Anotado, Johan. No se me pierde.",
    "Guardado en la bitácora, Mono.",
    "Nota asegurada. Sigue tranquilo."
  ];

  var reglasNotas = {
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
          id: String(item.id || "n-" + i),
          texto: texto.slice(0, 200)
        });
      }
      return limpias;
    },

    agregarNota: function (lista, texto, idOpcional) {
      var limpio = String(texto || "").trim().slice(0, 200);
      if (!limpio) {
        return lista.slice();
      }
      var id = idOpcional ? String(idOpcional) : "n-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      var nueva = lista.slice();
      nueva.unshift({ id: id, texto: limpio });
      return nueva;
    },

    borrarNota: function (lista, id) {
      return lista.filter(function (n) {
        return n.id !== id;
      });
    },

    fraseGuardado: function (indice) {
      var idx = typeof indice === "number"
        ? Math.abs(Math.floor(indice)) % FRASES_GUARDADO.length
        : Math.floor(Math.random() * FRASES_GUARDADO.length);
      return FRASES_GUARDADO[idx];
    }
  };

  Mascota.agregarFuncion({
    nombre: "notas",
    reglas: reglasNotas,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-notas")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-notas";
        estilo.textContent =
          ".notas-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".notas-form { display: flex; gap: 6px; }" +
          ".notas-input { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".notas-btn { padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 8px; background: #ffffff; cursor: pointer; font: inherit; }" +
          ".notas-btn:hover { background: #f3f4f6; }" +
          ".notas-btn-principal { background: #e60000; color: #ffffff; border-color: #e60000; }" +
          ".notas-btn-principal:hover { background: #c40000; }" +
          ".notas-lista { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; }" +
          ".notas-item { display: flex; align-items: center; gap: 8px; padding: 6px 8px; border: 1px solid #e5e7eb; border-radius: 8px; }" +
          ".notas-texto { flex: 1; word-break: break-word; }" +
          ".notas-borrar { padding: 4px 8px; border: 1px solid #d1d5db; border-radius: 6px; background: #ffffff; cursor: pointer; font: inherit; }" +
          ".notas-borrar:hover { background: #fee2e2; border-color: #ef4444; }" +
          ".notas-vacio { font-size: 0.85em; opacity: 0.75; }";
        document.head.appendChild(estilo);
      }

      var notas = reglas.normalizarLista(M.leer("notas", []));
      M.guardar("notas", notas);

      var panel = M.panel("Notas");

      M.boton({
        etiqueta: "📝 Notas",
        alPulsar: function () {
          panel.alternar();
        }
      });

      var contenedor = document.createElement("div");
      contenedor.className = "notas-bloque";

      var form = document.createElement("form");
      form.className = "notas-form";

      var input = document.createElement("input");
      input.type = "text";
      input.className = "notas-input";
      input.placeholder = "Escribe una nota rápida...";
      input.maxLength = 200;

      var btnGuardar = document.createElement("button");
      btnGuardar.type = "submit";
      btnGuardar.className = "notas-btn notas-btn-principal";
      btnGuardar.textContent = "Guardar";

      form.appendChild(input);
      form.appendChild(btnGuardar);

      var listaEl = document.createElement("ul");
      listaEl.className = "notas-lista";

      var vacioEl = document.createElement("div");
      vacioEl.className = "notas-vacio";
      vacioEl.textContent = "Aún no tienes notas guardadas.";

      contenedor.appendChild(form);
      contenedor.appendChild(listaEl);
      contenedor.appendChild(vacioEl);
      panel.cuerpo.appendChild(contenedor);

      function pintar() {
        listaEl.textContent = "";
        vacioEl.hidden = notas.length > 0;

        for (var i = 0; i < notas.length; i++) {
          (function (nota) {
            var li = document.createElement("li");
            li.className = "notas-item";

            var span = document.createElement("span");
            span.className = "notas-texto";
            span.textContent = nota.texto;

            var btnBorrar = document.createElement("button");
            btnBorrar.type = "button";
            btnBorrar.className = "notas-borrar";
            btnBorrar.textContent = "Borrar";
            btnBorrar.setAttribute("aria-label", "Borrar nota");

            btnBorrar.addEventListener("click", function () {
              notas = reglas.borrarNota(notas, nota.id);
              M.guardar("notas", notas);
              pintar();
            });

            li.appendChild(span);
            li.appendChild(btnBorrar);
            listaEl.appendChild(li);
          })(notas[i]);
        }
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var texto = input.value.trim();
        if (!texto) {
          return;
        }
        notas = reglas.agregarNota(notas, texto);
        M.guardar("notas", notas);
        input.value = "";
        pintar();
        M.reaccionar("feliz", 2000);
        M.decir(reglas.fraseGuardado());
      });

      pintar();
    }
  });
})();
