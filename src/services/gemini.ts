import { GoogleGenAI } from "@google/genai";

export interface TravelPlan {
  intro: string;
  days: { day: number; title: string; activities: string[] }[];
  hiddenGem: { title: string; description: string };
  localFood: { dish: string; description: string };
}

const ai = new GoogleGenAI({
  apiKey: process.env.GOOGLE_GENAI_API_KEY || "",
});

export async function generateItinerary(destination: string, context?: string): Promise<TravelPlan | null> {
  try {
    const prompt = `
Eres un experto agente de viajes de lujo ("Architect/Frontend expert en IA"). 
Genera un itinerario de 3 días para "${destination}".
Contexto adicional: ${context || "Experiencia inmersiva y de calidad premium."}

Requisitos IMPORTANTE: 
1. La respuesta DEBE SER EXCLUSIVAMENTE UN JSON VÁLIDO.
2. Todas las respuestas DEBEN estar en español.
3. El JSON debe tener estrictamente la siguiente estructura:
{
  "intro": "Una breve introducción emocionante sobre el destino.",
  "days": [
    { "day": 1, "title": "Título del primer día", "activities": ["actividad 1", "actividad 2", "actividad 3"] },
    { "day": 2, "title": "Título del segundo día", "activities": ["actividad 1", "actividad 2", "actividad 3"] },
    { "day": 3, "title": "Título del tercer día", "activities": ["actividad 1", "actividad 2", "actividad 3"] }
  ],
  "hiddenGem": { "title": "Nombre de un lugar secreto/único", "description": "Por qué vale la pena" },
  "localFood": { "dish": "Platillo local imperdible", "description": "Descripción del plato" }
}

NO devuelvas bloques de código en markdown, solo el JSON puro para poder hacer JSON.parse(response).
    `.trim();

    const response = await ai.models.generateContent({
      model: "gemini-3.0-flash", // Assuming this is the equivalent for Gemini 3 Flash Preview as per specs
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        temperature: 0.7,
      }
    });

    const text = response.text || "";
    // In case the model still returns markdown ticks, let's strip them
    const jsonStr = text.replace(/^```json/g, "").replace(/```$/g, "").trim();

    return JSON.parse(jsonStr) as TravelPlan;
  } catch (error) {
    console.error("Gemini AI API Error:", error);
    return null;
  }
}
