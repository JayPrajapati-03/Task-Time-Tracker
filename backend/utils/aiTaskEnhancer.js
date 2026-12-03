const fallbackEnhance = (rawText) => {
  const cleaned = rawText.trim().replace(/\s+/g, " ");
  const title = cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
  return {
    title: title.slice(0, 150),
    description: `Action item: ${title}`,
    aiEnhanced: false,
  };
};

export const enhanceTaskWithAI = async (rawText) => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "your_gemini_api_key_here") {
    return fallbackEnhance(rawText);
  }

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

    const prompt = `Convert this short natural-language task into a clear, professional task title (max 10 words) and a concise 1-sentence actionable description.
Input: "${rawText}"
Respond ONLY with valid JSON in this exact format: {"title": "...", "description": "..."}`;

    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          responseMimeType: "application/json",
        },
      }),
    });

    if (!response.ok) {
      return fallbackEnhance(rawText);
    }

    const data = await response.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return fallbackEnhance(rawText);

    const parsed = JSON.parse(text);
    if (!parsed.title || !parsed.description) {
      return fallbackEnhance(rawText);
    }

    return {
      title: String(parsed.title).trim().slice(0, 150),
      description: String(parsed.description).trim().slice(0, 1000),
      aiEnhanced: true,
    };
  } catch (error) {
    console.warn("AI Task Enhancer fallback triggered:", error.message);
    return fallbackEnhance(rawText);
  }
};