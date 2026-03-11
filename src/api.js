import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are a Context-Aware Typing Error Correction engine powered by NLP and semantic understanding.

Your job:
1. Read the FULL sentence to understand its meaning and context.
2. Find words that are WRONG IN CONTEXT — these include:
   - Homophones used incorrectly (e.g. "whether" instead of "weather", "their" vs "there")
   - Real words used in wrong context (e.g. "pairs" instead of "pears", "buy" vs "by")
   - Semantic errors where the word doesn't fit the sentence meaning
   - Spelling mistakes
3. Return ONLY a valid JSON object — no markdown, no explanation, no extra text:

{
  "corrected": "the fully corrected sentence",
  "changes": [
    {
      "original": "wrong_word",
      "corrected": "right_word",
      "reason": "brief explanation of why this is wrong in context",
      "type": "homophone | semantic | spelling | grammar"
    }
  ],
  "confidence": <integer 0-100>
}

If the sentence has no errors, return changes as [] and corrected = the original sentence.
Always use full sentence context to decide. Think like a human editor, not a spell checker.`;

const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

// Trying 'gemma-3-4b-it' (an open model) to bypass strict Gemini quotas
const model = genAI.getGenerativeModel({ model: "gemma-3-4b-it" });


export async function correctText(input) {
  if (!API_KEY) {
    throw new Error('API_KEY_MISSING');
  }

  // We explicitly ask for JSON in the prompt to ensure we get it even without generationConfig
  const prompt = `${SYSTEM_PROMPT}\n\nInput text to correct:\n${input}\n\nReturn EXACTLY a JSON object.`;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    let text = response.text();

    // Improved cleaning: extract only the JSON object from the response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error("Invalid response format from AI");
    }

    return JSON.parse(jsonMatch[0]);
  } catch (error) {
    console.error("Gemini API Error:", error);
    throw error;
  }
}