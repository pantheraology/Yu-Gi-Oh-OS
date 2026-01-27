
import { GoogleGenAI, Content, Tool, Type } from "@google/genai";
import { Card } from '../types/yugioh';

let genAI: GoogleGenAI | null = null;

const getGenAI = () => {
  if (!genAI && process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

export interface GroundingSource {
  title: string;
  uri: string;
}

export interface ToolCallResponse {
  text?: string;
  functionCalls?: { name: string, args: any }[];
}

// Deck Tools Definition
const deckTools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: "addCardToDeck",
        description: "Add a SINGLE card to the user's current deck.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            cardName: { type: Type.STRING, description: "The exact or partial name of the card." },
            count: { type: Type.NUMBER, description: "Number of copies (1-3)." },
            section: { type: Type.STRING, description: "'main', 'extra', or 'side'." }
          },
          required: ["cardName"]
        }
      },
      {
        name: "addListToDeck",
        description: "Add a LIST of cards to the deck.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            cards: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  cardName: { type: Type.STRING },
                  count: { type: Type.NUMBER },
                  section: { type: Type.STRING }
                },
                required: ["cardName"]
              }
            }
          },
          required: ["cards"]
        }
      },
      {
        name: "removeCardFromDeck",
        description: "Remove a card from the user's current deck.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            cardName: { type: Type.STRING },
            section: { type: Type.STRING }
          },
          required: ["cardName"]
        }
      },
      {
        name: "clearDeck",
        description: "Remove all cards from the current deck.",
        parameters: { type: Type.OBJECT, properties: {} }
      },
      {
        name: "getDeckStats",
        description: "Get the current statistics of the deck.",
        parameters: { type: Type.OBJECT, properties: {} }
      }
    ]
  }
];

export const GeminiService = {
  // 1. FAST STRATEGY
  async getCardStrategy(card: Card): Promise<string> {
    const ai = getGenAI();
    if (!ai) return "API Key not configured.";

    try {
      const prompt = `As a Yu-Gi-Oh! expert, briefly analyze "${card.name}". Focus on best use cases and key synergies. Keep it under 100 words. Format with markdown.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
      });
      return response.text || "No strategy analysis available.";
    } catch (error) {
      console.error("Gemini API Error:", error);
      return "Failed to generate strategy.";
    }
  },

  // 2. DEEP ANALYSIS (Thinking)
  async getDeepCardAnalysis(card: Card): Promise<string> {
    const ai = getGenAI();
    if (!ai) return "API Key not configured.";

    try {
      const prompt = `Perform a deep, competitive analysis of the Yu-Gi-Oh! card "${card.name}". Consider rulings, meta relevance, and combo potential.`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-pro-preview',
        contents: prompt,
        config: { thinkingConfig: { thinkingBudget: 32768 } }
      });
      return response.text || "No deep analysis available.";
    } catch (error) {
      console.error("Gemini Thinking Error:", error);
      return "Failed to generate deep analysis.";
    }
  },

  // 3. SEARCH GROUNDING
  async getCardRulings(card: Card): Promise<{text: string, sources: GroundingSource[]}> {
    const ai = getGenAI();
    if (!ai) return { text: "API Key not configured.", sources: [] };

    try {
      const prompt = `Find the most recent official rulings and competitive usage statistics for the Yu-Gi-Oh! card "${card.name}".`;
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: prompt,
        config: { tools: [{googleSearch: {}}] }
      });

      const sources: GroundingSource[] = [];
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
      if (chunks) {
        chunks.forEach((chunk: any) => {
          if (chunk.web) sources.push({ title: chunk.web.title, uri: chunk.web.uri });
        });
      }
      return { text: response.text || "No information found.", sources };
    } catch (error) {
      console.error("Gemini Search Error:", error);
      return { text: "Failed to fetch rulings.", sources: [] };
    }
  },

  // 4. AGENT
  async getAgentResponse(history: {role: 'user' | 'model', text: string}[], message: string): Promise<ToolCallResponse> {
    const ai = getGenAI();
    if (!ai) return { text: "API Key not configured." };

    try {
      const formattedHistory: Content[] = history.map(h => ({
        role: h.role,
        parts: [{ text: h.text }]
      }));

      const chat = ai.chats.create({
        model: 'gemini-3-pro-preview', 
        history: formattedHistory,
        config: {
          systemInstruction: "You are DuelBot, an intelligent deck building assistant. Use the provided tools to modify the deck.",
          tools: deckTools,
        },
      });

      const result = await chat.sendMessage({ message });
      const text = result.text;
      const functionCalls = result.functionCalls?.map(fc => ({
        name: fc.name,
        args: fc.args
      }));

      return { text, functionCalls };
    } catch (error) {
      console.error("Gemini Agent Error:", error);
      return { text: "System Malfunction. Agent could not respond." };
    }
  }
};
