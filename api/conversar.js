const GROQ_URL = "https://api.groq.com/openai/v1/chat/completions";

module.exports = async function handler(req, res) {
  if (req.method === "GET") {
    return res.status(200).json({
      ok: true,
      configurado: Boolean(process.env.GROQ_API_KEY),
    });
  }

  if (req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: { message: "Método no permitido" } });
  }

  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      error: { message: "Falta configurar GROQ_API_KEY en las variables de entorno de Vercel." },
    });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const respuesta = await fetch(GROQ_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(body),
    });

    const datos = await respuesta.json().catch(() => null);
    return res.status(respuesta.status).json(datos || { error: { message: "Respuesta vacía de Groq" } });
  } catch (err) {
    return res.status(502).json({
      error: { message: "No se pudo conectar con Groq desde el servidor." },
    });
  }
};
