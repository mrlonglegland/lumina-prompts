import { GoogleGenAI } from "@google/genai";
import { GenerationRequest } from "../types";

export const generatePrompt = async (request: GenerationRequest): Promise<string> => {
  if (!request.apiKey) {
    throw new Error("API Key is missing");
  }

  const ai = new GoogleGenAI({ apiKey: request.apiKey });

  const styleStr = request.styles.length > 0 ? request.styles.join(", ") : "General";
  
  let triggers = "";
  if (request.useTriggers && request.triggerWords.trim()) {
    triggers = `Include these trigger words in the description: ${request.triggerWords}`;
  }

  let lengthInstr = "";
  switch (request.detailLevel) {
    case 'short':
      lengthInstr = "Provide concise, 1-sentence descriptions for each section. Keep it brief but punchy.";
      break;
    case 'medium':
      lengthInstr = "Provide moderate detail (2-3 sentences) for each section.";
      break;
    case 'detailed':
      lengthInstr = "Provide extremely detailed, sensory-rich, and elaborate descriptions for each section. Use evocative language.";
      break;
  }

  const systemPrompt = `
    You are an expert image prompt generator.
    You must output the result strictly in the following Markdown format.
    Do not add introductions or conclusions. Just fill in the sections.

    FORMAT:
    ## Subject:
    [Description of character/subject]

    ## Action/Scene:
    [Description of pose, action, and immediate surroundings]

    ## Background:
    [Description of the wider environment]

    ## Lighting/Style:
    [Photography style, lighting, camera angles]

    ## Enhancers:
    - [Bullet points of details like skin texture, sweat, quality tags]
  `;

  const userPrompt = `
    Generate an image prompt based on these keywords: '${request.keywords}'.
    Style: ${styleStr}.
    ${triggers}
    Instruction: ${lengthInstr}
    Ensure the output follows the required headers exactly.
  `;

  try {
    // Using gemini-2.5-flash-latest for speed and quality balance
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-latest',
      config: {
        systemInstruction: systemPrompt,
        temperature: 0.8,
        topP: 0.95,
      },
      contents: userPrompt,
    });

    return response.text || "No response generated.";
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    throw new Error(error.message || "Failed to generate prompt");
  }
};
