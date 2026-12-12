(function () {
  "use strict";

  var reglasWiki = {
    urlBusqueda: function (termino) {
      return "https://es.wikipedia.org/w/api.php?action=query&list=search&srsearch=" +
        encodeURIComponent(String(termino || "").trim()) +
        "&srlimit=1&format=json&origin=*";
    },

    urlResumen: function (termino) {
      var limpio = String(termino || "").trim().replace(/\s+/g, "_");
      return "https://es.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(limpio);
    },

    extraerResumen: function (datos) {
      if (!datos || !datos.extract) {
        return null;
      }
      return {
        titulo: datos.title || "",
        resumen: String(datos.extract).slice(0, 420),
        enlace: (datos.content_urls && datos.content_urls.desktop && datos.content_urls.desktop.page) || ""
      };
    }
  };

  Mascota.agregarFuncion({
    nombre: "wiki",
    reglas: reglasWiki,
    iniciar: function (M, reglas) {
      if (!document.getElementById("kit-estilo-wiki")) {
        var estilo = document.createElement("style");
        estilo.id = "kit-estilo-wiki";
        estilo.textContent =
          ".wiki-bloque { display: flex; flex-direction: column; gap: 10px; font-family: inherit; }" +
          ".wiki-form { display: flex; gap: 6px; }" +
          ".wiki-input { flex: 1; padding: 6px 8px; border: 1px solid #d1d5db; border-radius: 8px; font: inherit; }" +
          ".wiki-btn { padding: 6px 10px; border: 1px solid #e60000; border-radius: 8px; background: #e60000; color: #ffffff; cursor: pointer; font: inherit; }" +
          ".wiki-res { padding: 8px 10px; border: 1px solid #e5e7eb; border-radius: 8px; display: flex; flex-direction: column; gap: 6px; }" +
          ".wiki-titulo { font-weight: 700; }" +
          ".wiki-texto { font-size: 0.9em; line-height: 1.4; }" +
          ".wiki-link { font-size: 0.85em; }";
        document.head.appendChild(estilo);
      }

      var panel = M.panel("Wiki técnica");
      var consultando = false;

      M.boton({
        etiqueta: "📚 Wiki",
        alPulsar: function () {
          panel.alternar();
        }
      });

      var contenedor = document.createElement("div");
      contenedor.className = "wiki-bloque";

      var form = document.createElement("form");
      form.className = "wiki-form";

      var input = document.createElement("input");
      input.type = "text";
      input.className = "wiki-input";
      input.placeholder = "Ej: PETG, SolidWorks, ABS...";

      var btn = document.createElement("button");
      btn.type = "submit";
      btn.className = "wiki-btn";
      btn.textContent = "Ver";

      form.appendChild(input);
      form.appendChild(btn);

      var res = document.createElement("div");
      res.className = "wiki-res";
      res.textContent = "Consulta definiciones rápidas de materiales o conceptos técnicos.";

      contenedor.appendChild(form);
      contenedor.appendChild(res);
      panel.cuerpo.appendChild(contenedor);

      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var termino = input.value.trim();
        if (!termino || consultando) return;
        consultando = true;
        btn.disabled = true;
        res.textContent = "Buscando en Wikipedia…";

        var controller = typeof AbortController === "function" ? new AbortController() : null;
        var timer = controller ? setTimeout(function () { controller.abort(); }, 8000) : null;

        fetch(reglas.urlBusqueda(termino), controller ? { signal: controller.signal } : {})
          .then(function (r) {
            if (!r.ok) throw new Error("HTTP");
            return r.json();
          })
          .then(function (busq) {
            var hits = busq && busq.query && busq.query.search;
            var tituloExacto = (Array.isArray(hits) && hits[0] && hits[0].title) ? hits[0].title : termino;
            return fetch(reglas.urlResumen(tituloExacto), controller ? { signal: controller.signal } : {});
          })
          .then(function (r) {
            if (timer) clearTimeout(timer);
            if (!r.ok) throw new Error(r.status === 404 ? "NO_ENCONTRADO" : "HTTP");
            return r.json();
          })
          .then(function (datos) {
            var info = reglas.extraerResumen(datos);
            if (!info) throw new Error("NO_ENCONTRADO");

            res.textContent = "";
            var t = document.createElement("div");
            t.className = "wiki-titulo";
            t.textContent = info.titulo;

            var p = document.createElement("div");
            p.className = "wiki-texto";
            p.textContent = info.resumen;

            res.appendChild(t);
            res.appendChild(p);

            if (info.enlace) {
              var a = document.createElement("a");
              a.className = "wiki-link";
              a.href = info.enlace;
              a.target = "_blank";
              a.rel = "noopener noreferrer";
              a.textContent = "Leer artículo completo en Wikipedia";
              res.appendChild(a);
            }
            M.decir("Resumen listo sobre " + info.titulo + ", Johan.");
          })
          .catch(function (err) {
            if (timer) clearTimeout(timer);
            if (err && err.message === "NO_ENCONTRADO") {
              res.textContent = "No encontré un artículo exacto para \"" + termino + "\".";
            } else {
              res.textContent = "No pude consultar Wikipedia ahora.";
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
