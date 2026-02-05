import { GoogleGenAI, Type } from "@google/genai";
import { Interaction, PipelineStage, B2CStatus } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
const MODEL_NAME = 'gemini-3-flash-preview';

export const analyzeSentiment = async (text: string): Promise<{ sentiment: string, keyPoints: string[] }> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Analyze the sentiment of the following CRM note regarding a sales interaction. 
      Identify if it is Positive, Neutral, or Negative. 
      Also extract brief key points or objections.
      
      Note: "${text}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sentiment: { type: Type.STRING },
            keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } }
          },
          required: ["sentiment", "keyPoints"]
        }
      }
    });

    return JSON.parse(response.text || "{}");
  } catch (error) {
    console.error("Error analyzing sentiment:", error);
    return { sentiment: "Neutral", keyPoints: ["Erro na análise de IA"] };
  }
};

export const summarizeHistory = async (interactions: Interaction[]): Promise<string> => {
  if (!interactions || interactions.length === 0) return "Sem histórico para resumir.";

  const historyText = interactions.map(i => `[${i.date}] ${i.type}: ${i.content}`).join("\n");

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Summarize the following interaction history for a sales lead into a concise paragraph (max 50 words) in Portuguese. Focus on what the client wants and current status.
      
      History:
      ${historyText}`
    });

    return response.text || "Não foi possível gerar o resumo.";
  } catch (error) {
    console.error("Error summarizing history:", error);
    return "Erro ao gerar resumo.";
  }
};

export const suggestNextAction = async (
  stage: PipelineStage, 
  interactions: Interaction[],
  lastNote: string
): Promise<string> => {
  try {
    const historyContext = interactions.slice(-3).map(i => `${i.type}: ${i.content}`).join("; ");
    
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `You are a sales expert assistant.
      Current Pipeline Stage: ${stage}
      Last Note: ${lastNote}
      Recent Context: ${historyContext}
      
      Suggest ONE concrete, actionable next step for the salesperson to move this deal forward. Reply in Portuguese. Keep it under 20 words.`
    });

    return response.text || "Revisar conta.";
  } catch (error) {
    console.error("Error suggesting action:", error);
    return "Não foi possível sugerir ação.";
  }
};

export const generateTasksFromNote = async (note: string): Promise<{ description: string, priority: string }[]> => {
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Extract actionable tasks from this meeting note. If no clear tasks exist, return an empty list.
      
      Note: "${note}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              description: { type: Type.STRING },
              priority: { type: Type.STRING }
            },
            required: ["description", "priority"]
          }
        }
      }
    });

    return JSON.parse(response.text || "[]");
  } catch (error) {
    console.error("Error extracting tasks:", error);
    return [];
  }
};

export const generateB2CPitch = async (
    clientName: string, 
    product: string, 
    notes: string
): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: `Act as an enthusiastic travel sales agent for 'Patitour'.
            Write a short, engaging, and persuasive WhatsApp message to a client.
            
            Client Name: ${clientName}
            Product of Interest: ${product}
            Context/Notes: ${notes}
            
            Guidelines:
            - Language: Portuguese (Brazil)
            - Tone: Friendly, professional, and exciting.
            - Goal: Encourage reply.
            - Format: WhatsApp style with emojis.
            - Length: Max 3 paragraphs.`
        });
        return response.text || "Olá! Gostaria de falar sobre sua viagem.";
    } catch (error) {
        console.error("Error generating pitch:", error);
        return "Erro ao gerar mensagem.";
    }
};

export const suggestB2CNextStep = async (
    status: B2CStatus,
    product: string,
    notes: string
): Promise<string> => {
    try {
        const response = await ai.models.generateContent({
            model: MODEL_NAME,
            contents: `You are a travel sales assistant.
            Current Status: ${status}
            Product: ${product}
            Notes: ${notes}
            
            Suggest ONE quick, effective action. Reply in Portuguese. Max 15 words.`
        });
        return response.text || "Fazer follow-up.";
    } catch (error) {
        console.error("Error suggesting B2C step:", error);
        return "Verificar status.";
    }
};