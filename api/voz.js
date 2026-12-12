const GOOGLE_TTS_URL = "https://texttospeech.googleapis.com/v1/text:synthesize";

const VOCES_PERMITIDAS = {
  "es-US-Neural2-B": { languageCode: "es-US", name: "es-US-Neural2-B" },
  "es-US-Neural2-A": { languageCode: "es-US", name: "es-US-Neural2-A" },
  "es-US-Neural2-C": { languageCode: "es-US", name: "es-US-Neural2-C" },
  "es-ES-Neural2-B": { languageCode: "es-ES", name: "es-ES-Neural2-B" },
  "es-ES-Neural2-A": { languageCode: "es-ES", name: "es-ES-Neural2-A" }
};

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      configurado: Boolean(process.env.GOOGLE_TTS_API_KEY),
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: { message: "Método no permitido" } });
  }

  const apiKey = process.env.GOOGLE_TTS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: { message: "Falta configurar GOOGLE_TTS_API_KEY en Vercel." },
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const texto = String(body.texto || "").trim().slice(0, 500);
    if (!texto) {
      return res.status(400).json({ error: { message: "Texto vacío." } });
    }

    const voz = VOCES_PERMITIDAS[body.voz] || VOCES_PERMITIDAS["es-US-Neural2-B"];
    const speakingRate = Math.max(0.7, Math.min(1.4, Number(body.velocidad) || 1.05));
    // Google Cloud TTS usa pitch en semitonos (-20 a +20); mapeamos 0.6..1.6 -> -6..+6
    const tonoRaw = Number(body.tono);
    const pitch = Number.isFinite(tonoRaw) ? Math.max(-6, Math.min(6, (tonoRaw - 1.0) * 10)) : 0;

    const resp = await fetch(`${GOOGLE_TTS_URL}?key=${encodeURIComponent(apiKey)}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        input: { text: texto },
        voice: { languageCode: voz.languageCode, name: voz.name },
        audioConfig: {
          audioEncoding: "MP3",
          speakingRate,
          pitch,
        },
      }),
    });

    const datos = await resp.json().catch(() => null);
    if (!resp.ok || !datos || !datos.audioContent) {
      return res.status(resp.status || 502).json({
        error: { message: (datos && datos.error && datos.error.message) || "Error en Google Cloud TTS" },
      });
    }

    return res.status(200).json({ ok: true, audioContent: datos.audioContent });
  } catch (err) {
    return res.status(502).json({
      error: { message: "No se pudo conectar con Google Cloud TTS." },
    });
  }
};
