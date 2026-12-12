const DEFAULT_VOICE_ID = "pNInz6obpgDQGcFmaJgB"; // Adam (multilingüe)

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      configurado: Boolean(process.env.ELEVENLABS_API_KEY),
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: { message: "Método no permitido" } });
  }

  const apiKey = process.env.ELEVENLABS_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: { message: "Falta configurar ELEVENLABS_API_KEY en Vercel." },
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body || {};
    const texto = String(body.texto || "").trim().slice(0, 500);
    if (!texto) {
      return res.status(400).json({ error: { message: "Texto vacío." } });
    }

    const voiceId = (process.env.ELEVENLABS_VOICE_ID || DEFAULT_VOICE_ID).trim();
    const url = `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}`;

    const resp = await fetch(url, {
      method: "POST",
      headers: {
        "xi-api-key": apiKey,
        "Content-Type": "application/json",
        Accept: "audio/mpeg",
      },
      body: JSON.stringify({
        text: texto,
        model_id: "eleven_multilingual_v2",
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
        },
      }),
    });

    if (!resp.ok) {
      const errText = await resp.text().catch(() => "");
      return res.status(resp.status).json({
        error: { message: errText || "Error en ElevenLabs TTS" },
      });
    }

    const buffer = Buffer.from(await resp.arrayBuffer());
    return res.status(200).json({
      ok: true,
      audioContent: buffer.toString("base64"),
    });
  } catch (err) {
    return res.status(502).json({
      error: { message: "No se pudo conectar con ElevenLabs." },
    });
  }
};
