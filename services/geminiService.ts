import { GoogleGenAI, Type } from "@google/genai";

const getAiClient = () => {
  let apiKey = "";
  try {
    // Safely check for process to avoid ReferenceError in pure browser environments
    // @ts-ignore
    if (typeof process !== "undefined" && process.env) {
      apiKey = process.env.API_KEY;
    }
  } catch (e) {
    console.warn("Could not access process.env.API_KEY");
  }

  // Allow client to proceed even without API key (for UI testing), calls will fail gracefully later
  return apiKey ? new GoogleGenAI({ apiKey }) : null;
};

export const polishMessage = async (
  originalMessage: string,
  sender: string,
  recipient: string
): Promise<string> => {
  const ai = getAiClient();
  if (!ai) {
      console.warn("AI Client not initialized (missing key)");
      return originalMessage;
  }

  try {
    const prompt = `
      You are a poetic assistant helping to write a heartfelt birthday message.
      The sender is "${sender}" and the recipient is "${recipient}".
      The user wrote: "${originalMessage}".

      Please rewrite this message to be warm, sincere, and touching.
      Maintain the original meaning but improve the flow and emotional weight.
      Keep it under 150 words.
      Do not add "Happy Birthday" at the start if it's not needed, make it flow naturally.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            polishedMessage: {
              type: Type.STRING,
            },
          },
        },
      },
    });

    const json = JSON.parse(response.text || "{}");
    return json.polishedMessage || originalMessage;
  } catch (error) {
    console.error("Gemini polish error:", error);
    return originalMessage; // Fallback to original if API fails
  }
};

export const generateBlessing = async (wish: string): Promise<string> => {
  const ai = getAiClient();
  if (!ai) return "May your heart's desires bloom into reality.";

  try {
    const prompt = `
      A user just made a birthday wish: "${wish}".
      Generate a short, mystical, and encouraging blessing or fortune response (max 2 sentences) 
      that acknowledges their wish and offers hope. The tone should be magical and serene.
    `;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            blessing: {
              type: Type.STRING,
            },
          },
        },
      },
    });

    const json = JSON.parse(response.text || "{}");
    return json.blessing || "May your heart's desires bloom into reality.";
  } catch (error) {
    console.error("Gemini blessing error:", error);
    return "The universe hears your wish and smiles upon you.";
  }
};