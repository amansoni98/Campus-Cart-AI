// geminiService.js
import { GoogleGenerativeAI } from "@google/generative-ai";

// ✅ DO NOT instantiate at module level — env vars aren't ready yet in ESM
// The client is created lazily inside the function, after dotenv has run.

const generateProductAI = async ({ title, description, condition }) => {
  try {
    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
      console.error("[Gemini] GEMINI_API_KEY is not set in environment.");
      throw new Error("Missing GEMINI_API_KEY");
    }

    // ✅ Client created here, AFTER env vars are available
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

    const prompt = `
You are an AI assistant for a college marketplace app.

Analyze this product listing carefully.

TITLE:
${title}

DESCRIPTION:
${description}

CONDITION:
${condition}

Your tasks:
1. Generate a clean marketplace-friendly title.
2. Enhance and improve the product description professionally.
3. Detect the best category from:
Books, Electronics, Hostel Items, Notes, Furniture, Gaming Accessories, Other
4. Predict a fair resale price in INR for Indian college students.

IMPORTANT RULES:
- Return ONLY valid JSON. No markdown, no backticks, no explanation.
- fairPrice must be a plain number (no ₹ symbol, no quotes).

Example Output:
{"title":"Casio Scientific Calculator FX-991ES Plus","description":"Well-maintained scientific calculator in good working condition. Ideal for engineering and science students.","category":"Electronics","fairPrice":850}
`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const rawText = response.text();

    console.log("[Gemini] Raw response:", rawText);

    // Strip any accidental markdown fences (safety net)
    const cleaned = rawText
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    const parsed = JSON.parse(cleaned);

    return {
      title:       parsed.title       || title,
      description: parsed.description || description,
      category:    parsed.category    || "Other",
      fairPrice:   Number(parsed.fairPrice) || 0,
    };

  } catch (error) {
    console.error("[Gemini] Error:", error.message || error);
    return {
      title,
      description,
      category: "Other",
      fairPrice: 0,
    };
  }
};

export default generateProductAI;