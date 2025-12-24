
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export interface ThoughtPair {
  tsundere: string;
  honest: string;
  chinese: string;
}

export const generateEchoThoughts = async (): Promise<ThoughtPair[]> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate 20 JSON objects representing the cute contrast between a pouting "Tsundere" wall and an honest heart:
                 - "tsundere": A cute English "reverse psychology" or pouting phrase (e.g. "Hmph, whatever!", "Don't look at me!", "I didn't wait for you!", "No one likes you!").
                 - "honest": A very short, sincere truth in English (e.g. "I missed you so much.", "I love your smile.", "Please stay with me.", "You are my everything.").
                 - "chinese": A cute Chinese translation of the honest thought.
                 Tone: Not mean, just shy and "reverse psychology" (小反话).
                 Return strictly as a JSON array.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              tsundere: { type: Type.STRING },
              honest: { type: Type.STRING },
              chinese: { type: Type.STRING }
            },
            required: ["tsundere", "honest", "chinese"]
          }
        }
      }
    });

    const result = JSON.parse(response.text || "[]");
    return result.length > 0 ? result : getFallbackPairs();
  } catch (error) {
    console.error("Gemini Error:", error);
    return getFallbackPairs();
  }
};

const getFallbackPairs = (): ThoughtPair[] => [
  { tsundere: "Don't look at me!", honest: "I want you to see only me.", chinese: "我想让你眼里只有我。" },
  { tsundere: "I wasn't waiting!", honest: "I've been waiting for hours.", chinese: "其实我已经等了你好几个小时了。" },
  { tsundere: "Go away!", honest: "I never want you to leave.", chinese: "我永远都不想让你离开。" },
  { tsundere: "Whatever!", honest: "I care about you most.", chinese: "我最在意你了。" }
];
