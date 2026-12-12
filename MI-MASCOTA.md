# KIT

> Quién es tu mascota, qué sabe hacer y cómo se comprueba.

## Quién es

KIT es un pequeño cohete compañero de estudio, diseño y taller nacido del logo de KIT 3D. Es curioso y cercano, te llama Johan o Mono con trato amigable y saludo formal, y te acompaña mientras estudias, programas, haces diseño paramétrico con SolidWorks, trabajas en impresión 3D con OrcaSlicer y Klipper y estudias inglés.

Su manía es inclinarse curioso cada vez que abres un plano, vibrar si detecta un error y sacudir las aletas para celebrar cada avance.

## Sus caras

- **Normal / Parpadeo / Hablando:** [pendiente]
- **Feliz:** [pendiente]
- **Arrastrada:** [pendiente]
- **Concentrada:** [pendiente]
- **Dormida:** [pendiente]

## Lo que sabe hacer

| Función | Qué hace | Cómo compruebo que funciona |
|---|---|---|
| Pomodoro (`funciones/pomodoro.js`) | 25 minutos de concentración, con la cuenta en el título de la pestaña | `index.html?minutos=0.2`, pulso 🍅 y a los 12 segundos me avisa |
| Flotar (`funciones/flotar.js`) | Saca la mascota a una ventanita flotante | Pulso el botón de flotar en la barra y verifico que abra la ventana |
| Conversar (`funciones/conversar.js`) | Permite chatear con KIT usando una clave local de Groq (`gsk_...`) y recuerdos guardados | Pulso Conversar, ingreso mi clave local de Groq y envío un mensaje |
| Agua y pausas (`funciones/agua.js`) | Lleva contador diario de vasos (se reinicia cada día), meta configurable (1–20) y recordatorios opcionales | Pulso **Agua**, sumo `+1 vaso`, recargo para verificar persistencia y pulso **Probar aviso** |
| Tareas (`funciones/tareas.js`) | Lista de pendientes con guardado local; al marcar una como hecha la tacha, KIT celebra y suena | Pulso **✅ Tareas**, agrego dos tareas (incluyendo `<i>hola</i>` para verificar texto literal), marco una, recargo y pulso **Quitar las hechas** |
| Notas (`funciones/notas.js`) | Guarda y borra notas rápidas de forma local | Pulso **📝 Notas**, guardo `<b>hola</b>` (debe verse literal), recargo y pruebo **Borrar** |
| Voz (`funciones/voz.js`) | Lee en voz alta las burbujas con `speechSynthesis` en español, respetando el silencio y quitando emojis | Activo **🔔 Con sonido** y **🗣️ Voz: sí**, toco a KIT y verifico que hable y corte la frase anterior si toco rápido |
| Clima (`funciones/clima.js`) | Consulta el clima actual, mínima, máxima y probabilidad de lluvia vía Open-Meteo (sin clave) y da consejo | Pulso **🌦️ Clima**, busco mi ciudad, pruebo `Xyzqwe` (error controlado) y recargo para comprobar que recuerda la última ciudad |
| Memoria (`funciones/memoria.js`) | Guarda recuerdos locales con detección automática de proyectos, preferencias y compromisos, sin duplicados, con búsqueda, edición, olvido y sincronización con Conversar | Pulso **🧠 Memoria**, guardo un proyecto, intento repetirlo (lo bloquea), lo edito, lo filtro y recargo |
| Saludo (`funciones/saludo.js`) | Saluda al abrir la página según la hora (`Buenos días`, `Buenas tardes`, `Buenas noches` o `Hola`) | Recargo `index.html` y verifico que el saludo coincida con la hora del equipo |

## Sus pruebas

`pruebas.html` ejecuta pruebas automáticas para el núcleo y las funciones con reglas:
- `pruebas/ejemplo.prueba.js`
- `pruebas/agua.prueba.js` (estado inicial, límites, cambio de día, meta y mensaje)
- `pruebas/tareas.prueba.js` (normalización, agregar, alternar, quitar hechas y celebración)
- `pruebas/notas.prueba.js` (normalización, agregar al principio, borrar y frase)
- `pruebas/voz.prueba.js` (limpieza de emojis, selección de voz en español y etiqueta del botón)
- `pruebas/clima.prueba.js` (consejos según lluvia, máxima y mínima)
- `pruebas/memoria.prueba.js` (detección de categorías, deduplicación, extracción, edición, olvido y exportación)
- `pruebas/saludo.prueba.js` (bordes `4, 5, 11, 12, 18, 19, 0, 23` y horas inválidas `24, -1`)

Qué pasó cuando rompí la prueba a propósito: [pendiente]

## Lo que mi IA hizo mal

Qué inventó o rompió, y cómo me di cuenta. Esta sección la escribo yo.

## Cómo abrirla

Doble clic en `index.html`. Para ver las pruebas, doble clic en `pruebas.html`. Para revisar el personaje, doble clic en `diagnostico.html`.
