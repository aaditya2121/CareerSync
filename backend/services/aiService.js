const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');

let geminiClient = null;
let groqClient = null;

const getGeminiClient = () => {
  if (geminiClient) return geminiClient;
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error('GEMINI_API_KEY is not configured');
  geminiClient = new GoogleGenerativeAI(key);
  return geminiClient;
};

const getGroqClient = () => {
  if (groqClient) return groqClient;
  const key = process.env.GROQ_API_KEY;
  if (!key) throw new Error('GROQ_API_KEY is not configured');
  groqClient = new Groq({ apiKey: key });
  return groqClient;
};

const generateWithGemini = async (prompt) => {
  const genAI = getGeminiClient();
  const configuredModel = process.env.GEMINI_MODEL || 'gemini-1.5-flash';
  const candidates = [configuredModel, 'gemini-1.5-flash-latest', 'gemini-2.0-flash'];

  let lastError = null;
  for (const modelName of candidates) {
    try {
      const model = genAI.getGenerativeModel({ model: modelName });
      const result = await model.generateContent(prompt);
      return result.response.text();
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError || new Error('Gemini request failed');
};

const generateWithGroq = async (prompt) => {
  const client = getGroqClient();
  const model = process.env.GROQ_MODEL || 'llama-3.1-8b-instant';

  const completion = await client.chat.completions.create({
    model,
    temperature: 0.3,
    max_tokens: 700,
    messages: [
      { role: 'system', content: 'You are a concise and helpful career assistant.' },
      { role: 'user', content: prompt },
    ],
  });

  return completion.choices?.[0]?.message?.content?.trim() || '';
};

const generateAIResponse = async (prompt) => {
  const provider = (process.env.AI_PROVIDER || 'gemini').toLowerCase();

  if (provider === 'groq') {
    return generateWithGroq(prompt);
  }

  return generateWithGemini(prompt);
};

module.exports = { generateAIResponse };
