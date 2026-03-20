// AI Game Master integration endpoint
import { config } from '../../../lib/config.js';

// Simple AI response generator
export default defineEventHandler(async (event) => {
  try {
    const body = await readBody(event);
    const { prompt, sessionId, context } = body;

    if (!prompt) {
      throw createError({
        statusCode: 400,
        message: 'Prompt is required',
      });
    }

    // For MVP, return a mock response
    // In production, this would call OpenRouter API
    const mockResponse = `As your AI Game Master, I respond to your prompt: "${prompt}". 

For now, this is a mock response. In the full implementation, this would use OpenRouter AI to generate a dynamic Game Master response.

Session: ${sessionId || 'No session'}`;

    return {
      success: true,
      data: {
        response: mockResponse,
        isMock: true,
        prompt,
        timestamp: new Date().toISOString(),
      },
    };
  } catch (error) {
    if (error.statusCode) throw error;
    console.error('AI generation error:', error);
    throw createError({
      statusCode: 500,
      message: 'Failed to generate AI response',
    });
  }
});