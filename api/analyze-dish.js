import OpenAI from "openai";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const SCHEMA = {
  name: "dish_analysis",
  strict: true,
  schema: {
    type: "object",
    properties: {
      dish: { type: "string" },
      confidence: { type: "number" },
      cuisine: { type: "string" },
      ingredients: { type: "array", items: { type: "string" } },
      steps: { type: "array", items: { type: "string" } },
      originStory: { type: "string" },
    },
    required: ["dish", "confidence", "cuisine", "ingredients", "steps", "originStory"],
    additionalProperties: false,
  },
};

function isValidImageUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default async function handler(req, res) {
  Object.entries(CORS).forEach(([k, v]) => res.setHeader(k, v));

  if (req.method === "OPTIONS") return res.status(204).end();
  if (req.method !== "POST") {
    return res.status(405).json({ error: "POST only. Body: { imageUrl }" });
  }

  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "OPENAI_API_KEY not configured" });
  }

  const { imageUrl } = req.body || {};
  if (!imageUrl || !isValidImageUrl(imageUrl)) {
    return res.status(400).json({ error: "imageUrl must be a valid public http(s) URL" });
  }

  const openai = new OpenAI({ apiKey });

  try {
    const completion = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || "gpt-4o-mini",
      temperature: 0.3,
      max_tokens: 1200,
      response_format: { type: "json_schema", json_schema: SCHEMA },
      messages: [
        {
          role: "system",
          content:
            "You are Recipe Archaeologist. Identify the dish from the image URL. Return confidence 0-1. Write a short engaging originStory (2-3 sentences) about the dish's history.",
        },
        {
          role: "user",
          content: [
            { type: "text", text: "Analyze this food image and return the recipe archaeology." },
            { type: "image_url", image_url: { url: imageUrl } },
          ],
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) return res.status(502).json({ error: "Empty response from OpenAI" });

    return res.status(200).json(JSON.parse(content));
  } catch (err) {
    console.error(err);
    return res.status(500).json({
      error: err?.error?.message || err?.message || "Analysis failed",
    });
  }
}
