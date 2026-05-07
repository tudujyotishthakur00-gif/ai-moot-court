import { GoogleGenerativeAI } from '@google/generative-ai';

// Initialize Gemini client with API key if available
// If not available, the /api/judge route will provide mock responses
export const geminiClient = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || 'mock-key-for-development'
);
