(function () {
  "use strict";

  var CATEGORIAS = ["proyecto", "preferencia", "compromiso", "dato"];

  function normalizarClave(texto) {
    return String(texto || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, " ")
      .trim();
  }

  var reglasMemoria = {
    CATEGORIAS: CATEGORIAS,

    normalizarClave: normalizarClave,

    detectarCategoria: function (texto) {
      var t = normalizarClave(texto);
      if (/\b(proyecto|construyendo|desarrollando|disenando|trabajo en|creando|startup|negocio)\b/.test(t)) {
        return "proyecto";
      }
      if (/\b(prefiero|me gusta|no me gusta|favorit|encanta|odio|siempre uso)\b/.test(t)) {
        return "preferencia";
      }
      if (/\b(tengo que|debo|compromiso|entregar|manana|lunes|martes|miercoles|jueves|viernes|reunion|meta|prometo|voy a)\b/.test(t)) {
        return "compromiso";
      }
      return "dato";
    },

    extraerRecuerdos: function (texto) {
      var partes = String(texto || "")
        .split(/[\n.!?;]+/)
        .map(function (s) { return s.trim(); })
        .filter(function (s) { return s.length >= 6; });

      var hallados = [];
      var vistos = {};
      var patron = /\b(mi proyecto|estoy haciendo|estoy construyendo|trabajo en|prefiero|me gusta|no me gusta|tengo que|debo|recuerda que|mi meta|prometo|voy a)\b/i;

      for (var i = 0; i < partes.length; i++) {
        var frase = partes[i].replace(/^recuerda que\s+/i, "").trim().slice(0, 200);
        if (!frase || !patron.test(partes[i])) {
          continue;
        }
        var clave = normalizarClave(frase);
        if (vistos[clave]) {
          continue;
        }
        vistos[clave] = true;
        hallados.push({
          categoria: reglasMemoria.detectarCategoria(frase),
          texto: frase
        });
      }
      return hallados;
    },

    normalizarLista: function (guardado) {
      if (!Array.isArray(guardado)) {
        return [];
      }
      var limpias = [];
      var vistos = {};
      for (var i = 0; i < guardado.length; i++) {
        var item = guardado[i];
        if (!item || typeof item !== "object") {
          continue;
        }
        var texto = String(item.texto || "").trim().slice(0, 200);
        if (!texto) {
          continue;
        }
        var clave = normalizarClave(texto);
        if (vistos[clave]) {
          continue;
        }
        vistos[clave] = true;
        var cat = CATEGORIAS.indexOf(item.categoria) !== -1
          ? item.categoria
          : reglasMemoria.detectarCategoria(texto);
        limpias.push({
          id: String(item.id || "m-" + i),
          categoria: cat,
          texto: texto,
          creado: item.creado || ""
        });
      }
      return limpias;
    },

    agregarRecuerdo: function (lista, texto, categoriaOpcional, idOpcional) {
      var limpio = String(texto || "").trim().slice(0, 200);
      if (!limpio) {
        return { lista: lista.slice(), agregado: false, duplicado: false };
      }
      var claveNueva = normalizarClave(limpio);
      for (var i = 0; i < lista.length; i++) {
        if (normalizarClave(lista[i].texto) === claveNueva) {
          return { lista: lista.slice(), agregado: false, duplicado: true };
        }
      }
      var cat = CATEGORIAS.indexOf(categoriaOpcional) !== -1
        ? categoriaOpcional
        : reglasMemoria.detectarCategoria(limpio);
      var id = idOpcional ? String(idOpcional) : "m-" + Date.now() + "-" + Math.floor(Math.random() * 1000);
      var nueva = lista.slice();
      nueva.unshift({
        id: id,
        categoria: cat,
        texto: limpio,
        creado: new Date().toISOString().slice(0, 10)
      });
      return { lista: nueva, agregado: true, duplicado: false };
    },

    editarRecuerdo: function (lista, id, nuevoTexto, nuevaCategoria) {
      var limpio = String(nuevoTexto || "").trim().slice(0, 200);
      if (!limpio) {
        return { lista: lista.slice(), ok: false, motivo: "vacio" };
      }
      var claveNueva = normalizarClave(limpio);
      for (var i = 0; i < lista.length; i++) {
        if (lista[i].id !== id && normalizarClave(lista[i].texto) === claveNueva) {
          return { lista: lista.slice(), ok: false, motivo: "duplicado" };
        }
      }
      var actualizada = lista.map(function (item) {
        if (item.id !== id) {
          return item;
        }
        var cat = CATEGORIAS.indexOf(nuevaCategoria) !== -1
          ? nuevaCategoria
          : reglasMemoria.detectarCategoria(limpio);
        return {
          id: item.id,
          categoria: cat,
          texto: limpio,
          creado: item.creado
        };
      });
      return { lista: actualizada, ok: true, motivo: "" };
    },

    olvidarRecuerdo: function (lista, id) {
      return lista.filter(function (item) {
        return item.id !== id;
      });
    },

    filtrar: function (lista, consulta, categoria) {
      var q = normalizarClave(consulta);
      return lista.filter(function (item) {
        if (categoria && categoria !== "todos" && item.categoria !== categoria) {
          return false;
        }
        if (q && normalizarClave(item.texto).indexOf(q) === -1) {
          return false;
        }
        return true;
      });
    },

    exportarParaConversar: function (lista, maximo) {
      var limite = typeof maximo === "number" ? maximo : 30;
      return lista.slice(0, limite).map(function (item) {
        return "[" + item.categoria + "] " + item.texto;
      });
    }
  };

  Mascota.agregarFuncion({
    nombre: "memoria",
    reglas: reglasMemoria,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-memoria")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-memoria";
        estilo.textContent =
          ".mem-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".mem-fila { display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }" +
          ".mem-input, .mem-select { padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".mem-input { flex: 1; min-width: 140px; }" +
          ".mem-btn { padding: 6px 10px; border: 1px solid #d1d5db; border-radius: 8px; background: #ffffff; cursor: pointer; font: inherit; }" +
          ".mem-btn:hover { background: #f3f4f6; }" +
          ".mem-btn-principal { background: #e60000; color: #ffffff; border-color: #e60000; }" +
          ".mem-btn-principal:hover { background: #c40000; }" +
          ".mem-lista { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 6px; max-height: 280px; overflow-y: auto; }" +
          ".mem-item { display: flex; flex-direction: column; gap: 6px; padding: 8px; border: 1px solid #e5e7eb; border-radius: 8px; }" +
          ".mem-cabecera { display: flex; align-items: center; justify-content: space-between; gap: 6px; }" +
          ".mem-tag { font-size: 0.75em; font-weight: 600; text-transform: uppercase; padding: 2px 6px; border-radius: 4px; background: #f3f4f6; }" +
          ".mem-texto { word-break: break-word; }" +
          ".mem-acciones { display: flex; gap: 6px; }" +
          ".mem-vacio, .mem-nota { font-size: 0.85em; opacity: 0.75; }";
        document.head.appendChild(estilo);
      }

      var recuerdos = reglas.normalizarLista(M.leer("memoria", []));
      var filtroTexto = "";
      var filtroCat = "todos";

      function persistir() {
        M.guardar("memoria", recuerdos);
        // Sincroniza con conversar.js para recuperar recuerdos en futuras conversaciones
        M.guardar("recuerdos", reglas.exportarParaConversar(recuerdos, 30));
      }

      persistir();

      var panel = M.panel("Memoria");

      M.boton({
        etiqueta: "🧠 Memoria",
        alPulsar: function () {
          panel.alternar();
        }
      });

      var contenedor = document.createElement("div");
      contenedor.className = "mem-bloque";

      // Formulario para guardar o aprender automáticamente
      var form = document.createElement("form");
      form.className = "mem-fila";

      var inputNuevo = document.createElement("input");
      inputNuevo.type = "text";
      inputNuevo.className = "mem-input";
      inputNuevo.placeholder = "Ej: Mi proyecto es KIT3D / Prefiero PLA...";
      inputNuevo.maxLength = 200;

      var selectCat = document.createElement("select");
      selectCat.className = "mem-select";
      var optAuto = document.createElement("option");
      optAuto.value = "auto";
      optAuto.textContent = "Auto";
      selectCat.appendChild(optAuto);
      for (var c = 0; c < CATEGORIAS.length; c++) {
        var opt = document.createElement("option");
        opt.value = CATEGORIAS[c];
        opt.textContent = CATEGORIAS[c];
        selectCat.appendChild(opt);
      }

      var btnGuardar = document.createElement("button");
      btnGuardar.type = "submit";
      btnGuardar.className = "mem-btn mem-btn-principal";
      btnGuardar.textContent = "Recordar";

      form.appendChild(inputNuevo);
      form.appendChild(selectCat);
      form.appendChild(btnGuardar);

      // Barra de búsqueda y filtro
      var filaFiltro = document.createElement("div");
      filaFiltro.className = "mem-fila";

      var inputBuscar = document.createElement("input");
      inputBuscar.type = "search";
      inputBuscar.className = "mem-input";
      inputBuscar.placeholder = "Consultar recuerdos...";

      var selectFiltro = document.createElement("select");
      selectFiltro.className = "mem-select";
      var optTodos = document.createElement("option");
      optTodos.value = "todos";
      optTodos.textContent = "Todos";
      selectFiltro.appendChild(optTodos);
      for (var f = 0; f < CATEGORIAS.length; f++) {
        var optF = document.createElement("option");
        optF.value = CATEGORIAS[f];
        optF.textContent = CATEGORIAS[f];
        selectFiltro.appendChild(optF);
      }

      filaFiltro.appendChild(inputBuscar);
      filaFiltro.appendChild(selectFiltro);

      var listaEl = document.createElement("ul");
      listaEl.className = "mem-lista";

      var vacioEl = document.createElement("div");
      vacioEl.className = "mem-vacio";
      vacioEl.textContent = "Sin recuerdos todavía.";

      var nota = document.createElement("div");
      nota.className = "mem-nota";
      nota.textContent = "Todo se guarda localmente en tu navegador y se comparte con Conversar.";

      contenedor.appendChild(form);
      contenedor.appendChild(filaFiltro);
      contenedor.appendChild(listaEl);
      contenedor.appendChild(vacioEl);
      contenedor.appendChild(nota);
      panel.cuerpo.appendChild(contenedor);

      function pintar() {
        listaEl.textContent = "";
        var visibles = reglas.filtrar(recuerdos, filtroTexto, filtroCat);
        vacioEl.hidden = visibles.length > 0;

        for (var i = 0; i < visibles.length; i++) {
          (function (item) {
            var li = document.createElement("li");
            li.className = "mem-item";

            var cab = document.createElement("div");
            cab.className = "mem-cabecera";

            var tag = document.createElement("span");
            tag.className = "mem-tag";
            tag.textContent = item.categoria;

            var acciones = document.createElement("div");
            acciones.className = "mem-acciones";

            var btnEditar = document.createElement("button");
            btnEditar.type = "button";
            btnEditar.className = "mem-btn";
            btnEditar.textContent = "Editar";

            var btnOlvidar = document.createElement("button");
            btnOlvidar.type = "button";
            btnOlvidar.className = "mem-btn";
            btnOlvidar.textContent = "Olvidar";

            acciones.appendChild(btnEditar);
            acciones.appendChild(btnOlvidar);
            cab.appendChild(tag);
            cab.appendChild(acciones);

            var txt = document.createElement("div");
            txt.className = "mem-texto";
            txt.textContent = item.texto;

            btnOlvidar.addEventListener("click", function () {
              recuerdos = reglas.olvidarRecuerdo(recuerdos, item.id);
              persistir();
              pintar();
              M.decir("Recuerdo olvidado, Johan.");
            });

            btnEditar.addEventListener("click", function () {
              var editForm = document.createElement("form");
              editForm.className = "mem-fila";

              var editInput = document.createElement("input");
              editInput.type = "text";
              editInput.className = "mem-input";
              editInput.value = item.texto;
              editInput.maxLength = 200;

              var btnOk = document.createElement("button");
              btnOk.type = "submit";
              btnOk.className = "mem-btn mem-btn-principal";
              btnOk.textContent = "Guardar";

              var btnCancel = document.createElement("button");
              btnCancel.type = "button";
              btnCancel.className = "mem-btn";
              btnCancel.textContent = "Cancelar";

              editForm.appendChild(editInput);
              editForm.appendChild(btnOk);
              editForm.appendChild(btnCancel);

              txt.textContent = "";
              txt.appendChild(editForm);
              editInput.focus();

              btnCancel.addEventListener("click", pintar);
              editForm.addEventListener("submit", function (e) {
                e.preventDefault();
                var res = reglas.editarRecuerdo(recuerdos, item.id, editInput.value, "auto");
                if (!res.ok) {
                  M.decir(res.motivo === "duplicado"
                    ? "Ese recuerdo ya existe, Johan."
                    : "El recuerdo no puede quedar vacío.");
                  return;
                }
                recuerdos = res.lista;
                persistir();
                pintar();
                M.decir("Recuerdo actualizado.");
              });
            });

            li.appendChild(cab);
            li.appendChild(txt);
            listaEl.appendChild(li);
          })(visibles[i]);
        }
      }

      function aprenderDeTexto(texto) {
        var extraidos = reglas.extraerRecuerdos(texto);
        var agregados = 0;
        for (var i = 0; i < extraidos.length; i++) {
          var res = reglas.agregarRecuerdo(recuerdos, extraidos[i].texto, extraidos[i].categoria);
          if (res.agregado) {
            recuerdos = res.lista;
            agregados++;
          }
        }
        if (agregados > 0) {
          persistir();
          pintar();
        }
        return agregados;
      }

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var texto = inputNuevo.value.trim();
        if (!texto) {
          return;
        }
        var cat = selectCat.value === "auto" ? null : selectCat.value;
        var res = reglas.agregarRecuerdo(recuerdos, texto, cat);
        if (res.duplicado) {
          M.decir("Ya tenía ese recuerdo guardado, Mono.");
          return;
        }
        if (res.agregado) {
          recuerdos = res.lista;
          persistir();
          inputNuevo.value = "";
          pintar();
          M.reaccionar("feliz", 2000);
          M.decir("Recuerdo guardado en " + recuerdos[0].categoria + ", Johan.");
        }
      });

      inputBuscar.addEventListener("input", function () {
        filtroTexto = inputBuscar.value;
        pintar();
      });

      selectFiltro.addEventListener("change", function () {
        filtroCat = selectFiltro.value;
        pintar();
      });

      M.en("memoria:aprender", function (texto) {
        aprenderDeTexto(texto);
      });

      pintar();
    }
  });
})();
