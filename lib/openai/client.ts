import OpenAI from 'openai';

// Initialize OpenAI client with API key if available
// If not available, the /api/judge route will provide mock responses
export const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'sk-mock-key-for-development',
});
