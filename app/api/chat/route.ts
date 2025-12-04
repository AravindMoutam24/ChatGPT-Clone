import { google } from "@ai-sdk/google";
import { streamText } from "ai";

export const maxDuration = 30;

export async function POST(req: Request) {
  try {
    const { messages, threadId } = await req.json();

    // Log for debugging
    console.log('Chat API called with threadId:', threadId);
    console.log('Messages:', JSON.stringify(messages, null, 2));
    console.log('API Key present:', !!process.env.GOOGLE_GENERATIVE_AI_API_KEY);

    const result = streamText({
      model: google("gemini-2.0-flash"),
      messages,
    });

    console.log('StreamText result created, returning response...');
    return result.toDataStreamResponse();
  } catch (error) {
    console.error('API Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(JSON.stringify({ error: errorMessage }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' },
    });
  }
}