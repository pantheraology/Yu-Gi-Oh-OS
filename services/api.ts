import { GoogleGenAI, Content, FunctionDeclaration, Tool, Type } from "@google/genai";
import { Card, PaginatedResponse } from '../types';

const YGO_API_BASE = 'https://db.ygoprodeck.com/api/v7/cardinfo.php';

// --- Database Cache ---
let allCardsCache: Card[] = [];
let isCacheReady = false;

export const initializeDatabase = async (): Promise<boolean> => {
  if (isCacheReady) return true;
  
  try {
    // Fetch all cards (no filters) to populate cache
    const response = await fetch(YGO_API_BASE);
    if (!response.ok) throw new Error("Network response was not ok");
    
    const json = await response.json();
    if (json.data && Array.isArray(json.data)) {
      allCardsCache = json.data;
      isCacheReady = true;
      return true;
    }
    return false;
  } catch (error) {
    console.error("Failed to initialize card database:", error);
    return false;
  }
};

export const getAllCards = (): Card[] => {
  return allCardsCache;
};

// --- Yugioh API ---

export interface SearchFilters {
  type?: string;
  attribute?: string;
  race?: string;
  frameType?: string;
  level?: string;
}

export const searchCards = async (
  query: string, 
  offset: number = 0, 
  limit: number = 20,
  filters: SearchFilters = {}
): Promise<PaginatedResponse> => {
  // 1. Local Cache Search (Fast & Full)
  if (isCacheReady) {
    const lowerQuery = query.toLowerCase().trim();
    
    let filtered = allCardsCache;

    // Filter by Name/Desc
    if (lowerQuery) {
      filtered = filtered.filter(c => 
        c.name.toLowerCase().includes(lowerQuery) || 
        (c.desc && c.desc.toLowerCase().includes(lowerQuery))
      );
    }

    // Apply Advanced Filters
    if (filters.type) {
      if (filters.type === 'Monster') {
        filtered = filtered.filter(c => c.type.includes('Monster'));
      } else if (filters.type === 'Spell') {
        filtered = filtered.filter(c => c.type === 'Spell Card');
      } else if (filters.type === 'Trap') {
        filtered = filtered.filter(c => c.type === 'Trap Card');
      }
    }

    if (filters.attribute) {
      filtered = filtered.filter(c => c.attribute === filters.attribute);
    }

    if (filters.race) {
      filtered = filtered.filter(c => c.race === filters.race);
    }

    if (filters.frameType) {
      const ft = filters.frameType.toLowerCase();
      // "Effect" is a frameType in data, but user might mean "Effect Monster" generally.
      // "Flip", "Toon", "Union", "Spirit", "Gemini" are subtypes/abilities found in type string.
      const specialTypes = ['flip', 'toon', 'union', 'spirit', 'gemini'];
      
      if (specialTypes.includes(ft)) {
        filtered = filtered.filter(c => c.type.toLowerCase().includes(ft));
      } else {
        // Standard frameTypes: normal, effect, ritual, fusion, synchro, xyz, link, spell, trap
        filtered = filtered.filter(c => c.frameType === ft);
      }
    }

    if (filters.level) {
      const lvl = parseInt(filters.level);
      if (!isNaN(lvl)) {
        // Check level (for monsters/synchro/etc) or linkval (for Link monsters)
        filtered = filtered.filter(c => c.level === lvl || c.linkval === lvl);
      }
    }

    // Paginate
    const page = filtered.slice(offset, offset + limit);
    
    return {
      data: page,
      meta: {
        current_rows: page.length,
        total_rows: filtered.length,
        rows_remaining: Math.max(0, filtered.length - (offset + limit)),
        total_pages: Math.ceil(filtered.length / limit),
        pages_remaining: 0
      }
    };
  }

  // 2. Fallback to Remote API
  const url = new URL(YGO_API_BASE);
  
  // Basic search parameters
  if (query) {
    url.searchParams.append('fname', query);
  }
  
  if (filters.type) {
     if (filters.type === 'Spell') url.searchParams.append('type', 'Spell Card');
     if (filters.type === 'Trap') url.searchParams.append('type', 'Trap Card');
  }
  
  if (filters.attribute) url.searchParams.append('attribute', filters.attribute);
  if (filters.race) url.searchParams.append('race', filters.race);
  if (filters.level) url.searchParams.append('level', filters.level);
  
  // Default Sort
  url.searchParams.append('sort', 'name');
  
  // Pagination
  url.searchParams.append('num', limit.toString());
  url.searchParams.append('offset', offset.toString());

  try {
    const response = await fetch(url.toString());
    if (!response.ok) {
      if (response.status === 400) {
        return { data: [], meta: { current_rows: 0, total_rows: 0, rows_remaining: 0, total_pages: 0, pages_remaining: 0 } };
      }
      throw new Error(`API Error: ${response.statusText}`);
    }
    const data = await response.json();
    return data;
  } catch (error) {
    console.error("Failed to fetch cards:", error);
    return { data: [], meta: { current_rows: 0, total_rows: 0, rows_remaining: 0, total_pages: 0, pages_remaining: 0 } };
  }
};

export const getCardById = async (id: number): Promise<Card | null> => {
  // Use cache if available
  if (isCacheReady) {
    return allCardsCache.find(c => c.id === id) || null;
  }

  const url = `${YGO_API_BASE}?id=${id}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const json = await response.json();
    return json.data[0] || null;
  } catch (error) {
    console.error("Failed to fetch card by ID:", error);
    return null;
  }
};

export const getCardByName = (name: string): Card | null => {
  if (!isCacheReady) return null;
  const lowerName = name.toLowerCase();
  // Exact match first
  const exact = allCardsCache.find(c => c.name.toLowerCase() === lowerName);
  if (exact) return exact;
  // Fuzzy match
  return allCardsCache.find(c => c.name.toLowerCase().includes(lowerName)) || null;
};

// --- Gemini AI ---

let genAI: GoogleGenAI | null = null;

const getGenAI = () => {
  if (!genAI && process.env.API_KEY) {
    genAI = new GoogleGenAI({ apiKey: process.env.API_KEY });
  }
  return genAI;
};

// 1. FAST STRATEGY (Flash)
export const getCardStrategy = async (card: Card): Promise<string> => {
  const ai = getGenAI();
  if (!ai) return "API Key not configured. Please add your Gemini API Key.";

  try {
    const prompt = `
      As a Yu-Gi-Oh! expert, briefly analyze "${card.name}".
      Focus on best use cases and key synergies. Keep it under 100 words.
      Format with markdown.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
    });

    return response.text || "No strategy analysis available.";
  } catch (error) {
    console.error("Gemini API Error:", error);
    return "Failed to generate strategy.";
  }
};

// 2. DEEP ANALYSIS (Thinking Mode)
export const getDeepCardAnalysis = async (card: Card): Promise<string> => {
  const ai = getGenAI();
  if (!ai) return "API Key not configured.";

  try {
    const prompt = `
      Perform a deep, competitive analysis of the Yu-Gi-Oh! card "${card.name}".
      
      Consider:
      - Advanced rulings and interactions.
      - Historical and current meta relevance.
      - Complex combo potential.
      - Side deck utility.
      
      Think deeply about specific scenarios where this card excels or fails.
    `;

    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-preview',
      contents: prompt,
      config: {
        thinkingConfig: { thinkingBudget: 32768 }
      }
    });

    return response.text || "No deep analysis available.";
  } catch (error) {
    console.error("Gemini Thinking Error:", error);
    return "Failed to generate deep analysis. Please try again.";
  }
};

// 3. SEARCH GROUNDING (Rulings & Meta)
export interface GroundingSource {
  title: string;
  uri: string;
}

export const getCardRulings = async (card: Card): Promise<{text: string, sources: GroundingSource[]}> => {
  const ai = getGenAI();
  if (!ai) return { text: "API Key not configured.", sources: [] };

  try {
    const prompt = `Find the most recent official rulings and competitive usage statistics for the Yu-Gi-Oh! card "${card.name}". Summarize any important ruling disputes or recent tops.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        tools: [{googleSearch: {}}]
      }
    });

    const sources: GroundingSource[] = [];
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
    
    if (chunks) {
      chunks.forEach((chunk: any) => {
        if (chunk.web) {
          sources.push({ title: chunk.web.title, uri: chunk.web.uri });
        }
      });
    }

    return { text: response.text || "No information found.", sources };
  } catch (error) {
    console.error("Gemini Search Error:", error);
    return { text: "Failed to fetch rulings.", sources: [] };
  }
};

// 4. CHATBOT AGENT (Tools)
// Defines the tools available to the AI
const deckTools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: "addCardToDeck",
        description: "Add a SINGLE card to the user's current deck. If count is not specified, adds 1. Use 'addListToDeck' for multiple cards.",
        parameters: {
          type: Type.OBJECT,
          properties: {
            cardName: { type: Type.STRING, description: "The exact or partial name of the card." },
            count: { type: Type.NUMBER, description: "Number of copies to add (1, 2, or 3)." },
            section: { type: Type.STRING, description: "Which deck section: 'main', 'extra', or 'side'." }
          },
          required: ["cardName"]
        }
      },
      {
        name: "addListToDeck",
        description: "Add a LIST of cards to the deck. Use this when building a deck or adding multiple different cards.",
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
            cardName: { type: Type.STRING, description: "The name of the card to remove." },
            section: { type: Type.STRING, description: "Which deck section to remove from." }
          },
          required: ["cardName"]
        }
      },
      {
        name: "clearDeck",
        description: "Remove all cards from the current deck.",
        parameters: { type: Type.OBJECT, properties: {} } // No params needed
      },
      {
        name: "getDeckStats",
        description: "Get the current statistics of the deck (count of monsters, spells, traps, total price).",
        parameters: { type: Type.OBJECT, properties: {} }
      }
    ]
  }
];

export interface ToolCallResponse {
  text?: string;
  functionCalls?: { name: string, args: any }[];
}

export const getAgentResponse = async (
  history: {role: 'user' | 'model', text: string}[], 
  message: string
): Promise<ToolCallResponse> => {
  const ai = getGenAI();
  if (!ai) return { text: "API Key not configured." };

  try {
    const formattedHistory: Content[] = history.map(h => ({
      role: h.role,
      parts: [{ text: h.text }]
    }));

    // We use a chat session but for the first turn we just want to see if it triggers a tool
    // We'll use generateContent for single-turn agent behavior simplification in this context,
    // or chat.sendMessage. Let's use chat to maintain context.
    const chat = ai.chats.create({
      model: 'gemini-3-pro-preview', 
      history: formattedHistory,
      config: {
        systemInstruction: "You are DuelBot, an intelligent deck building assistant. You have tools to modify the user's deck directly. When a user asks to add or remove cards, USE THE TOOLS. Do not just say you did it. If asked to 'build a deck' or add multiple cards, you MUST use the 'addListToDeck' tool to add them all at once. For full deck requests, aim for ~40 Main Deck cards. Output the tool call if applicable.",
        tools: deckTools,
      },
    });

    const result = await chat.sendMessage({ message });
    
    // Extract text and function calls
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
};