const fallbackEnhance = (rawText) => {
  const cleaned = rawText.trim().replace(/\s+/g, " ");
  const title = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return {
    title: title.slice(0, 150),
    description: `Action item: ${title}`,
    aiEnhanced: false,
  };
};

const GEMINI_MODEL = "gemini-3.5-flash-lite";
const AI_TIMEOUT_MS = 8000;

export const enhanceTaskWithAI = async (rawText) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return fallbackEnhance(rawText);
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), AI_TIMEOUT_MS);

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;

    const prompt = `Convert this short natural-language task into a clear, professional task title (max 10 words) and a concise 1-sentence actionable description.
Input: "${rawText}"
Respond ONLY with valid JSON in this exact format: {"title": "...", "description": "..."}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      signal: controller.signal,
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => null);
      const errMsg = errBody?.error?.message || response.statusText || "Unknown error";
      console.warn(`AI Task Enhancer failed: HTTP ${response.status} - ${errMsg}`);
      return fallbackEnhance(rawText);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) {
      console.warn("AI Task Enhancer failed: empty model response");
      return fallbackEnhance(rawText);
    }

    const parsed = JSON.parse(text);
    if (!parsed.title || !parsed.description) {
      console.warn("AI Task Enhancer failed: incomplete JSON fields");
      return fallbackEnhance(rawText);
    }

    return {
      title: String(parsed.title).trim().slice(0, 150),
      description: String(parsed.description).trim().slice(0, 1000),
      aiEnhanced: true,
    };
  } catch (error) {
    const reason =
      error.name === "AbortError"
        ? `Request timed out after ${AI_TIMEOUT_MS}ms`
        : error.message;
    console.warn(`AI Task Enhancer fallback triggered: ${reason}`);
    return fallbackEnhance(rawText);
  } finally {
    clearTimeout(timeoutId);
  }
};