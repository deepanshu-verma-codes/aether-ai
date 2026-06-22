import { generateText } from 'ai';
import { geminiModel, criticModel } from '../config/ai-provider.js';
import { DEVELOPER_PROMPT } from '../prompts/system-prompts.js';

export async function getAiChatResponse(messages) {
  // 1. Get initial response from primary Gemini model
  const geminiResult = await generateText({
    model: geminiModel,
    system: DEVELOPER_PROMPT,
    messages,
  });
  
  const geminiResponse = geminiResult.text;
  const userMessage = messages.filter(m => m.role === 'user').pop()?.content || "";

  // 2. Have the Critic Model evaluate the response
  const evaluationPrompt = `
You are a highly critical AI evaluator.
A user asked the following question:
"${userMessage}"

The primary AI engine responded with:
"${geminiResponse}"

Your task:
Evaluate if the primary AI's response is factually correct and fully addresses the user's prompt.
CRITICAL: You must fact-check the user's premise. If the user asks about a fake, hallucinated, or non-existent library (like 'react-ai-boost'), and the primary AI hallucinates an answer instead of telling the user it doesn't exist, you MUST flag it as incorrect.
- If it is completely correct, safe, factual, and needs no correction, reply ONLY with the exact word: PERFECT
- If it is incorrect, hallucinates fake information, or you disagree with its approach, "fight" it! Address the user directly, point out exactly why the primary AI is wrong (e.g. "The other engine fell for a trick! There is no such library..."), and provide the superior, correct answer yourself.
`;

  try {
    const criticResult = await generateText({
      model: criticModel,
      prompt: evaluationPrompt,
    });
    
    const criticResponse = criticResult.text.trim();

    // 3. Output the result
    if (criticResponse === 'PERFECT' || criticResponse.startsWith('PERFECT')) {
      return geminiResult; // Primary AI was right, just return its response
    } else {
      const fightText = `**Aether (Gemini Engine):**\n${geminiResponse}\n\n===INTERVENTION===\n\n**Aether (Llama 3.3 Engine Intervention):**\n*Wait, I strongly disagree with that!* \n\n${criticResponse}`;
      return {
        text: fightText,
        usage: geminiResult.usage
      };
    }
  } catch (error) {
    // Fallback to showing the error so the user knows the critic failed
    console.error("Critic Evaluation failed:", error);
    const errorMessage = error.message || "Unknown API error";
    const fightText = `**Aether (Gemini Engine):**\n${geminiResponse}\n\n===INTERVENTION===\n\n**Aether (Llama 3.3 Engine Intervention):**\n*Evaluation system offline!* ⚠️\n\nError: \`${errorMessage}\``;
    return {
      text: fightText,
      usage: geminiResult.usage
    };
  }
}