import { GoogleGenAI, Type } from "@google/genai";
import { DiagnosisSuggestion } from "../types";

// In AI Studio, GEMINI_API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function getDiagnosisSuggestions(symptoms: string, age: number, gender: string): Promise<DiagnosisSuggestion[]> {
  const prompt = `As a medical triage assistant, analyze these symptoms for a ${age}yo ${gender}: "${symptoms}". 
    Provide a list of 3 potential differential diagnoses with a brief explanation and a priority level (Critical, Urgent, Stable).`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            diagnoses: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  condition: { type: Type.STRING },
                  probability: { type: Type.NUMBER },
                  explanation: { type: Type.STRING },
                  priority: { type: Type.STRING }
                },
                required: ["condition", "probability", "explanation", "priority"]
              }
            }
          },
          required: ["diagnoses"]
        }
      }
    });

    const result = JSON.parse(response.text || "{}");
    return result.diagnoses || [];
  } catch (error) {
    console.error("Gemini AI Error:", error);
    throw error;
  }
}
