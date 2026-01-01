
import { GoogleGenAI } from "@google/genai";

/**
 * GEMINI PROXY (NETLIFY FUNCTION)
 * This function handles streaming communication with the Google Gemini API.
 * Ensure the environment variable `API_KEY` is set in your Netlify dashboard or local .env file.
 */
export default async (request: Request) => {
  if (request.method !== 'POST') {
    return new Response('Method Not Allowed', { status: 405 });
  }

  try {
    const { message, imageBase64Data, history, systemInstruction } = await request.json();

    if (!process.env.API_KEY) {
      return new Response(JSON.stringify({ error: "API key not configured on server. Please set the API_KEY environment variable." }), { status: 500, headers: { 'Content-Type': 'application/json' } });
    }

    // Fix: Updated model selection to 'gemini-3-flash-preview' for basic text tasks and compliant initialization.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    const chat = ai.chats.create({
      model: 'gemini-3-flash-preview',
      history: history || [],
      config: {
        systemInstruction: systemInstruction || undefined,
      },
    });

    const messageParts = [];
    if (imageBase64Data) {
      messageParts.push({
        inlineData: {
          mimeType: 'image/jpeg',
          data: imageBase64Data,
        },
      });
    }
    if (message) {
      messageParts.push({ text: message });
    }
    
    if (messageParts.length === 0) {
        return new Response(JSON.stringify({ error: "Empty message received" }), { status: 400, headers: { 'Content-Type': 'application/json' } });
    }

    const responseStream = await chat.sendMessageStream({ message: messageParts });

    const stream = new ReadableStream({
      async start(controller) {
        const encoder = new TextEncoder();
        for await (const chunk of responseStream) {
          // Fix: Accessing .text property directly from the chunk (not a method).
          controller.enqueue(encoder.encode(chunk.text));
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: { 'Content-Type': 'text/plain; charset=utf-8' },
    });

  } catch (error: any) {
    console.error("Error in Gemini proxy function:", error);
    return new Response(JSON.stringify({ error: error.message }), { status: 500, headers: { 'Content-Type': 'application/json' } });
  }
};

export const config = {
  path: "/api/gemini-proxy",
  prefer_streaming: true,
};
