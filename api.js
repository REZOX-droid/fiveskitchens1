// api/chat.js
// Vercel Serverless Function to proxy chat requests to OpenRouter securely.
// This prevents exposing the OPENROUTER_API_KEY in the frontend.

export default async function handler(req, res) {
  // CORS Headers
  res.setHeader("Access-Control-Allow-Credentials", true);
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET,OPTIONS,PATCH,DELETE,POST,PUT");
  res.setHeader(
    "Access-Control-Allow-Headers",
    "X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version"
  );

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const { messages, max_tokens, model } = req.body;
  const apiKey = process.env.OPENROUTER_API_KEY;

  if (!apiKey) {
    return res.status(500).json({ error: "OPENROUTER_API_KEY environment variable is not set on Vercel." });
  }

  try {
    const response = await fetch("https://openrouter.ai/api/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json",
        "HTTP-Referer": "https://fiveskitchens.com", // Site reference URL
        "X-Title": "Five Kitchens AI"
      },
      body: JSON.stringify({
        model: model || "google/gemma-2-9b-it:free",
        messages: messages,
        max_tokens: max_tokens || 200,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      return res.status(response.status).json({ error: `OpenRouter error: ${errText}` });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content?.trim() || "";
    return res.status(200).json({ reply });
  } catch (error) {
    console.error("Vercel Function Error:", error);
    return res.status(500).json({ error: "Internal server error: " + error.message });
  }
}
