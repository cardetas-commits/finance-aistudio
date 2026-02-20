import { GoogleGenAI, Type } from "@google/genai";
import { Transaction } from "../types";

// Initialize Gemini Client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Use the supported preview model for multimodal tasks (PDF/Images)
const ANALYSIS_MODEL = 'gemini-3-flash-preview'; 
const CHAT_MODEL = 'gemini-3-flash-preview';

/**
 * Parses a file (PDF or CSV content in base64) to extract transactions.
 */
export const parseDocumentWithGemini = async (
  fileBase64: string,
  mimeType: string,
  currentCategories: { EXPENSE: string[], INCOME: string[] }
): Promise<Transaction[]> => {
  try {
    const prompt = `
      Analisa este extrato bancário.
      Extrai todas as transações financeiras para um array JSON.
      Para cada transação, extrai:
      - date (formato YYYY-MM-DD)
      - description (texto original)
      - amount (número, valor absoluto)
      - type ('INCOME' para créditos/receitas ou 'EXPENSE' para débitos/despesas)
      - category (Infere a melhor categoria desta lista: ${[...currentCategories.EXPENSE, ...currentCategories.INCOME].join(', ')}. Se não tiveres certeza, usa 'Outras Despesas' ou 'Outras Receitas')
    `;

    const response = await ai.models.generateContent({
      model: ANALYSIS_MODEL,
      contents: {
        parts: [
          { inlineData: { mimeType: mimeType, data: fileBase64 } },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              date: { type: Type.STRING },
              description: { type: Type.STRING },
              amount: { type: Type.NUMBER },
              type: { type: Type.STRING, enum: ['INCOME', 'EXPENSE'] },
              category: { type: Type.STRING }
            },
            required: ['date', 'description', 'amount', 'type', 'category']
          }
        }
      }
    });

    const data = JSON.parse(response.text || "[]");
    
    // Add IDs locally
    return data.map((t: any) => ({
      ...t,
      id: Math.random().toString(36).substr(2, 9)
    }));

  } catch (error: any) {
    console.error("Error parsing document with Gemini:", error);
    const errorMessage = error.message || "Unknown API error";
    throw new Error(`Failed to process document: ${errorMessage}`);
  }
};

/**
 * Sends a message to the chatbot with transaction context.
 */
export const sendChatMessage = async (
  message: string,
  transactions: Transaction[],
  history: { role: 'user' | 'model'; content: string }[]
): Promise<string> => {
  try {
    const contextData = transactions.map(t => 
      `${t.date}|${t.description}|${t.amount}|${t.type}|${t.category}`
    ).join('\n');

    const systemInstruction = `
      Tu és o FinanceAI, um assistente financeiro útil.
      Tens acesso aos dados de transações do utilizador no formato: Data|Descrição|Valor|Tipo|Categoria.
      
      Dados Atuais:
      ${contextData}

      Regras:
      1. Responde sempre em Português de Portugal (PT-PT).
      2. Responde especificamente com base nestes dados.
      3. Se perguntarem totais, calcula com precisão.
      4. Sê conciso e amigável.
      5. Se não houver dados, pede ao utilizador para carregar um documento.
      6. Usa Markdown para formatar tabelas ou negrito.
      7. Usa o símbolo € para valores monetários.
    `;

    const chat = ai.chats.create({
      model: CHAT_MODEL,
      config: {
        systemInstruction: systemInstruction,
      },
      history: history.map(h => ({
        role: h.role,
        parts: [{ text: h.content }]
      }))
    });

    const result = await chat.sendMessage({ message });
    return result.text || "Não consegui gerar uma resposta.";

  } catch (error) {
    console.error("Chat error:", error);
    return "Desculpa, ocorreu um erro ao processar o teu pedido.";
  }
};