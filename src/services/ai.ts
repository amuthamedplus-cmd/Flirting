// ============================================
// Claude Vision API - Screenshot Analysis & Line Generation
// ============================================
// SETUP: Replace CLAUDE_API_KEY with your Anthropic API key
// Get one at: https://console.anthropic.com
// ============================================

import * as FileSystem from 'expo-file-system';
import { ToneType } from '../types';

const CLAUDE_API_KEY = 'YOUR_CLAUDE_API_KEY';
const CLAUDE_API_URL = 'https://api.anthropic.com/v1/messages';

const TONE_PROMPTS: Record<ToneType, string> = {
  romantic: 'Write romantic, sweet, and heartfelt pickup lines. Think poetic and genuine, like someone who truly admires the person.',
  funny: 'Write genuinely funny pickup lines that would make someone laugh out loud. Use wit, wordplay, or absurd humor. Avoid cringe.',
  flirty: 'Write playful and flirty pickup lines. Teasing but charming, confident but not arrogant. Think smooth talker energy.',
  bold: 'Write bold, confident, and slightly daring pickup lines. Direct and unapologetic. Push boundaries tastefully.',
  cheesy: 'Write classic cheesy pickup lines that are so bad they\'re endearing. The kind that make someone groan-laugh and say "that\'s terrible" while smiling.',
  intellectual: 'Write intellectually stimulating pickup lines. Use clever references, witty observations, or smart wordplay. Think "the person who reads books at coffee shops."',
  sarcastic: 'Write sarcastic and edgy pickup lines. Sharp humor with a wink. Self-aware, ironic, and a bit cheeky.',
};

interface GenerateOptions {
  imageUri: string;
  tone: ToneType;
  isFollowUp?: boolean;
  previousContext?: string;
  previousSuggestions?: string[];
}

export const generatePickupLines = async (options: GenerateOptions): Promise<{
  suggestions: string[];
  context: string;
}> => {
  const { imageUri, tone, isFollowUp, previousContext, previousSuggestions } = options;

  // Read image as base64
  const base64Image = await FileSystem.readAsStringAsync(imageUri, {
    encoding: 'base64' as any,
  });

  // Determine media type from URI
  const isJpg = imageUri.toLowerCase().includes('.jpg') || imageUri.toLowerCase().includes('.jpeg');
  const mediaType = isJpg ? 'image/jpeg' : 'image/png';

  let systemPrompt = `You are RizzAI, the ultimate wingman. You analyze dating app screenshots and generate perfect pickup lines.

RULES:
- Generate exactly 3 pickup lines/responses
- Each line should feel natural and human-written, NOT robotic or AI-generated
- Keep each line between 1-3 sentences max
- Lines should be contextual - reference specific details from the screenshot (their bio, photos, interests, conversation)
- ${TONE_PROMPTS[tone]}
- Return ONLY a JSON object with this format: {"suggestions": ["line1", "line2", "line3"], "context": "brief description of what you see in the screenshot"}
- Do NOT include any other text, explanation, or markdown. Just the raw JSON.`;

  let userMessage = 'Analyze this dating app screenshot and generate 3 pickup lines.';

  if (isFollowUp && previousContext) {
    userMessage = `This is a follow-up. The conversation has continued.
Previous context: ${previousContext}
Previous suggestions I gave: ${previousSuggestions?.join(' | ')}

Now analyze this new screenshot showing their reply and generate 3 follow-up responses that continue the conversation naturally.`;
  }

  const response = await fetch(CLAUDE_API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': CLAUDE_API_KEY,
      'anthropic-version': '2023-06-01',
    },
    body: JSON.stringify({
      model: 'claude-sonnet-4-5-20250929',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'image',
              source: {
                type: 'base64',
                media_type: mediaType,
                data: base64Image,
              },
            },
            {
              type: 'text',
              text: userMessage,
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`API Error: ${response.status} - ${errorText}`);
  }

  const data = await response.json();
  const content = data.content[0].text;

  // Parse the JSON response
  const parsed = JSON.parse(content);

  return {
    suggestions: parsed.suggestions,
    context: parsed.context,
  };
};
