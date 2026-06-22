import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { createGroq } from '@ai-sdk/groq';

export const googleProvider = createGoogleGenerativeAI({
  apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY,
});

export const groqProvider = createGroq({
  apiKey: process.env.GROK_GENERATIVE_AI_API_KEY, // Keeping the same env var name you used
});

// Models
// Primary fast model (Gemini)
export const geminiModel = googleProvider('gemini-3-flash-preview');
// Smarter critic model (Groq / Llama 3.3)
export const criticModel = groqProvider('llama-3.3-70b-versatile');